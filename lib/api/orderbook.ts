/**
 * ===========================================
 * 호가 API
 * ===========================================
 *
 * [흐름]
 * Client → getOrderBook() → Supabase → Client
 */

"use server";

import { supabaseServer } from "../supabase-server";

/**
 * 호가 조회
 * @param coinId - 코인 ID
 * @param type - buy | sell | undefined
 */
export async function getOrderBook(coinId: string, type?: "buy" | "sell") {
  let query = supabaseServer
    .from("orderbook")
    .select("*")
    .eq("coin_id", coinId)
    .order("price", { ascending: type === "buy" });

  if (type) {
    query = query.eq("type", type);
  }

  const { data, error } = await query.limit(10);

  if (error) throw error;
  return data;
}

/**
 * 호가 추가
 */
export async function addOrder(
  coinId: string,
  type: "buy" | "sell",
  price: number,
  amount: number
) {
  const { error } = await supabaseServer.from("orderbook").insert({
    coin_id: coinId,
    type,
    price,
    amount,
    total: price * amount,
  });

  if (error) throw error;
  return { success: true };
}
