"use client";

import { useEffect, useRef, useState } from "react";

interface ChartProps {
  symbol: string;
  priceKrw: number;
  change24h: number;
}

interface CandleData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export default function Chart({ symbol, priceKrw, change24h }: ChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const [candles, setCandles] = useState<CandleData[]>([]);
  const [timeframe, setTimeframe] = useState("1h");

  useEffect(() => {
    // 샘플 캔들 데이터 생성
    const generateCandles = () => {
      const data: CandleData[] = [];
      const now = Date.now();
      let price = priceKrw;

      for (let i = 50; i >= 0; i--) {
        const time = now - i * 3600000; // 1시간 간격
        const volatility = price * 0.015;
        const open = price;
        const change = (Math.random() - 0.5) * volatility * 2;
        const close = open + change;
        const high = Math.max(open, close) + Math.random() * volatility * 0.5;
        const low = Math.min(open, close) - Math.random() * volatility * 0.5;

        data.push({ time, open, high, low, close });
        price = close;
      }
      return data;
    };

    setCandles(generateCandles());
  }, [symbol, priceKrw]);

  // 차트 그리기
  const renderChart = () => {
    if (candles.length === 0) return null;

    const width = 800;
    const height = 350;
    const padding = { top: 20, right: 60, bottom: 30, left: 10 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    const prices = candles.flatMap((c) => [c.high, c.low]);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const priceRange = maxPrice - minPrice || 1;

    const candleWidth = chartWidth / candles.length - 2;

    const getY = (price: number) =>
      padding.top + ((maxPrice - price) / priceRange) * chartHeight;

    const getX = (index: number) =>
      padding.left + (index / candles.length) * chartWidth + candleWidth / 2;

    return (
      <svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="xMidYMid meet"
      >
        {/* 배경 그리드 */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = padding.top + ratio * chartHeight;
          const price = maxPrice - ratio * priceRange;
          return (
            <g key={ratio}>
              <line
                x1={padding.left}
                y1={y}
                x2={width - padding.right}
                y2={y}
                stroke="#1f2937"
                strokeWidth="1"
              />
              <text
                x={width - padding.right + 5}
                y={y + 4}
                fill="#6b7280"
                fontSize="10"
              >
                {Math.round(price).toLocaleString()}
              </text>
            </g>
          );
        })}

        {/* 캔들스틱 */}
        {candles.map((candle, i) => {
          const x = getX(i);
          const isUp = candle.close >= candle.open;
          const color = isUp ? "#22c55e" : "#ef4444";
          const bodyTop = getY(Math.max(candle.open, candle.close));
          const bodyBottom = getY(Math.min(candle.open, candle.close));
          const bodyHeight = Math.max(bodyBottom - bodyTop, 1);

          return (
            <g key={i}>
              {/* 심지 */}
              <line
                x1={x}
                y1={getY(candle.high)}
                x2={x}
                y2={getY(candle.low)}
                stroke={color}
                strokeWidth="1"
              />
              {/* 몸통 */}
              <rect
                x={x - candleWidth / 2}
                y={bodyTop}
                width={candleWidth}
                height={bodyHeight}
                fill={color}
                rx="1"
              />
            </g>
          );
        })}

        {/* 현재가 라인 */}
        {candles.length > 0 && (
          <g>
            <line
              x1={padding.left}
              y1={getY(candles[candles.length - 1].close)}
              x2={width - padding.right}
              y2={getY(candles[candles.length - 1].close)}
              stroke={change24h >= 0 ? "#22c55e" : "#ef4444"}
              strokeWidth="1"
              strokeDasharray="4,4"
            />
            <rect
              x={width - padding.right}
              y={getY(candles[candles.length - 1].close) - 10}
              width="55"
              height="20"
              fill={change24h >= 0 ? "#22c55e" : "#ef4444"}
              rx="3"
            />
            <text
              x={width - padding.right + 27}
              y={getY(candles[candles.length - 1].close) + 4}
              fill="white"
              fontSize="10"
              textAnchor="middle"
            >
              {Math.round(candles[candles.length - 1].close).toLocaleString()}
            </text>
          </g>
        )}
      </svg>
    );
  };

  return (
    <div className="h-full w-full bg-[#0d1117] relative">
      {/* 타임프레임 선택 */}
      <div className="absolute top-2 left-2 z-10 flex items-center gap-1">
        {["1분", "5분", "15분", "1시간", "4시간", "1일"].map((tf) => (
          <button
            key={tf}
            onClick={() => setTimeframe(tf)}
            className={`px-2 py-1 text-xs rounded transition-colors ${
              timeframe === tf
                ? "bg-yellow-500 text-black"
                : "text-gray-400 hover:bg-gray-700 hover:text-white"
            }`}
          >
            {tf}
          </button>
        ))}
      </div>

      {/* 심볼 정보 */}
      <div className="absolute top-2 right-2 z-10 text-right">
        <div className="text-xs text-gray-500">{symbol}/KRW</div>
        <div
          className={`text-sm font-bold ${change24h >= 0 ? "text-green-500" : "text-red-500"}`}
        >
          {priceKrw.toLocaleString()} <span className="text-xs">KRW</span>
        </div>
      </div>

      {/* 차트 */}
      <div ref={chartContainerRef} className="h-full w-full pt-10">
        {renderChart()}
      </div>
    </div>
  );
}
