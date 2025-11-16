import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DailyQuote, DailyQuoteSchema } from './schema/daily-quote.schema';
import { DailyQuotesService } from './daily-quotes.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: DailyQuote.name, schema: DailyQuoteSchema },
    ]),
  ],
  providers: [DailyQuotesService],
  exports: [DailyQuotesService], // Exporte o serviço para o MarketDataModule usar
})
export class DailyQuotesModule {}
