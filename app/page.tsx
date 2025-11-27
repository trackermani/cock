"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { getBinancePrices, BinancePrice } from "@/lib/api/binance";
import dynamic from "next/dynamic";

const Chart = dynamic(() => import("./components/Chart"), { ssr: false });

interface User {
  id: string;
  email: string;
}

interface Profile {
  balance: number;
  nickname?: string;
}

// 코인 한글명 매핑
const COIN_NAMES: Record<string, string> = {
  BTC: "비트코인",
  ETH: "이더리움",
  XRP: "리플",
  SOL: "솔라나",
  DOGE: "도지코인",
  ADA: "에이다",
};

// 미니 차트 컴포넌트
function MiniChart({ up }: { up: boolean }) {
  const color = up ? "#22c55e" : "#ef4444";
  const points = Array.from({ length: 20 }, (_, i) => {
    const base = up ? 30 - i * 0.5 : 10 + i * 0.5;
    return `${i * 5},${base + Math.random() * 10}`;
  }).join(" ");

  return (
    <svg width="60" height="24" className="inline-block">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        points={points}
        className="transition-all duration-500"
      />
    </svg>
  );
}

export default function Home() {
  const [coins, setCoins] = useState<BinancePrice[]>([]);
  const [selectedCoin, setSelectedCoin] = useState<BinancePrice | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [activeTab, setActiveTab] = useState<"krw" | "btc" | "favorite">("krw");
  const [orderType, setOrderType] = useState<"limit" | "market">("limit");
  const [buyPrice, setBuyPrice] = useState("");
  const [buyAmount, setBuyAmount] = useState("");
  const [sellPrice, setSellPrice] = useState("");
  const [sellAmount, setSellAmount] = useState("");

  // 초기 로드
  useEffect(() => {
    checkUser();
    fetchPrices();

    // 10초마다 가격 업데이트
    const interval = setInterval(fetchPrices, 10000);
    return () => clearInterval(interval);
  }, []);

  // 선택된 코인 변경 시 가격 설정
  useEffect(() => {
    if (selectedCoin?.priceKrw) {
      setBuyPrice(formatPrice(selectedCoin.priceKrw));
      setSellPrice(formatPrice(selectedCoin.priceKrw));
    }
  }, [selectedCoin]);

  // 유저 확인
  async function checkUser() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      setUser({ id: user.id, email: user.email || "" });
      // 프로필 조회
      const { data: profileData } = await supabase
        .from("profiles")
        .select("balance, nickname")
        .eq("id", user.id)
        .single();
      if (profileData) {
        setProfile(profileData);
      }
    }
  }

  // Binance 가격 조회
  async function fetchPrices() {
    const prices = await getBinancePrices();
    if (prices.length > 0) {
      setCoins(prices);
      if (!selectedCoin) {
        setSelectedCoin(prices[0]);
      } else {
        // 선택된 코인 가격 업데이트
        const updated = prices.find((p) => p.symbol === selectedCoin.symbol);
        if (updated) setSelectedCoin(updated);
      }
    }
    setLoading(false);
  }

  // 로그아웃
  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("ko-KR").format(Math.round(price));
  };

  const calculateTotal = (price: string, amount: string) => {
    const p = parseFloat(price.replace(/,/g, "")) || 0;
    const a = parseFloat(amount) || 0;
    return formatPrice(p * a);
  };

  return (
    <div className="min-h-screen bg-[#0b0e11] text-white">
      {/* Header */}
      <header className="border-b border-gray-800 sticky top-0 bg-[#0b0e11]/95 backdrop-blur-sm z-50 animate-fade-in-down">
        <div className="flex items-center justify-between px-4 h-14">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2 hover-lift">
              <Image
                src="/cox_logo.png"
                alt="COX"
                width={32}
                height={32}
                className="transition-transform hover:scale-110"
              />
              <span className="text-xl font-bold">COX</span>
            </Link>
            <nav className="hidden md:flex items-center gap-6 text-sm text-gray-400">
              <Link href="/" className="text-white font-medium">
                거래소
              </Link>
              <Link href="#" className="hover:text-white transition-colors">
                입출금
              </Link>
              <Link href="#" className="hover:text-white transition-colors">
                투자내역
              </Link>
              <Link href="#" className="hover:text-white transition-colors">
                고객센터
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <div className="hidden sm:block text-sm text-gray-400">
                  <span className="text-yellow-500 font-medium">
                    {formatPrice(profile?.balance || 0)}
                  </span>{" "}
                  KRW
                </div>
                <div className="text-sm text-gray-400">{user.email}</div>
                <button
                  onClick={handleLogout}
                  className="text-sm text-gray-400 hover:text-white px-3 py-1.5 transition-colors"
                >
                  로그아웃
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm text-gray-400 hover:text-white px-3 py-1.5 transition-colors"
                >
                  로그인
                </Link>
                <Link
                  href="/signup"
                  className="text-sm bg-yellow-500 hover:bg-yellow-400 text-black px-4 py-1.5 rounded font-medium btn-press transition-all"
                >
                  회원가입
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex">
        {/* Left Sidebar - Market List */}
        <aside className="hidden lg:flex flex-col w-80 border-r border-gray-800 h-[calc(100vh-56px)] animate-slide-in-left">
          {/* Search */}
          <div className="p-3 border-b border-gray-800">
            <div className="relative group">
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="text"
                placeholder="코인명/심볼 검색"
                className="w-full bg-gray-800/50 text-sm pl-10 pr-3 py-2.5 rounded-lg border border-gray-700/50 focus:outline-none focus:border-yellow-500/50 transition-all"
              />
            </div>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-gray-800">
            {(["krw", "btc", "favorite"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-3 text-sm font-medium transition-all relative ${
                  activeTab === tab
                    ? "text-yellow-500"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                {tab === "favorite" ? "★" : tab.toUpperCase()}
                {activeTab === tab && (
                  <span className="absolute bottom-0 left-0 w-full h-0.5 bg-yellow-500" />
                )}
              </button>
            ))}
          </div>

          {/* Market List Header */}
          <div className="flex px-4 py-2 text-xs text-gray-500 border-b border-gray-800/50 bg-[#0d1117]">
            <span className="w-24">코인</span>
            <span className="flex-1 text-right">현재가</span>
            <span className="w-16 text-right">전일대비</span>
            <span className="w-16 text-right">차트</span>
          </div>

          {/* Market Items */}
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="p-8 text-center text-gray-500">
                <div className="w-6 h-6 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                로딩중...
              </div>
            ) : (
              coins.map((coin, index) => (
                <div
                  key={coin.symbol}
                  onClick={() => setSelectedCoin(coin)}
                  style={{ animationDelay: `${index * 50}ms` }}
                  className={`flex items-center px-4 py-3 hover:bg-gray-800/30 cursor-pointer border-b border-gray-800/30 transition-all duration-200 animate-fade-in-up ${
                    selectedCoin?.symbol === coin.symbol
                      ? "bg-yellow-500/5 border-l-2 border-l-yellow-500"
                      : ""
                  }`}
                >
                  <div className="w-24">
                    <div className="font-medium text-sm">{coin.symbol}</div>
                    <div className="text-[10px] text-gray-500">
                      {COIN_NAMES[coin.symbol]}
                    </div>
                  </div>
                  <div className="flex-1 text-right">
                    <div
                      className={`text-sm font-medium ${coin.change24h >= 0 ? "text-green-500" : "text-red-500"}`}
                    >
                      {formatPrice(coin.priceKrw)}
                    </div>
                  </div>
                  <div
                    className={`w-16 text-right text-xs font-medium ${coin.change24h >= 0 ? "text-green-500" : "text-red-500"}`}
                  >
                    {coin.change24h >= 0 ? "+" : ""}
                    {coin.change24h.toFixed(2)}%
                  </div>
                  <div className="w-16 flex justify-end">
                    <MiniChart up={coin.change24h >= 0} />
                  </div>
                </div>
              ))
            )}
          </div>
        </aside>

        {/* Center - Chart & Order */}
        <main className="flex-1 flex flex-col min-w-0 animate-fade-in">
          {/* Ticker Bar */}
          {selectedCoin && (
            <div className="flex items-center gap-6 px-4 py-3 border-b border-gray-800 bg-[#0d1117]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center text-yellow-500 font-bold">
                  {selectedCoin.symbol.charAt(0)}
                </div>
                <div>
                  <div className="text-lg font-bold">
                    {selectedCoin.symbol}/KRW
                  </div>
                  <div className="text-xs text-gray-500">
                    {COIN_NAMES[selectedCoin.symbol]}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-8 text-sm ml-4">
                <div>
                  <div className="text-gray-500 text-xs mb-0.5">현재가</div>
                  <div
                    className={`text-xl font-bold ${selectedCoin.change24h >= 0 ? "text-green-500" : "text-red-500"}`}
                  >
                    {formatPrice(selectedCoin.priceKrw)}
                    <span className="text-xs ml-1 text-gray-400">KRW</span>
                  </div>
                </div>
                <div>
                  <div className="text-gray-500 text-xs mb-0.5">전일대비</div>
                  <div
                    className={`font-medium ${selectedCoin.change24h >= 0 ? "text-green-500" : "text-red-500"}`}
                  >
                    {selectedCoin.change24h >= 0 ? "▲" : "▼"}{" "}
                    {Math.abs(selectedCoin.change24h).toFixed(2)}%
                  </div>
                </div>
                <div className="hidden sm:block">
                  <div className="text-gray-500 text-xs mb-0.5">고가(24H)</div>
                  <div className="text-red-400">
                    {formatPrice(selectedCoin.high24h * 1350)}
                  </div>
                </div>
                <div className="hidden sm:block">
                  <div className="text-gray-500 text-xs mb-0.5">저가(24H)</div>
                  <div className="text-blue-400">
                    {formatPrice(selectedCoin.low24h * 1350)}
                  </div>
                </div>
                <div className="hidden md:block">
                  <div className="text-gray-500 text-xs mb-0.5">
                    거래량(24H)
                  </div>
                  <div>
                    {selectedCoin.volume24h.toLocaleString(undefined, {
                      maximumFractionDigits: 0,
                    })}{" "}
                    <span className="text-gray-500">{selectedCoin.symbol}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Chart Area */}
          <div className="flex-1 min-h-[300px] md:min-h-[400px] border-b border-gray-800">
            {selectedCoin ? (
              <Chart
                symbol={selectedCoin.symbol}
                priceKrw={selectedCoin.priceKrw}
                change24h={selectedCoin.change24h}
              />
            ) : (
              <div className="h-full bg-[#0d1117] flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
            )}
          </div>

          {/* Order Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 border-t border-gray-800">
            {/* Buy */}
            <div className="p-4 border-r border-gray-800">
              <div className="flex items-center justify-between mb-4">
                <span className="text-green-500 font-bold text-lg">매수</span>
                <div className="flex gap-1">
                  <button
                    onClick={() => setOrderType("limit")}
                    className={`px-3 py-1 text-xs rounded ${orderType === "limit" ? "bg-gray-700 text-white" : "text-gray-500"}`}
                  >
                    지정가
                  </button>
                  <button
                    onClick={() => setOrderType("market")}
                    className={`px-3 py-1 text-xs rounded ${orderType === "market" ? "bg-gray-700 text-white" : "text-gray-500"}`}
                  >
                    시장가
                  </button>
                </div>
              </div>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs text-gray-500 mb-1.5">
                    <span>주문가능</span>
                    <span>{formatPrice(profile?.balance || 0)} KRW</span>
                  </div>
                  {orderType === "limit" && (
                    <div className="flex">
                      <input
                        type="text"
                        value={buyPrice}
                        onChange={(e) => setBuyPrice(e.target.value)}
                        className="flex-1 bg-gray-800/50 px-3 py-2.5 rounded-l text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                      />
                      <span className="bg-gray-800 px-3 py-2.5 rounded-r text-sm text-gray-400 border border-l-0 border-gray-700">
                        KRW
                      </span>
                    </div>
                  )}
                </div>
                <div>
                  <div className="flex">
                    <input
                      type="text"
                      placeholder="수량"
                      value={buyAmount}
                      onChange={(e) => setBuyAmount(e.target.value)}
                      className="flex-1 bg-gray-800/50 px-3 py-2.5 rounded-l text-sm border border-gray-700 focus:outline-none focus:border-green-500"
                    />
                    <span className="bg-gray-800 px-3 py-2.5 rounded-r text-sm text-gray-400 border border-l-0 border-gray-700">
                      {selectedCoin?.symbol}
                    </span>
                  </div>
                </div>
                <div className="flex gap-1">
                  {["10%", "25%", "50%", "100%"].map((pct) => (
                    <button
                      key={pct}
                      className="flex-1 py-2 text-xs bg-gray-800/50 rounded hover:bg-gray-700 border border-gray-700/50"
                    >
                      {pct}
                    </button>
                  ))}
                </div>
                <div className="flex justify-between text-sm py-2 border-t border-gray-800/50">
                  <span className="text-gray-500">주문총액</span>
                  <span className="font-medium">
                    {calculateTotal(buyPrice, buyAmount)} KRW
                  </span>
                </div>
                <button className="w-full py-3.5 bg-green-600 hover:bg-green-500 rounded-lg font-bold text-lg transition-all btn-press">
                  매수
                </button>
              </div>
            </div>

            {/* Sell */}
            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <span className="text-red-500 font-bold text-lg">매도</span>
                <div className="flex gap-1">
                  <button
                    onClick={() => setOrderType("limit")}
                    className={`px-3 py-1 text-xs rounded ${orderType === "limit" ? "bg-gray-700 text-white" : "text-gray-500"}`}
                  >
                    지정가
                  </button>
                  <button
                    onClick={() => setOrderType("market")}
                    className={`px-3 py-1 text-xs rounded ${orderType === "market" ? "bg-gray-700 text-white" : "text-gray-500"}`}
                  >
                    시장가
                  </button>
                </div>
              </div>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs text-gray-500 mb-1.5">
                    <span>주문가능</span>
                    <span>0 {selectedCoin?.symbol}</span>
                  </div>
                  {orderType === "limit" && (
                    <div className="flex">
                      <input
                        type="text"
                        value={sellPrice}
                        onChange={(e) => setSellPrice(e.target.value)}
                        className="flex-1 bg-gray-800/50 px-3 py-2.5 rounded-l text-sm border border-gray-700 focus:outline-none focus:border-red-500"
                      />
                      <span className="bg-gray-800 px-3 py-2.5 rounded-r text-sm text-gray-400 border border-l-0 border-gray-700">
                        KRW
                      </span>
                    </div>
                  )}
                </div>
                <div>
                  <div className="flex">
                    <input
                      type="text"
                      placeholder="수량"
                      value={sellAmount}
                      onChange={(e) => setSellAmount(e.target.value)}
                      className="flex-1 bg-gray-800/50 px-3 py-2.5 rounded-l text-sm border border-gray-700 focus:outline-none focus:border-red-500"
                    />
                    <span className="bg-gray-800 px-3 py-2.5 rounded-r text-sm text-gray-400 border border-l-0 border-gray-700">
                      {selectedCoin?.symbol}
                    </span>
                  </div>
                </div>
                <div className="flex gap-1">
                  {["10%", "25%", "50%", "100%"].map((pct) => (
                    <button
                      key={pct}
                      className="flex-1 py-2 text-xs bg-gray-800/50 rounded hover:bg-gray-700 border border-gray-700/50"
                    >
                      {pct}
                    </button>
                  ))}
                </div>
                <div className="flex justify-between text-sm py-2 border-t border-gray-800/50">
                  <span className="text-gray-500">주문총액</span>
                  <span className="font-medium">
                    {calculateTotal(sellPrice, sellAmount)} KRW
                  </span>
                </div>
                <button className="w-full py-3.5 bg-red-600 hover:bg-red-500 rounded-lg font-bold text-lg transition-all btn-press">
                  매도
                </button>
              </div>
            </div>
          </div>
        </main>

        {/* Right Sidebar - Orderbook */}
        <aside className="hidden xl:flex flex-col w-80 border-l border-gray-800 h-[calc(100vh-56px)] animate-slide-in-right">
          <div className="flex border-b border-gray-800">
            <button className="flex-1 py-3 text-sm text-white border-b-2 border-yellow-500 font-medium">
              호가
            </button>
            <button className="flex-1 py-3 text-sm text-gray-400 hover:text-white">
              체결
            </button>
          </div>

          {/* Orderbook Header */}
          <div className="flex px-4 py-2 text-xs text-gray-500 border-b border-gray-800/50 bg-[#0d1117]">
            <span className="flex-1">가격(KRW)</span>
            <span className="w-20 text-right">수량</span>
            <span className="w-16 text-right">누적</span>
          </div>

          {/* Sell Orders */}
          <div className="text-xs flex-1 overflow-y-auto">
            {[5, 4, 3, 2, 1].map((i) => {
              const price = (selectedCoin?.priceKrw ?? 0) + i * 10000;
              const amount = (Math.random() * 2 + 0.1).toFixed(4);
              const barWidth = Math.random() * 40 + 10;
              return (
                <div
                  key={`sell-${i}`}
                  className="flex items-center px-4 py-2 hover:bg-gray-800/30 relative cursor-pointer"
                >
                  <div
                    className="absolute right-0 top-0 bottom-0 bg-red-500/10"
                    style={{ width: `${barWidth}%` }}
                  />
                  <span className="flex-1 text-red-500 relative z-10 font-medium">
                    {formatPrice(price)}
                  </span>
                  <span className="w-20 text-right relative z-10">
                    {amount}
                  </span>
                  <span className="w-16 text-right relative z-10 text-gray-500">
                    {(parseFloat(amount) * (6 - i)).toFixed(4)}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Current Price */}
          <div className="px-4 py-4 border-y border-gray-800 bg-[#0d1117]">
            <div
              className={`text-2xl font-bold ${(selectedCoin?.change24h ?? 0) >= 0 ? "text-green-500" : "text-red-500"}`}
            >
              {selectedCoin?.priceKrw
                ? formatPrice(selectedCoin.priceKrw)
                : "-"}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              ≈ $
              {selectedCoin?.price?.toLocaleString(undefined, {
                maximumFractionDigits: 2,
              })}{" "}
              USD
            </div>
          </div>

          {/* Buy Orders */}
          <div className="text-xs flex-1 overflow-y-auto">
            {[1, 2, 3, 4, 5].map((i) => {
              const price = (selectedCoin?.priceKrw ?? 0) - i * 10000;
              const amount = (Math.random() * 2 + 0.1).toFixed(4);
              const barWidth = Math.random() * 40 + 10;
              return (
                <div
                  key={`buy-${i}`}
                  className="flex items-center px-4 py-2 hover:bg-gray-800/30 relative cursor-pointer"
                >
                  <div
                    className="absolute right-0 top-0 bottom-0 bg-green-500/10"
                    style={{ width: `${barWidth}%` }}
                  />
                  <span className="flex-1 text-green-500 relative z-10 font-medium">
                    {formatPrice(price)}
                  </span>
                  <span className="w-20 text-right relative z-10">
                    {amount}
                  </span>
                  <span className="w-16 text-right relative z-10 text-gray-500">
                    {(parseFloat(amount) * i).toFixed(4)}
                  </span>
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
