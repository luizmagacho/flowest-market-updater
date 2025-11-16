import {
  Controller,
  Post,
  HttpCode,
  Logger,
  HttpStatus,
  Get, // Adicionado para o trigger de lista
} from '@nestjs/common';
import { MarketDataService } from './market-data.service';
// REMOVIDO: Imports desnecessários (NotFound, Param, Query, etc.)

@Controller('market-data')
export class MarketDataController {
  private readonly logger = new Logger(MarketDataController.name);

  constructor(private readonly marketDataService: MarketDataService) {}

  /**
   * Dispara manualmente a sincronização completa de Ações e FIIs do Brasil.
   * Este processo roda em background.
   */
  @Post('trigger-br-sync')
  @HttpCode(HttpStatus.ACCEPTED) // Retorna 202 (Aceito)
  async triggerBrFullSync() {
    this.logger.log(
      '[TRIGGER-BR] 🚀 Solicitação manual para rodar o cron BR (Full Sync) recebida.',
    );

    // --- Ponto chave: NÃO usar 'await' ---
    // Nós disparamos a função e retornamos a resposta ao usuário imediatamente.
    this.marketDataService.handleFullSyncCron(); // <-- CORRIGIDO o nome da função

    return {
      message:
        'Sincronização completa do mercado BR iniciada em background. Veja os logs para acompanhar.',
    };
  }

  /**
   * Dispara manualmente a sincronização de tickers dos EUA (Polygon).
   */
  @Post('trigger-us-sync')
  @HttpCode(HttpStatus.ACCEPTED)
  async triggerUsSync() {
    this.logger.log(
      '[TRIGGER-US] 🚀 Solicitação manual para rodar o cron US recebida.',
    );
    this.marketDataService.handleUsMarketCron();
    return {
      message:
        'Sincronização do mercado US iniciada em background. (Nota: este cron precisa ser refatorado)',
    };
  }

  /**
   * Dispara manualmente a busca da lista de tickers (AlphaVantage).
   */
  @Post('trigger-list-sync')
  @HttpCode(HttpStatus.ACCEPTED)
  async triggerListSync() {
    this.logger.log(
      '[TRIGGER-LIST] 🚀 Solicitação manual para buscar lista de tickers (AlphaVantage).',
    );
    this.marketDataService.fetchTickerList(); // Também roda em background
    return {
      message:
        'Busca da lista de tickers (AlphaVantage) iniciada. Veja os logs.',
    };
  }

  // O endpoint @Get('quote/:ticker') foi REMOVIDO.
  // Essa responsabilidade agora pertence ao TickersController.
}
