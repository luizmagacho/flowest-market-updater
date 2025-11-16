import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type TickerDocument = Ticker & Document;

// --- Enums (Mantidos do seu schema original) ---
export enum AssetType {
  ACAO = 'Ação',
  FII = 'FII',
  ETF = 'ETF',
  BDR = 'BDR',
  CRIPTO = 'Cripto',
  STOCK = 'Stock',
}

export enum Market {
  BRASIL = 'Brasil',
  EUA = 'EUA',
  GLOBAL = 'Global',
}

export enum Exchange {
  B3 = 'B3',
  NASDAQ = 'NASDAQ',
  NYSE = 'NYSE',
  BINANCE = 'Binance',
}

// --- Sub-documentos para organização ---

@Schema({ _id: false }) // _id: false para subdocumentos
class Address {
  @Prop({ type: String })
  address1: string;

  @Prop({ type: String })
  city: string;

  @Prop({ type: String })
  state: string;

  @Prop({ type: String })
  country: string;
}

@Schema({ _id: false })
class Profile {
  @Prop({ type: String })
  sector: string;

  @Prop({ type: String })
  industry: string;

  @Prop({ type: String })
  website: string;

  @Prop({ type: String })
  longBusinessSummary: string;

  @Prop({ type: Address })
  address: Address;
}

@Schema({ _id: false })
class Financials {
  @Prop({ type: String }) // ex: 'ttm'
  type: string;

  @Prop({ type: Number })
  ebitda: number;

  @Prop({ type: Number })
  quickRatio: number;

  @Prop({ type: Number })
  currentRatio: number;

  @Prop({ type: Number })
  debtToEquity: number;

  @Prop({ type: Number })
  revenuePerShare: number;

  @Prop({ type: Number })
  returnOnAssets: number;

  @Prop({ type: Number })
  returnOnEquity: number;

  @Prop({ type: Number })
  profitMargins: number;

  @Prop({ type: Number })
  totalCash: number;

  @Prop({ type: Number })
  totalDebt: number;

  @Prop({ type: Number })
  totalRevenue: number;

  @Prop({ type: Number })
  operatingCashflow: number;

  @Prop({ type: Number })
  freeCashflow: number;
}

// --- Schema Principal do Ticker ---

@Schema({ timestamps: true })
export class Ticker {
  @Prop({ required: true, unique: true, uppercase: true, trim: true })
  ticker: string; // Mapeado de 'symbol'

  @Prop({ required: true })
  companyName: string; // Mapeado de 'longName'

  @Prop({ type: String })
  logoUrl: string; // Mapeado de 'logourl'

  // --- Campos Manuais (Não vêm da API Brapi, preenchidos internamente) ---
  @Prop({ required: true, enum: AssetType })
  assetType: AssetType;

  @Prop({ required: true, enum: Market })
  market: Market;

  @Prop({ required: true, enum: Exchange })
  exchange: Exchange;

  // --- Dados de Cotação Atual (Mapeados de 'regularMarket...') ---
  @Prop({ type: Number })
  currentPrice: number; // Mapeado de 'regularMarketPrice'

  @Prop({ type: Number })
  changePercent: number; // Mapeado de 'regularMarketChangePercent'

  @Prop({ type: Number })
  dayHigh?: number; // Mapeado de 'regularMarketDayHigh'

  @Prop({ type: Number })
  dayLow?: number; // Mapeado de 'regularMarketDayLow'

  @Prop({ type: Number })
  dayOpen?: number; // Mapeado de 'regularMarketOpen'

  @Prop({ type: Number })
  previousClose?: number; // Mapeado de 'regularMarketPreviousClose'

  @Prop({ type: Number })
  volume: number; // Mapeado de 'regularMarketVolume'

  @Prop({ type: Date })
  lastTradeTime?: Date; // Mapeado de 'regularMarketTime'

  // --- Dados de 52 Semanas (Campos renomeados) ---
  @Prop({ type: Number })
  fiftyTwoWeekHigh: number; // Mapeado de 'fiftyTwoWeekHigh'

  @Prop({ type: Number })
  fiftyTwoWeekLow: number; // Mapeado de 'fiftyTwoWeekLow'

  // --- Dados Financeiros (Raiz da API) ---
  @Prop({ type: String })
  currency: string; // Mapeado de 'financialCurrency' ou 'currency'

  @Prop({ type: Number })
  marketCap: number;

  @Prop({ type: Number })
  priceEarnings?: number; // P/E (Mapeado de 'priceEarnings')

  @Prop({ type: Number })
  earningsPerShare?: number; // EPS (Mapeado de 'earningsPerShare')

  // --- Subdocumentos Aninhados ---
  @Prop({ type: Profile })
  profile?: Profile;

  @Prop({ type: Financials })
  financials?: Financials;
}

export const TickerSchema = SchemaFactory.createForClass(Ticker);

TickerSchema.index({ ticker: 1 });
