import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  BalanceSheet,
  BalanceSheetDocument,
} from './schema/balance-sheet.schema';

@Injectable()
export class BalanceSheetsService {
  constructor(
    @InjectModel(BalanceSheet.name)
    private balanceSheetModel: Model<BalanceSheetDocument>,
  ) {}

  /**
   * Sincroniza os balanços patrimoniais usando bulkWrite.
   */
  async syncBalanceSheets(ticker: string, history: any[]) {
    if (!history || history.length === 0) return;

    const operations = history.map((item) => {
      const endDate = new Date(item.endDate);
      return {
        updateOne: {
          filter: { ticker: ticker, endDate: endDate, type: item.type },
          update: {
            $set: {
              ticker: ticker,
              type: item.type,
              endDate: endDate,
              cash: item.cash,
              shortTermInvestments: item.shortTermInvestments,
              netReceivables: item.netReceivables,
              inventory: item.inventory,
              totalCurrentAssets: item.totalCurrentAssets,
              longTermInvestments: item.longTermInvestments,
              propertyPlantEquipment: item.propertyPlantEquipment,
              totalAssets: item.totalAssets,
              accountsPayable: item.accountsPayable,
              shortLongTermDebt: item.shortLongTermDebt,
              longTermDebt: item.longTermDebt,
              totalCurrentLiabilities: item.totalCurrentLiabilities,
              totalLiab: item.totalLiab,
              commonStock: item.commonStock,
              totalStockholderEquity: item.totalStockholderEquity,
            },
          },
          upsert: true,
        },
      };
    });

    console.log('[BALANCE-SHEET-SAVE] Salvando ', operations);

    return this.balanceSheetModel.bulkWrite(operations);
  }
}
