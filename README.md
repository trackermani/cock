# COX Exchange

암호화폐 거래소 포트폴리오 프로젝트

## Tech Stack

- **Frontend**: Next.js 16, React, TypeScript, Tailwind CSS
- **Backend**: Supabase (Auth, Database)
- **API**: Binance Public API
- **Chart**: Custom SVG Candlestick Chart

## Features

### 인증
- 이메일 회원가입/로그인 (Supabase Auth)
- 회원가입 시 자동 프로필 생성 (기본 1천만원 지급)
- 로그인 상태 유지 및 로그아웃

### 거래소
- Binance API 실시간 가격 조회 (10초 간격)
- 지원 코인: BTC, ETH, XRP, SOL, DOGE, ADA
- 캔들스틱 차트 (타임프레임 선택)
- 호가창 (매수/매도)
- 지정가/시장가 주문 UI

### UI/UX
- 다크 테마 거래소 디자인
- 반응형 레이아웃
- 애니메이션 효과

## Project Structure

```
my-app/
├── app/
│   ├── components/
│   │   └── Chart.tsx          # 캔들스틱 차트
│   ├── login/
│   │   └── page.tsx           # 로그인 페이지
│   ├── signup/
│   │   └── page.tsx           # 회원가입 페이지
│   ├── model/
│   │   └── coin.ts            # 코인 모델 정의
│   ├── globals.css            # 전역 스타일
│   ├── layout.tsx             # 레이아웃
│   └── page.tsx               # 메인 거래소 페이지
├── lib/
│   ├── api/
│   │   ├── index.ts           # API export
│   │   ├── auth.ts            # 인증 API
│   │   ├── binance.ts         # Binance API
│   │   ├── coins.ts           # 코인 API
│   │   └── orderbook.ts       # 호가 API
│   ├── dto/
│   │   ├── index.ts           # DTO export
│   │   ├── user/User.ts       # 유저 DTO
│   │   └── coin/coin.ts       # 코인 DTO
│   ├── supabase.ts            # Supabase 클라이언트
│   └── supabase-server.ts     # Supabase 서버 클라이언트
└── public/
    └── cox_logo.png           # 로고
```

## Database Schema (Supabase)

### profiles
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | auth.users FK |
| email | TEXT | 이메일 |
| nickname | TEXT | 닉네임 |
| balance | DECIMAL | 보유 원화 |
| total_asset | DECIMAL | 총 자산 |

### coins
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | PK |
| symbol | VARCHAR | 심볼 (BTC, ETH) |
| name | VARCHAR | 영문명 |
| name_kr | VARCHAR | 한글명 |
| is_active | BOOLEAN | 활성화 여부 |

### coin_prices
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | PK |
| coin_id | UUID | coins FK |
| price | DECIMAL | 현재가 |
| change_24h | DECIMAL | 24시간 변동률 |
| high_24h | DECIMAL | 24시간 고가 |
| low_24h | DECIMAL | 24시간 저가 |
| volume_24h | DECIMAL | 24시간 거래량 |

### orderbook
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | PK |
| coin_id | UUID | coins FK |
| type | VARCHAR | buy/sell |
| price | DECIMAL | 주문가 |
| amount | DECIMAL | 수량 |
| total | DECIMAL | 총액 |

## Getting Started

### 1. Clone
```bash
git clone https://github.com/jixso6484/cox.git
cd cox
```

### 2. Install
```bash
npm install
```

### 3. Environment
`.env` 파일이 포함되어 있습니다.

### 4. Run
```bash
npm run dev
```

### 5. Build
```bash
npm run build
```

## API Flow

```
[Client]
    │
    ├─► getBinancePrices() ─► Binance API ─► 실시간 가격
    │
    ├─► signUp() / signIn() ─► Supabase Auth ─► 인증
    │
    └─► getCoins() ─► Supabase DB ─► 코인 정보
```

## License

MIT
