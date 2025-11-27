/**
 * ===========================================
 * 코인 API
 * ===========================================
 *
 * [흐름]
 * Client → getCoins() → Supabase → Client
 */

"use server";

import { supabaseServer } from "../supabase-server";

/**
 * 전체 코인 목록 + 가격 조회
 */
export async function getCoins() {
  const { data, error } = await supabaseServer
    .from("coins")
    .select(`
      *,
      coin_prices (
        price,
        change_24h,
        high_24h,
        low_24h,
        volume_24h
      )
    `)
    .eq("is_active", true);

  if (error) throw error;
  return data;
}

/**
 * 단일 코인 조회
 * @param symbol - BTC, ETH 등
 */
export async function getCoinBySymbol(symbol: string) {
  const { data, error } = await supabaseServer
    .from("coins")
    .select(`*, coin_prices (*)`)
    .eq("symbol", symbol.toUpperCase())
    .single();

  if (error) throw error;
  return data;
}

/**
 * 코인 가격 업데이트
 */
export async function updateCoinPrice(coinId: string, price: number) {
  const { error } = await supabaseServer
    .from("coin_prices")
    .update({ price, updated_at: new Date().toISOString() })
    .eq("coin_id", coinId);

  if (error) throw error;
  return { success: true };
}
