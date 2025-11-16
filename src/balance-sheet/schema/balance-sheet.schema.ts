import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type BalanceSheetDocument = BalanceSheet & Document;

@Schema({ timestamps: true })
export class BalanceSheet {
  @Prop({
    required: true,
    uppercase: true,
    trim: true,
    index: true,
    ref: 'Ticker',
  })
  ticker: string;

  @Prop({ required: true, type: String }) // "yearly" ou "quarterly"
  type: string;

  @Prop({ required: true, type: Date })
  endDate: Date; // Data de fechamento do relatório

  // --- Ativos (Assets) ---
  @Prop({ type: Number })
  cash: number;

  @Prop({ type: Number })
  shortTermInvestments: number;

  @Prop({ type: Number })
  netReceivables: number;

  @Prop({ type: Number })
  inventory: number;

  @Prop({ type: Number })
  totalCurrentAssets: number;

  @Prop({ type: Number })
  longTermInvestments: number;

  @Prop({ type: Number })
  propertyPlantEquipment: number;

  @Prop({ type: Number })
  totalAssets: number;

  // --- Passivos (Liabilities) ---
  @Prop({ type: Number })
  accountsPayable: number;

  @Prop({ type: Number })
  shortLongTermDebt: number; // Dívida de curto prazo (Short Term Debt)

  @Prop({ type: Number })
  longTermDebt: number;

  @Prop({ type: Number })
  totalCurrentLiabilities: number;

  @Prop({ type: Number })
  totalLiab: number; // Passivo Total

  // --- Patrimônio Líquido (Equity) ---
  @Prop({ type: Number })
  commonStock: number;

  @Prop({ type: Number })
  totalStockholderEquity: number;
}

export const BalanceSheetSchema = SchemaFactory.createForClass(BalanceSheet);

// Índice único para ticker, data e tipo de relatório
BalanceSheetSchema.index({ ticker: 1, endDate: 1, type: 1 }, { unique: true });
