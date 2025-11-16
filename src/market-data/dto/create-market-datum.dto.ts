export class CreateMarketDatumDto {}
import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsEnum,
  IsOptional,
  Min,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { AssetType, Market } from '../entities/market-datum.entity';

export class CreateQuoteDto {
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => value.trim().toUpperCase())
  readonly ticker: string;

  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  readonly price: number;

  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => value.trim().toUpperCase())
  readonly currency: string;

  @IsEnum(AssetType)
  @IsNotEmpty()
  readonly assetType: AssetType;

  @IsEnum(Market)
  @IsNotEmpty()
  readonly market: Market;

  @IsString()
  @IsOptional()
  readonly name?: string;
}
