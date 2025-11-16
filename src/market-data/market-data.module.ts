import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ScheduleModule } from '@nestjs/schedule';
import { MarketDataService } from './market-data.service';
import { TickersModule } from '../tickers/tickers.module'; // Importe o TickersModule
import { DailyQuotesModule } from '../daily-quotes/daily-quotes.module'; // Importe o DailyQuotesModule
import { DividendsModule } from '../dividends/dividends.module'; // Importe o DividendsModule
import { MarketDataController } from './market-data.controller';
import { BalanceSheetsModule } from '../balance-sheet/balance-sheet.module';

@Module({
  imports: [
    HttpModule,
    ScheduleModule.forRoot(),
    // --- IMPORTA OS MÓDULOS DE DOMÍNIO ---
    // Isso nos dá acesso aos seus serviços exportados (ex: TickersService)
    TickersModule,
    DailyQuotesModule,
    DividendsModule,
    BalanceSheetsModule,
  ],
  controllers: [MarketDataController],
  providers: [MarketDataService],
  exports: [MarketDataService],
})
export class MarketDataModule {}
