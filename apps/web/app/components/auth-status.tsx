"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getAccessToken, signOut } from "../../lib/auth";

type Profile = { id: string; email: string | null; role: string };

export default function AuthStatus() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      const token = await getAccessToken();
      if (!token) { if (active) setReady(true); return; }
      try {
        const response = await fetch("/api/backend/v1/me", {
          headers: { authorization: `Bearer ${token}` },
          cache: "no-store"
        });
        if (response.ok) {
          const result = await response.json() as { data: Profile };
          if (active) setProfile(result.data);
        }
      } catch {
        // The dashboard remains a demo preview when the API is offline.
      }
      if (active) setReady(true);
    }
    void load();
    return () => { active = false; };
  }, []);

  async function logout() {
    await signOut();
    setProfile(null);
  }

  if (!ready) return <span className="auth-status muted">ACCOUNT</span>;
  if (!profile) return <Link className="auth-link" href="/auth">Sign in</Link>;

  return (
    <div className="auth-user">
      <span className="auth-user-email">{profile.email ?? "Plata user"}</span>
      <span className="auth-user-role">{profile.role}</span>
      <button type="button" onClick={logout}>Sign out</button>
    </div>
  );
}
