"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    // 유효성 검사
    if (!email || !password || !confirmPassword) {
      setError("모든 필드를 입력해주세요.");
      return;
    }

    if (password !== confirmPassword) {
      setError("비밀번호가 일치하지 않습니다.");
      return;
    }

    if (password.length < 6) {
      setError("비밀번호는 6자 이상이어야 합니다.");
      return;
    }

    if (!agreeTerms) {
      setError("이용약관에 동의해주세요.");
      return;
    }

    setLoading(true);

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    // 회원가입 성공
    alert("회원가입이 완료되었습니다! 이메일을 확인해주세요.");
    router.push("/login");
  }

  return (
    <div className="min-h-screen bg-[#0b0e11] flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-800 animate-fade-in">
        <div className="flex items-center justify-between px-4 h-14">
          <Link href="/" className="flex items-center gap-2 hover-lift">
            <Image src="/cox_logo.png" alt="COX" width={32} height={32} />
            <span className="text-xl font-bold text-white">COX</span>
          </Link>
        </div>
      </header>

      {/* Signup Form */}
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md animate-fade-in-up">
          <div className="bg-[#1a1d23] rounded-lg p-8 border border-gray-800 hover:border-gray-700 transition-colors">
            <h1 className="text-2xl font-bold text-white mb-2 animate-fade-in">
              회원가입
            </h1>
            <p className="text-gray-400 text-sm mb-8">
              COX Exchange 계정을 만들어보세요
            </p>

            {error && (
              <div className="bg-red-500/10 border border-red-500/50 text-red-500 px-4 py-3 rounded mb-4 text-sm animate-fade-in">
                {error}
              </div>
            )}

            <form onSubmit={handleSignup} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2">
                  이메일
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="이메일을 입력하세요"
                  className="w-full bg-[#0b0e11] text-white px-4 py-3 rounded border border-gray-700 focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 transition-all duration-200"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-2">
                  비밀번호
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="비밀번호를 입력하세요"
                  className="w-full bg-[#0b0e11] text-white px-4 py-3 rounded border border-gray-700 focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 transition-all duration-200"
                />
                <p className="text-xs text-gray-500 mt-1">6자 이상</p>
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-2">
                  비밀번호 확인
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="비밀번호를 다시 입력하세요"
                  className="w-full bg-[#0b0e11] text-white px-4 py-3 rounded border border-gray-700 focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 transition-all duration-200"
                />
              </div>

              <div className="space-y-3 pt-2">
                <label className="flex items-start gap-3 text-sm text-gray-400 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="mt-0.5 rounded border-gray-600 bg-gray-800 transition-colors"
                  />
                  <span className="group-hover:text-gray-300 transition-colors">
                    <a
                      href="#"
                      className="text-yellow-500 hover:text-yellow-400 transition-colors"
                    >
                      이용약관
                    </a>{" "}
                    및{" "}
                    <a
                      href="#"
                      className="text-yellow-500 hover:text-yellow-400 transition-colors"
                    >
                      개인정보처리방침
                    </a>
                    에 동의합니다
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-yellow-500 hover:bg-yellow-400 disabled:bg-yellow-500/50 disabled:cursor-not-allowed text-black font-bold py-3 rounded transition-all mt-6 btn-press hover:shadow-lg hover:shadow-yellow-500/20"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin"></div>
                    처리중...
                  </span>
                ) : (
                  "회원가입"
                )}
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-gray-700">
              <p className="text-center text-gray-400 text-sm">
                이미 계정이 있으신가요?{" "}
                <Link
                  href="/login"
                  className="text-yellow-500 hover:text-yellow-400 font-medium transition-colors"
                >
                  로그인
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
