/**
 * ===========================================
 * 인증 API (Supabase Auth)
 * ===========================================
 *
 * [흐름]
 * 회원가입: signUp() → Supabase Auth → 이메일 인증
 * 로그인: signIn() → Supabase Auth → 세션 생성
 * 로그아웃: signOut() → 세션 삭제
 */

"use server";

import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_KEY!
);

/**
 * 회원가입
 * @param email - 이메일
 * @param password - 비밀번호
 */
export async function signUp(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, data };
}

/**
 * 로그인
 * @param email - 이메일
 * @param password - 비밀번호
 */
export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, data };
}

/**
 * 로그아웃
 */
export async function signOut() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}

/**
 * 현재 사용자 조회
 */
export async function getCurrentUser() {
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, user };
}

/**
 * 비밀번호 재설정 이메일 발송
 * @param email - 이메일
 */
export async function resetPassword(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email);

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}
