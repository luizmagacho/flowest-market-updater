import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { Cron } from '@nestjs/schedule';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';
import * as Papa from 'papaparse';
// REMOVIDO: Model, InjectModel e todos os imports de Schema (exceto Enums)

// Tipos e Schemas
import { QuoteData, TickerFromCsv } from './market-data.types';
import { AssetType } from '../tickers/schemas/ticker.schema';

// --- IMPORTA OS SERVIÇOS DE DOMÍNIO ---
import { TickersService } from '../tickers/tickers.service';
import { DailyQuotesService } from '../daily-quotes/daily-quotes.service';
import { DividendsService } from '../dividends/dividends.service';
import { BalanceSheetsService } from 'src/balance-sheet/balance-sheets.service';

@Injectable()
export class MarketDataService {
  private readonly logger = new Logger(MarketDataService.name);
  private readonly polygonApiKey: string;
  private readonly brapiApiKey: string;
  private readonly alphaVantageApiKey: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    // --- INJEÇÃO CORRETA DOS SERVIÇOS DE DOMÍNIO ---
    private readonly tickersService: TickersService,
    private readonly dailyQuotesService: DailyQuotesService,
    private readonly dividendsService: DividendsService,
    private readonly balanceSheetsService: BalanceSheetsService,
  ) {
    // (Configuração das Chaves de API - Sem alterações)
    const polygonKey = this.configService.get<string>('POLYGON_API_KEY');
    if (!polygonKey) {
      throw new Error('Chave de API POLYGON_API_KEY não encontrada no .env');
    }
    this.polygonApiKey = polygonKey;

    const brapiKey = this.configService.get<string>('BRAPI_API_KEY');
    if (!brapiKey) {
      throw new Error('Chave de API BRAPI_API_KEY não encontrada no .env');
    }
    this.brapiApiKey = brapiKey;

    const alphaVantageKey = this.configService.get<string>(
      'ALPHA_VANTAGE_API_KEY',
    );
    if (!alphaVantageKey) {
      throw new Error(
        'Chave de API ALPHA_VANTAGE_API_KEY não encontrada no .env',
      );
    }
    this.alphaVantageApiKey = alphaVantageKey;
  }

  onModuleInit() {
    this.logger.log(
      '✅ MarketDataService (Orquestrador) inicializado. Agendadores estão ativos.',
    );
    // Disparar uma sincronização completa na inicialização (opcional)
    // this.handleFullSyncCron();
  }

  // ===================================================================
  // AGENDADORES (CRON JOBS)
  // ===================================================================

  // --- CRON EUA (A SER REFATORADO) ---
  // NOTA: Este cron ainda usa a lógica antiga.
  // Você precisará refatorá-lo para chamar o 'tickersService' e 'dailyQuotesService'
  // similar ao cron do Brasil, e o 'saveOrUpdateQuote' (que foi removido)
  @Cron('*/15 10-18 * * 1-5', { timeZone: 'America/Sao_Paulo' })
  async handleUsMarketCron() {
    this.logger.warn(
      '[CRON-US] Cron dos EUA precisa ser refatorado para usar os novos serviços de domínio (TickersService, DailyQuotesService).',
    );
    // LÓGICA ANTIGA (PRECISA SER ATUALIZADA):
    // const usTickers = await this.tickerModel.find({ market: Market.EUA })...
    // if (quote) {
    //   await this.saveOrUpdateQuote(quote); // <-- Este método foi removido
    // }
  }

  // --- CRON BRASIL (Full Sync Diário) ---
  // Este cron busca os dados e DELEGA a lógica de salvamento.
  // Rodando uma vez por dia às 22:00 (fora do horário de pregão)
  @Cron('0 22 * * 1-5', { timeZone: 'America/Sao_Paulo' })
  async handleFullSyncCron() {
    this.logger.log(
      '[CRON-BR-FULL] 🚀 Iniciando SINCRONIZAÇÃO COMPLETA (Top 100 Ações, Top 50 FIIs) 1 POR 1 (Brapi)',
    );

    const DELAY_ENTRE_REQUISICOES_MS = 2000; // 2 segundos para segurança

    // --- 1. Processar AÇÕES ---
    try {
      const topStockTickers = await this.fetchTopTradedTickers('stock', 100);
      this.logger.log(
        `[CRON-BR-FULL] Top 100 Ações encontradas: ${topStockTickers.length} tickers.`,
      );
      for (const [index, ticker] of topStockTickers.entries()) {
        await this.delay(DELAY_ENTRE_REQUISICOES_MS); // Pausa ANTES
        this.logger.log(
          `[CRON-BR-FULL] (Ação ${index + 1}/${
            topStockTickers.length
          }) Sincronizando ${ticker}...`,
        );
        // Passa o AssetType correto para o método de sincronização
        await this.syncTickerByBrapi(ticker, AssetType.ACAO);
      }
    } catch (error) {
      this.logger.error(
        '[CRON-BR-FULL] Falha ao processar a lista de Ações.',
        error.message,
      );
    }

    // --- 2. Processar FIIs ---
    try {
      const topFiiTickers = await this.fetchTopTradedTickers('fund', 50);
      this.logger.log(
        `[CRON-BR-FULL] Top 50 FIIs encontrados: ${topFiiTickers.length} tickers.`,
      );
      for (const [index, ticker] of topFiiTickers.entries()) {
        await this.delay(DELAY_ENTRE_REQUISICOES_MS); // Pausa ANTES
        this.logger.log(
          `[CRON-BR-FULL] (FII ${index + 1}/${
            topFiiTickers.length
          }) Sincronizando ${ticker}...`,
        );
        // Passa o AssetType correto
        await this.syncTickerByBrapi(ticker, AssetType.FII);
      }
    } catch (error) {
      this.logger.error(
        '[CRON-BR-FULL] Falha ao processar a lista de FIIs.',
        error.message,
      );
    }

    this.logger.log(
      '[CRON-BR-FULL] ✅ Sincronização COMPLETA (1 por 1) finalizada.',
    );
  }

  // ===================================================================
  // LÓGICA DE SINCRONIZAÇÃO (Orquestração)
  // ===================================================================

  /**
   * Orquestra a busca e salvamento de todos os dados de um ticker.
   */
  async syncTickerByBrapi(ticker: string, assetType: AssetType) {
    try {
      const brapiResult = await this.fetchFullQuoteFromBrapi(ticker);
      if (brapiResult) {
        // Passa o assetType para o orquestrador de upsert
        await this.delegateToDomainServices(ticker, brapiResult, assetType);
        this.logger.log(`[Sync] Sucesso ao sincronizar ${ticker}.`);
      }
    } catch (error) {
      this.logger.error(
        `[Sync] Erro fatal ao sincronizar ${ticker}:`,
        error.message,
      );
    }
  }

  /**
   * Orquestra o salvamento dos dados em todas as coleções,
   * delegando para o serviço de domínio correto.
   */
  private async delegateToDomainServices(
    ticker: string,
    brapiResult: any,
    assetType: AssetType, // Recebe o AssetType do Cron
  ) {
    // A CORREÇÃO ESTÁ AQUI:
    // Tipamos o array para aceitar qualquer tipo de Promise
    const operations: Promise<any>[] = [];

    // 1. Delega ao TickersService
    operations.push(
      this.tickersService.syncTickerDocument(ticker, brapiResult, assetType),
    );

    // 2. Delega ao DailyQuotesService
    if (brapiResult.historicalDataPrice) {
      operations.push(
        this.dailyQuotesService.syncHistoricalData(
          ticker,
          brapiResult.historicalDataPrice,
        ),
      );
    }

    // 3. Delega ao DividendsService
    if (brapiResult.dividendsData) {
      operations.push(
        this.dividendsService.syncDividends(ticker, brapiResult.dividendsData),
      );
    }

    // 4. Delega ao BalanceSheetsService
    if (brapiResult.balanceSheetHistory) {
      operations.push(
        this.balanceSheetsService.syncBalanceSheets(
          ticker,
          brapiResult.balanceSheetHistory,
        ),
      );
    }

    await Promise.all(operations);
    this.logger.log(`[DB] Todos os dados de ${ticker} foram delegados.`);
  }

  // ===================================================================
  // MÉTODOS DE LÓGICA DE BANCO DE DADOS (REMOVIDOS)
  // ===================================================================
  // O método 'saveOrUpdateQuote' foi REMOVIDO
  // pois essa lógica agora pertence ao DailyQuotesService e TickersService.
  // O Cron 'handleUsMarketCron' quebrará até ser atualizado.

  // ===================================================================
  // MÉTODOS DE BUSCA DE DADOS (APIs EXTERNAS)
  // ===================================================================

  /**
   * Função utilitária para criar uma pausa (delay) assíncrona.
   */
  private delay(ms: number) {
    this.logger.log(`[DELAY] Aguardando ${ms / 1000} segundo(s)...`);
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Busca a lista de tickers (apenas os tickers) mais negociados
   */
  private async fetchTopTradedTickers(
    type: 'stock' | 'fund',
    limit: number,
  ): Promise<string[]> {
    const url = `https://brapi.dev/api/quote/list?type=${type}&sort_by=volume&limit=${limit}&token=${this.brapiApiKey}`;

    console.log(url);
    try {
      const response = await firstValueFrom(this.httpService.get(url));
      const data = response.data;
      const results = data.stocks; // 'stocks' é a chave correta, mesmo para 'fund'

      if (!results || results.length === 0) {
        this.logger.warn(
          `[Brapi] /quote/list não retornou dados para o tipo: ${type}`,
        );
        return [];
      }
      return results.map((item: any) => item.stock);
    } catch (error) {
      const axiosError = error as AxiosError;
      throw new Error(
        `[Brapi] Falha ao buscar /quote/list para ${type}: ${axiosError.message}`,
      );
    }
  }

  /**
   * Roteador de busca (Manter para o Cron dos EUA)
   */
  async getQuoteForTicker(
    ticker: string,
    market: 'US' | 'BR',
  ): Promise<QuoteData | null> {
    if (market === 'US') {
      return this.fetchQuoteFromPolygon(ticker);
    }
    if (market === 'BR') {
      this.logger.warn(
        `[getQuoteForTicker] Chamada para 'BR' está obsoleta, use 'syncTickerByBrapi'`,
      );
      return null;
    }
    return null;
  }

  /**
   * Busca Polygon (Manter para o Cron dos EUA)
   */
  private async fetchQuoteFromPolygon(
    ticker: string,
  ): Promise<QuoteData | null> {
    const url = `https://api.polygon.io/v2/aggs/ticker/${ticker}/prev?adjusted=true&apiKey=${this.polygonApiKey}`;
    try {
      const response = await firstValueFrom(this.httpService.get(url));
      const data = response.data;
      if (data && data.resultsCount > 0) {
        const result = data.results[0];
        // NOTA: Este payload é do tipo QuoteData,
        // que é a estrutura ANTIGA.
        return {
          symbol: data.ticker,
          price: result.c,
          open: result.o,
          high: result.h,
          low: result.l,
          volume: result.v.toString(),
          previousClose: result.c, // Polygon 'prev' (c) é o 'previousClose'
          changePercent: '0', // Polygon 'prev' não dá a mudança
        };
      }
      this.logger.warn(`[Polygon] Nenhum dado encontrado para ${ticker}`);
      return null;
    } catch (error) {
      const axiosError = error as AxiosError;
      throw new Error(
        `[Polygon] Falha ao buscar dados para ${ticker}: ${axiosError.message}`,
      );
    }
  }

  /**
   * ATUALIZADO: Busca o payload COMPLETO da Brapi para um ticker.
   */
  private async fetchFullQuoteFromBrapi(ticker: string): Promise<any | null> {
    // Requisição poderosa que busca todos os módulos de uma vez
    const modules = 'summaryProfile';
    const url = `https://brapi.dev/api/quote/${ticker}?modules=${modules}&token=${this.brapiApiKey}`;

    console.log('2: ', url);
    try {
      const response = await firstValueFrom(this.httpService.get(url));
      const data = response.data;
      if (data && data.results && data.results.length > 0) {
        return data.results[0]; // Retorna o objeto COMPLETO
      }
      this.logger.warn(`[Brapi-Full] Nenhum dado encontrado para ${ticker}`);
      return null;
    } catch (error) {
      const axiosError = error as AxiosError;
      // Trata o erro 429 (Too Many Requests) de forma especial
      if (axiosError.response && axiosError.response.status === 429) {
        this.logger.error(
          `[Brapi-Full] ERRO 429 (Too Many Requests) ao buscar ${ticker}. Aumente o delay no cron job!`,
        );
      }
      throw new Error(
        `[Brapi-Full] Falha ao buscar dados para ${ticker}: ${axiosError.message}`,
      );
    }
  }

  /**
   * Busca lista de tickers do AlphaVantage (Sem alterações)
   */
  async fetchTickerList(): Promise<TickerFromCsv[]> {
    if (!this.alphaVantageApiKey) {
      this.logger.error(
        '[AlphaVantage] API Key não configurada. A busca da lista de tickers foi cancelada.',
      );
      return [];
    }
    const params = {
      function: 'LISTING_STATUS',
      apikey: this.alphaVantageApiKey,
    };
    try {
      this.logger.log('Iniciando busca da lista de ativos na Alpha Vantage...');
      const response = await firstValueFrom(
        this.httpService.get<string>('https://www.alphavantage.co/query', {
          params,
        }),
      );
      if (typeof response.data !== 'string' || response.data.trim() === '') {
        this.logger.error('A resposta da API não continha um CSV válido.');
        return [];
      }
      const parsed = Papa.parse<TickerFromCsv>(response.data, {
        header: true,
        skipEmptyLines: true,
      });
      if (parsed.errors.length > 0) {
        this.logger.warn('Ocorreram erros ao processar o CSV:', parsed.errors);
      }
      const activeTickers = parsed.data.filter((t) => t.status === 'Active');
      this.logger.log(
        `Processamento concluído. Encontrados ${activeTickers.length} tickers ativos.`,
      );
      return activeTickers;
    } catch (error) {
      const axiosError = error as AxiosError;
      this.logger.error(
        'Falha ao buscar a lista de tickers da API:',
        axiosError.message,
      );
      return [];
    }
  }
}
