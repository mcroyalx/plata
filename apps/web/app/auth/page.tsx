"use client";

import { type FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn, signUp } from "../../lib/auth";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (mode === "signin") {
        await signIn(email.trim(), password);
        router.replace("/");
      } else {
        const signedIn = await signUp(email.trim(), password);
        if (signedIn) router.replace("/");
        else setNotice("Почти готово. Проверьте почту и подтвердите адрес, затем войдите в аккаунт.");
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Что-то пошло не так. Попробуйте ещё раз.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <Link className="brand auth-brand" href="/"><span className="brand-mark">P</span><span>plata</span></Link>
        <p className="eyebrow">PLATA ACCOUNT</p>
        <h1>{mode === "signin" ? "Welcome back." : "Create your account."}</h1>
        <p className="auth-subtitle">One account for your Plata workspace.</p>

        <div className="auth-tabs" role="tablist" aria-label="Account action">
          <button type="button" className={mode === "signin" ? "selected" : ""} onClick={() => { setMode("signin"); setError(""); setNotice(""); }}>Sign in</button>
          <button type="button" className={mode === "signup" ? "selected" : ""} onClick={() => { setMode("signup"); setError(""); setNotice(""); }}>Create account</button>
        </div>

        <form className="auth-form" onSubmit={submit}>
          <label htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required />
          <label htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" required />
          {error && <p className="auth-message error" role="alert">{error}</p>}
          {notice && <p className="auth-message notice" role="status">{notice}</p>}
          <button className="auth-submit" type="submit" disabled={busy}>{busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}</button>
        </form>

        <p className="auth-legal">By continuing, you agree to use this preview responsibly. Account access does not enable financial transactions.</p>
        <Link className="auth-back" href="/">← Back to overview</Link>
      </section>
      <footer className="auth-footer">© 2026 Plata · Secure account access</footer>
    </main>
  );
}
