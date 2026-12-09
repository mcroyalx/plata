"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";\nimport Link from "next/link";
import { saveSession } from "../../lib/auth";

export default function AuthCallback() {
  const router = useRouter();
  const [message, setMessage] = useState("Confirming your email…");

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const accessToken = hash.get("access_token");
    const refreshToken = hash.get("refresh_token");
    const expiresIn = Number(hash.get("expires_in") ?? 3600);

    if (accessToken && refreshToken) {
      saveSession({
        access_token: accessToken,
        refresh_token: refreshToken,
        expires_at: Math.floor(Date.now() / 1000) + expiresIn,
        token_type: hash.get("token_type") ?? "bearer"
      });
      router.replace("/");
      return;
    }

    const error = hash.get("error_description") ?? new URLSearchParams(window.location.search).get("error_description");
    setMessage(error ? decodeURIComponent(error.replace(/\+/g, " ")) : "Confirmation link is invalid or expired. Return to sign in and request a new email.");
  }, [router]);

  return <main className="auth-shell"><section className="auth-card"><Link className="brand auth-brand" href="/"><span className="brand-mark">P</span><span>plata</span></Link><p className="eyebrow">PLATA ACCOUNT</p><h1>Account confirmation</h1><p className="auth-subtitle">{message}</p><Link className="auth-back" href="/auth">Return to sign in</Link></section></main>;
}

import Link from "next/link";
