import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { DailyQuote, DailyQuoteDocument } from './schema/daily-quote.schema';

@Injectable()
export class DailyQuotesService {
  constructor(
    @InjectModel(DailyQuote.name)
    private dailyQuoteModel: Model<DailyQuoteDocument>,
  ) {}

  /**
   * Sincroniza o histórico de cotações usando bulkWrite para alta performance.
   */
  async syncHistoricalData(ticker: string, history: any[]) {
    if (!history || history.length === 0) return;

    const operations = history.map((item) => {
      const date = new Date(item.date * 1000); // Brapi usa timestamp UNIX
      return {
        updateOne: {
          filter: { ticker: ticker, date: date },
          update: {
            $set: {
              ticker: ticker,
              date: date,
              open: item.open,
              high: item.high,
              low: item.low,
              closePrice: item.close,
              volume: item.volume,
              adjustedClose: item.adjustedClose,
            },
          },
          upsert: true,
        },
      };
    });

    return this.dailyQuoteModel.bulkWrite(operations);
  }
}
