import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DividendsService } from './dividends.service';
import { Dividend, DividendSchema } from './schema/dividends.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Dividend.name, schema: DividendSchema },
    ]),
  ],
  providers: [DividendsService],
  exports: [DividendsService], // Exporte o serviço
})
export class DividendsModule {}
