// src/market-data/market-data.types.ts

/**
 * Define a estrutura padronizada para os dados de cotação,
 * independentemente da fonte (Alpha Vantage ou Polygon.io).
 */
export interface QuoteData {
  symbol: string;
  price: number;
  open: number;
  high: number;
  low: number;
  volume: string;
  previousClose: number;
  changePercent: string;
}

/**
 * Interface para os dados brutos que vêm do CSV da Alpha Vantage
 * na função de LISTING_STATUS.
 */
export interface TickerFromCsv {
  symbol: string;
  name: string;
  exchange: string;
  assetType: string;
  ipoDate: string;
  delistingDate: string;
  status: 'Active' | 'Delisted';
}
