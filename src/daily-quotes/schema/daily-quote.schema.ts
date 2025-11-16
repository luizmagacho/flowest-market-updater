import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type DailyQuoteDocument = DailyQuote & Document;

@Schema({ timestamps: true })
export class DailyQuote {
  @Prop({
    required: true,
    uppercase: true,
    trim: true,
    index: true,
    ref: 'Ticker', // Referência ao Ticker
  })
  ticker: string;

  @Prop({ required: true })
  date: Date; // Mapeado do timestamp 'date'

  @Prop({ required: true, type: Number })
  open: number;

  @Prop({ required: true, type: Number })
  high: number;

  @Prop({ required: true, type: Number })
  low: number;

  @Prop({ required: true, type: Number })
  closePrice: number; // Mapeado de 'close'

  @Prop({ required: true, type: Number })
  volume: number; // Mapeado de 'volume'

  @Prop({ required: true, type: Number })
  adjustedClose: number;
}

export const DailyQuoteSchema = SchemaFactory.createForClass(DailyQuote);

// Índice único para garantir que não haja duplicatas por ticker/dia
DailyQuoteSchema.index({ ticker: 1, date: 1 }, { unique: true });
