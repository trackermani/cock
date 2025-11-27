/**
 * ===========================================
 * Supabase 서버 클라이언트
 * ===========================================
 *
 * 서버 액션에서 사용 (Server Actions, API Routes)
 */

import { createClient } from "@supabase/supabase-js";

export const supabaseServer = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_KEY!
);
