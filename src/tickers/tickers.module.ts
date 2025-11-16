import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TickersService } from './tickers.service';
import { TickersController } from './tickers.controller';
import { Ticker, TickerSchema } from './schemas/ticker.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Ticker.name, schema: TickerSchema }]),
  ],
  controllers: [TickersController],
  providers: [TickersService],
  exports: [TickersService],
})
export class TickersModule {}
