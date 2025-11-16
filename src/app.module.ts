import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ScheduleModule } from '@nestjs/schedule';

// Seus módulos de funcionalidade
import { MarketDataModule } from './market-data/market-data.module';
import { StocksModule } from './stocks/stocks.module';
import { TickersModule } from './tickers/tickers.module';
import { DividendsModule } from './dividends/dividends.module';
import { BalanceSheetsModule } from './balance-sheet/balance-sheet.module';
import { DailyQuotesModule } from './daily-quotes/daily-quotes.module';

@Module({
  imports: [
    // 1. Configuração para carregar variáveis do arquivo .env
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    // 2. Conexão principal com o MongoDB
    // Esta linha é a que estava faltando e causa o erro.
    // Ela usa a variável MONGODB_URI do seu arquivo .env para se conectar.
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('MONGO_URI'),
      }),
      inject: [ConfigService],
    }),

    // 3. Habilita o agendador de tarefas (Cron Jobs)
    ScheduleModule.forRoot(),

    // 4. Módulos da sua aplicação
    MarketDataModule,
    StocksModule,
    TickersModule,
    DividendsModule,
    BalanceSheetsModule,
    DailyQuotesModule,
  ],
})
export class AppModule {}
