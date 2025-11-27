/**
 * 코인 DTO
 */

// Binance API 응답
export interface BinanceTicker {
  symbol: string;
  price: number;
  priceKrw: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
}

// 코인 목록 응답
export interface CoinResponse {
  id: string;
  symbol: string;
  name: string;
  nameKr: string;
  price: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
}

// 코인 상세 응답
export interface CoinDetailResponse extends CoinResponse {
  marketCap?: number;
  circulatingSupply?: number;
  totalSupply?: number;
}
