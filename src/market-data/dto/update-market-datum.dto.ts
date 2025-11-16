import { PartialType } from '@nestjs/mapped-types';
import { CreateQuoteDto } from './create-market-datum.dto';

export class UpdateQuoteDto extends PartialType(CreateQuoteDto) {}
