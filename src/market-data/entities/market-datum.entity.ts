import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

// Enum para os tipos de ativos, garantindo consistência
export enum AssetType {
  STOCK = 'STOCK',
  ETF = 'ETF',
  FII = 'FII',
}

// Enum para os mercados
export enum Market {
  B3 = 'B3',
  NASDAQ = 'NASDAQ',
  NYSE = 'NYSE',
}

@Schema({ timestamps: true }) // Adiciona os campos createdAt e updatedAt automaticamente
export class Quote extends Document {
  @Prop({ required: true, unique: true, uppercase: true, trim: true })
  ticker: string;

  @Prop({ required: true })
  price: number;

  @Prop({ required: true, default: 'USD' })
  currency: string;

  @Prop({ type: String, enum: AssetType, required: true })
  assetType: AssetType;

  @Prop({ type: String, enum: Market, required: true })
  market: Market;

  @Prop()
  name?: string; // Nome completo opcional da empresa/fundo
}

export const QuoteSchema = SchemaFactory.createForClass(Quote);
