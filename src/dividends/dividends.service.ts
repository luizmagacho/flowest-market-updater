import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { AnyBulkWriteOperation, Model } from 'mongoose';
import {
  Dividend,
  DividendDocument,
  DividendLabel,
  DividendType,
} from './schema/dividends.schema';

@Injectable()
export class DividendsService {
  constructor(
    @InjectModel(Dividend.name)
    private dividendModel: Model<DividendDocument>,
  ) {}

  /**
   * Sincroniza o histórico de dividendos (cash e stock) usando bulkWrite.
   */
  async syncDividends(ticker: string, dividendsData: any) {
    if (!dividendsData) return;

    const operations: AnyBulkWriteOperation[] = [];

    // Mapeia Dividendos em Dinheiro
    if (dividendsData.cashDividends) {
      for (const item of dividendsData.cashDividends) {
        const lastDatePrior = new Date(item.lastDatePrior);
        operations.push({
          updateOne: {
            filter: {
              ticker: ticker,
              label: item.label,
              lastDatePrior: lastDatePrior,
            },
            update: {
              $set: {
                ticker: ticker,
                type: DividendType.CASH,
                label: item.label as DividendLabel,
                paymentDate: item.paymentDate
                  ? new Date(item.paymentDate)
                  : null,
                rate: item.rate,
                lastDatePrior: lastDatePrior,
                approvedOn: item.approvedOn ? new Date(item.approvedOn) : null,
                relatedTo: item.relatedTo,
              },
            },
            upsert: true,
          },
        });
      }
    }

    // Mapeia Dividendos em Ações (Desdobramentos/Grupamentos)
    if (dividendsData.stockDividends) {
      for (const item of dividendsData.stockDividends) {
        const lastDatePrior = new Date(item.lastDatePrior);
        operations.push({
          updateOne: {
            filter: {
              ticker: ticker,
              label: item.label,
              lastDatePrior: lastDatePrior,
            },
            update: {
              $set: {
                ticker: ticker,
                type: DividendType.STOCK,
                label: item.label as DividendLabel,
                factor: item.factor,
                lastDatePrior: lastDatePrior,
                approvedOn: item.approvedOn ? new Date(item.approvedOn) : null,
              },
            },
            upsert: true,
          },
        });
      }
    }
    console.log('[DIVIDENDS-SAVE] Salvando ', operations);

    if (operations.length > 0) {
      return this.dividendModel.bulkWrite(operations);
    }
  }
}
