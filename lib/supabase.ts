/**
 * ===========================================
 * Supabase 클라이언트
 * ===========================================
 *
 * 클라이언트 사이드에서 사용 (React 컴포넌트)
 */

import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_KEY!,
);
