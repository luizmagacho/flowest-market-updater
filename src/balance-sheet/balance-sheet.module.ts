import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BalanceSheetsService } from './balance-sheets.service';
import {
  BalanceSheet,
  BalanceSheetSchema,
} from './schema/balance-sheet.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: BalanceSheet.name, schema: BalanceSheetSchema },
    ]),
  ],
  providers: [BalanceSheetsService],
  exports: [BalanceSheetsService], // Exporte o serviço
})
export class BalanceSheetsModule {}
