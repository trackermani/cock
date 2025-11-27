/**
 * ===========================================
 * Binance API
 * ===========================================
 *
 * [흐름]
 * Client → getBinancePrices() → Binance API → Client
 *
 * Binance Public API (인증 불필요)
 * https://api.binance.com/api/v3/ticker/24hr
 */

// 지원 코인 심볼 (USDT 페어)
const SUPPORTED_SYMBOLS = ["BTCUSDT", "ETHUSDT", "XRPUSDT", "SOLUSDT", "DOGEUSDT", "ADAUSDT"];

// 환율 (USD → KRW)
const USD_TO_KRW = 1350;

export interface BinancePrice {
  symbol: string;
  price: number;
  priceKrw: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
}

/**
 * Binance에서 전체 코인 가격 조회
 */
export async function getBinancePrices(): Promise<BinancePrice[]> {
  try {
    const response = await fetch(
      `https://api.binance.com/api/v3/ticker/24hr?symbols=${JSON.stringify(SUPPORTED_SYMBOLS)}`,
      { next: { revalidate: 10 } } // 10초 캐시
    );

    if (!response.ok) throw new Error("Binance API error");

    const data = await response.json();

    return data.map((item: any) => ({
      symbol: item.symbol.replace("USDT", ""),
      price: parseFloat(item.lastPrice),
      priceKrw: Math.round(parseFloat(item.lastPrice) * USD_TO_KRW),
      change24h: parseFloat(item.priceChangePercent),
      high24h: parseFloat(item.highPrice),
      low24h: parseFloat(item.lowPrice),
      volume24h: parseFloat(item.volume),
    }));
  } catch (error) {
    console.error("Binance API error:", error);
    return [];
  }
}

/**
 * 단일 코인 가격 조회
 * @param symbol - BTC, ETH 등
 */
export async function getBinancePrice(symbol: string): Promise<BinancePrice | null> {
  try {
    const response = await fetch(
      `https://api.binance.com/api/v3/ticker/24hr?symbol=${symbol.toUpperCase()}USDT`,
      { next: { revalidate: 10 } }
    );

    if (!response.ok) throw new Error("Binance API error");

    const item = await response.json();

    return {
      symbol: item.symbol.replace("USDT", ""),
      price: parseFloat(item.lastPrice),
      priceKrw: Math.round(parseFloat(item.lastPrice) * USD_TO_KRW),
      change24h: parseFloat(item.priceChangePercent),
      high24h: parseFloat(item.highPrice),
      low24h: parseFloat(item.lowPrice),
      volume24h: parseFloat(item.volume),
    };
  } catch (error) {
    console.error("Binance API error:", error);
    return null;
  }
}

/**
 * 실시간 가격 스트림 URL (WebSocket)
 * 클라이언트에서 직접 연결용
 */
export function getBinanceWebSocketUrl(symbols: string[]): string {
  const streams = symbols.map(s => `${s.toLowerCase()}usdt@ticker`).join("/");
  return `wss://stream.binance.com:9443/ws/${streams}`;
}
