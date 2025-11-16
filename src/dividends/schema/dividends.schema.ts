import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type DividendDocument = Dividend & Document;

export enum DividendType {
  CASH = 'CASH',
  STOCK = 'STOCK',
}

// O 'label' da Brapi é bem informativo
export enum DividendLabel {
  JCP = 'JCP',
  DIVIDENDO = 'DIVIDENDO',
  DESDOBRAMENTO = 'DESDOBRAMENTO',
  GRUPAMENTO = 'GRUPAMENTO',
  // Adicionar outros conforme necessário
}

@Schema({ timestamps: true })
export class Dividend {
  @Prop({
    required: true,
    uppercase: true,
    trim: true,
    index: true,
    ref: 'Ticker',
  })
  ticker: string;

  @Prop({ required: true, enum: DividendType })
  type: DividendType;

  @Prop({ required: true, enum: DividendLabel })
  label: DividendLabel;

  @Prop({ type: Date })
  paymentDate?: Date; // Data de pagamento (para CASH)

  @Prop({ type: Number })
  rate?: number; // Valor por ação (para CASH)

  @Prop({ required: true, type: Date })
  lastDatePrior: Date; // Data "com" (ex-data)

  @Prop({ type: Date })
  approvedOn?: Date; // Data de aprovação

  @Prop({ type: Number })
  factor?: number; // Fator (para STOCK)

  @Prop({ type: String })
  relatedTo?: string; // ex: "1º Trimestre/2025"
}

export const DividendSchema = SchemaFactory.createForClass(Dividend);

// Índice para otimizar buscas por data
DividendSchema.index({ ticker: 1, lastDatePrior: -1 });
