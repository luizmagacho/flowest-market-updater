import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  AssetType,
  Exchange,
  Market,
  Ticker,
  TickerDocument,
} from './schemas/ticker.schema';
import { CreateTickerDto } from './dto/create-ticker.dto';
// Futuramente, crie um UpdateTickerDto
// import { UpdateTickerDto } from './dto/update-ticker.dto';

@Injectable()
export class TickersService {
  constructor(
    @InjectModel(Ticker.name) private tickerModel: Model<TickerDocument>,
  ) {}

  // Cria um único ticker
  async create(createTickerDto: CreateTickerDto): Promise<Ticker> {
    const newTicker = new this.tickerModel(createTickerDto);
    return newTicker.save();
  }

  // Cria múltiplos tickers de uma vez (em lote)
  async createBatch(createTickerDtos: CreateTickerDto[]): Promise<Ticker[]> {
    // Usando insertMany para mais performance em grandes volumes
    return this.tickerModel.insertMany(createTickerDtos);
  }

  // Busca todos os tickers
  async findAll(): Promise<Ticker[]> {
    return this.tickerModel.find().exec();
  }

  // Busca um ticker pelo seu ID do MongoDB
  async findOne(id: string): Promise<Ticker> {
    const ticker = await this.tickerModel.findById(id).exec();
    if (!ticker) {
      throw new NotFoundException(`Ticker com ID "${id}" não encontrado.`);
    }
    return ticker;
  }

  // Atualiza um ticker
  async update(
    id: string,
    updateTickerDto: Partial<CreateTickerDto>,
  ): Promise<Ticker> {
    const updatedTicker = await this.tickerModel
      .findByIdAndUpdate(id, updateTickerDto, { new: true }) // { new: true } retorna o documento atualizado
      .exec();

    if (!updatedTicker) {
      throw new NotFoundException(`Ticker com ID "${id}" não encontrado.`);
    }
    return updatedTicker;
  }

  // Remove um ticker
  async remove(id: string): Promise<Ticker> {
    const deletedTicker = await this.tickerModel.findByIdAndDelete(id).exec();
    if (!deletedTicker) {
      throw new NotFoundException(`Ticker com ID "${id}" não encontrado.`);
    }
    return deletedTicker;
  }

  async syncTickerDocument(ticker: string, data: any, assetType: AssetType) {
    const profile = data.summaryProfile;
    const financials = data.financialData;
    console.log(data);
    const payload = {
      // Mapeamento Direto
      companyName: data.longName,
      logoUrl: data.logourl,
      currentPrice: data.regularMarketPrice,
      changePercent: data.regularMarketChangePercent,
      dayHigh: data.regularMarketDayHigh,
      dayLow: data.regularMarketDayLow,
      dayOpen: data.regularMarketOpen,
      previousClose: data.regularMarketPreviousClose,
      volume: data.regularMarketVolume,
      lastTradeTime: new Date(data.regularMarketTime),
      fiftyTwoWeekHigh: data.fiftyTwoWeekHigh,
      fiftyTwoWeekLow: data.fiftyTwoWeekLow,
      currency:
        data.currency || (financials ? financials.financialCurrency : 'BRL'),
      marketCap: data.marketCap,
      priceEarnings: data.priceEarnings,
      earningsPerShare: data.earningsPerShare,

      // Subdocumento de Perfil
      profile: profile
        ? {
            sector: profile.sector,
            industry: profile.industry,
            website: profile.website,
            longBusinessSummary: profile.longBusinessSummary,
            address: {
              address1: profile.address1,
              city: profile.city,
              state: profile.state,
              country: profile.country,
            },
          }
        : {},

      // Subdocumento Financeiro
      financials: financials
        ? {
            type: financials.type, // 'ttm'
            ebitda: financials.ebitda,
            quickRatio: financials.quickRatio,
            currentRatio: financials.currentRatio,
            debtToEquity: financials.debtToEquity,
            revenuePerShare: financials.revenuePerShare,
            returnOnAssets: financials.returnOnAssets,
            returnOnEquity: financials.returnOnEquity,
            profitMargins: financials.profitMargins,
            totalCash: financials.totalCash,
            totalDebt: financials.totalDebt,
            totalRevenue: financials.totalRevenue,
            operatingCashflow: financials.operatingCashflow,
            freeCashflow: financials.freeCashflow,
          }
        : {},
    };

    // Use $setOnInsert para definir os campos manuais apenas na criação
    const onInsertPayload = {
      ticker: data.symbol,
      assetType: assetType, // Usa o AssetType que o Cron descobriu
      market: Market.BRASIL, // Brapi é sempre Brasil
      exchange: Exchange.B3, // Brapi é sempre B3
    };

    return this.tickerModel.updateOne(
      { ticker: data.symbol },
      {
        $set: payload,
        $setOnInsert: onInsertPayload,
      },
      { upsert: true },
    );
  }
}
