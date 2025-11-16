import { IsString, IsNotEmpty, IsEnum } from 'class-validator';
import { AssetType, Market, Exchange } from '../schemas/ticker.schema';

/**
 * Este DTO representa os dados MÍNIMOS E OBRIGATÓRIOS
 * para cadastrar um novo ticker no sistema.
 *
 * Todos os outros campos (preços, perfil, finanças, logo, etc.)
 * serão preenchidos pelo MarketDataService.
 */
export class CreateTickerDto {
  @IsString()
  @IsNotEmpty()
  ticker: string;

  @IsString()
  @IsNotEmpty()
  companyName: string;

  @IsEnum(AssetType)
  @IsNotEmpty()
  assetType: AssetType;

  @IsEnum(Market)
  @IsNotEmpty()
  market: Market;

  @IsEnum(Exchange)
  @IsNotEmpty()
  exchange: Exchange;
}
