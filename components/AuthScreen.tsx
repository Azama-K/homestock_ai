"use client";

import { useState } from "react";
import { getSupabase } from "@/lib/supabaseClient";

type Mode = "signIn" | "signUp" | "reset";

const titles: Record<Mode, string> = {
  signIn: "ログイン",
  signUp: "アカウント作成",
  reset: "パスワード再設定"
};

export function AuthScreen() {
  const [mode, setMode] = useState<Mode>("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function switchMode(next: Mode) {
    setMode(next);
    setMessage("");
    setError("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    setMessage("");
    setError("");
    setIsSubmitting(true);
    const supabase = getSupabase();
    const redirectTo = window.location.origin;

    try {
      if (mode === "signIn") {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) setError(translateAuthError(signInError.message));
      } else if (mode === "signUp") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: redirectTo }
        });
        if (signUpError && !isAlreadyRegisteredError(signUpError)) {
          setError(translateAuthError(signUpError.message));
        } else if (!data.session) {
          // 登録済みのアドレスでも新規でも同じ案内にする(他人がアドレスの登録有無を調べられないように)
          setMessage(SIGN_UP_SENT_MESSAGE);
          setMode("signIn");
        }
      } else {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
        if (resetError) {
          setError(translateAuthError(resetError.message));
        } else {
          setMessage("入力したメールアドレスが登録されていれば、パスワード再設定用のメールを送りました。メール内のリンクを開いてください。");
        }
      }
    } catch {
      setError("通信に失敗しました。通信状態を確認してください。");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-2xl font-bold text-ink">{titles[mode]}</h1>
      <p className="mt-2 text-sm leading-6 text-ink/65">
        {mode === "reset"
          ? "登録したメールアドレスに、再設定用のリンクを送ります。"
          : "データはアカウントに保存され、スマホとPCなど複数の端末で同じ内容を見られます。"}
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4 rounded-md border border-black/10 bg-white p-5">
        {message ? <div className="rounded-md bg-mint px-3 py-2 text-sm font-medium text-ink">{message}</div> : null}
        {error ? <div className="rounded-md bg-red-50 px-3 py-2 text-sm font-medium text-coral">{error}</div> : null}

        <label className="block">
          <span className="mb-1.5 block text-sm font-bold text-ink/75">メールアドレス</span>
          <input
            className="input"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>

        {mode !== "reset" ? (
          <label className="block">
            <span className="mb-1.5 block text-sm font-bold text-ink/75">パスワード</span>
            <input
              className="input"
              type="password"
              autoComplete={mode === "signUp" ? "new-password" : "current-password"}
              minLength={mode === "signUp" ? 8 : undefined}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            {mode === "signUp" ? <span className="mt-1 block text-xs text-ink/55">8文字以上で入力してください。</span> : null}
          </label>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="focus-ring w-full rounded-md bg-leaf px-5 py-3 font-bold text-white hover:bg-leaf/90 disabled:opacity-60"
        >
          {isSubmitting ? "送信中..." : mode === "signIn" ? "ログイン" : mode === "signUp" ? "アカウントを作成" : "再設定メールを送る"}
        </button>
      </form>

      <div className="mt-4 flex flex-col items-start gap-2 text-sm">
        {mode !== "signIn" ? (
          <ModeLink onClick={() => switchMode("signIn")}>ログイン画面に戻る</ModeLink>
        ) : (
          <>
            <ModeLink onClick={() => switchMode("signUp")}>はじめての方：アカウントを作成</ModeLink>
            <ModeLink onClick={() => switchMode("reset")}>パスワードを忘れた場合</ModeLink>
          </>
        )}
      </div>
    </div>
  );
}

export function PasswordUpdateScreen({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    setError("");
    setIsSubmitting(true);
    try {
      const { error: updateError } = await getSupabase().auth.updateUser({ password });
      if (updateError) {
        setError(translateAuthError(updateError.message));
      } else {
        onDone();
      }
    } catch {
      setError("通信に失敗しました。通信状態を確認してください。");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-2xl font-bold text-ink">新しいパスワード</h1>
      <form onSubmit={handleSubmit} className="mt-5 space-y-4 rounded-md border border-black/10 bg-white p-5">
        {error ? <div className="rounded-md bg-red-50 px-3 py-2 text-sm font-medium text-coral">{error}</div> : null}
        <label className="block">
          <span className="mb-1.5 block text-sm font-bold text-ink/75">新しいパスワード（8文字以上）</span>
          <input
            className="input"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        <button
          type="submit"
          disabled={isSubmitting}
          className="focus-ring w-full rounded-md bg-leaf px-5 py-3 font-bold text-white hover:bg-leaf/90 disabled:opacity-60"
        >
          {isSubmitting ? "保存中..." : "パスワードを変更"}
        </button>
      </form>
    </div>
  );
}

function ModeLink({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="focus-ring rounded-sm font-bold text-leaf underline underline-offset-2">
      {children}
    </button>
  );
}

const SIGN_UP_SENT_MESSAGE =
  "確認メールを送りました。メール内のリンクを開いてからログインしてください。メールが届かない場合は、ログインするか「パスワードを忘れた場合」をお試しください。";

// 「すでに登録済み」のエラー(Supabaseの設定でメール確認がオフのときに返る)
function isAlreadyRegisteredError(error: { message: string; code?: string }): boolean {
  return error.code === "user_already_exists" || error.code === "email_exists" || /already (been )?registered/i.test(error.message);
}

function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) return "メールアドレスまたはパスワードが違います。";
  if (lower.includes("email not confirmed")) return "メールアドレスの確認が済んでいません。確認メールのリンクを開いてください。";
  if (lower.includes("password should be")) return "パスワードが短すぎるか、簡単すぎます。8文字以上で設定してください。";
  if (lower.includes("rate limit") || lower.includes("security purposes")) return "短時間に何度も操作されました。しばらく待ってからお試しください。";
  if (lower.includes("same password") || lower.includes("different from the old")) return "以前と違うパスワードを設定してください。";
  return message;
}
