// 코인 기본 정보
export interface Coin {
  id: string;
  symbol: string;           // BTC, ETH, XRP 등
  name: string;             // Bitcoin, Ethereum 등
  name_kr: string;          // 비트코인, 이더리움 등
  logo_url?: string;
  is_active: boolean;
  created_at: string;
}

// 코인 가격 정보
export interface CoinPrice {
  id: string;
  coin_id: string;
  price: number;            // 현재 가격 (KRW)
  price_usd?: number;       // USD 가격
  change_24h: number;       // 24시간 변동률 (%)
  change_7d?: number;       // 7일 변동률 (%)
  high_24h: number;         // 24시간 최고가
  low_24h: number;          // 24시간 최저가
  volume_24h: number;       // 24시간 거래량
  market_cap?: number;      // 시가총액
  updated_at: string;
}

// 코인 + 가격 통합 (조회용)
export interface CoinWithPrice extends Coin {
  price: number;
  change_24h: number;
  high_24h: number;
  low_24h: number;
  volume_24h: number;
  market_cap?: number;
}

// 호가 (매수/매도 주문)
export interface OrderBook {
  id: string;
  coin_id: string;
  type: 'buy' | 'sell';     // 매수/매도
  price: number;            // 주문 가격
  amount: number;           // 주문 수량
  total: number;            // 총 금액 (price * amount)
  created_at: string;
}

// 주문 (사용자 주문)
export interface Order {
  id: string;
  user_id: string;
  coin_id: string;
  type: 'buy' | 'sell';
  order_type: 'limit' | 'market';  // 지정가/시장가
  price: number;
  amount: number;
  filled_amount: number;    // 체결된 수량
  status: OrderStatus;
  created_at: string;
  updated_at: string;
}

export type OrderStatus = 'pending' | 'partial' | 'filled' | 'cancelled';

// 거래 내역
export interface Trade {
  id: string;
  coin_id: string;
  buyer_id: string;
  seller_id: string;
  price: number;
  amount: number;
  total: number;
  created_at: string;
}

// 사용자 지갑
export interface Wallet {
  id: string;
  user_id: string;
  coin_id: string;          // 'KRW' for 원화
  balance: number;          // 보유량
  locked: number;           // 주문 중 잠긴 금액
  available: number;        // 사용 가능 금액 (balance - locked)
  updated_at: string;
}

// 사용자 포트폴리오 (계산용)
export interface Portfolio {
  user_id: string;
  total_krw: number;        // 총 보유 원화
  total_asset_krw: number;  // 총 자산 (원화 환산)
  profit_loss: number;      // 손익
  profit_loss_rate: number; // 손익률 (%)
  holdings: PortfolioHolding[];
}

export interface PortfolioHolding {
  coin: Coin;
  amount: number;           // 보유 수량
  avg_price: number;        // 평균 매수가
  current_price: number;    // 현재가
  value_krw: number;        // 평가 금액
  profit_loss: number;      // 손익
  profit_loss_rate: number; // 손익률 (%)
}

// 차트 데이터 (캔들)
export interface CandleData {
  coin_id: string;
  timestamp: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

// 실시간 틱 데이터
export interface TickData {
  coin_id: string;
  price: number;
  volume: number;
  timestamp: string;
  change: 'up' | 'down' | 'same';
}

// API 응답 타입
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// 페이지네이션
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  has_more: boolean;
}
