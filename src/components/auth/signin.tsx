"use client";

import { Pending } from "../admin/useAction";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Infinity,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";

export default function Signin() {
  const router = useRouter();

  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState("");

  const enterDashboard = async (credentials: FormData) => {
    setIsVerifying(true);
    setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST", signal: AbortSignal.timeout(30000),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(credentials)),
      });
      if (response.ok) return window.location.replace("/admin/dashboard");
      setError(response.status === 429 ? "Too many attempts. Wait five minutes." : response.status === 401 ? "Incorrect email or password." : "Sign-in failed. Try again.");
    } catch {
      setError("Check your connection and try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f4f4f4] p-2 sm:p-3">
      <section className="relative flex min-h-[calc(100svh-16px)] sm:min-h-[calc(100svh-24px)] items-center justify-center overflow-hidden rounded-[20px] border border-white/10 bg-[#1d1b1e] px-5 py-20 text-white">

        {/* Background glow */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_100%_10%,rgba(255,255,255,0.12),transparent_35%),radial-gradient(ellipse_at_0%_100%,rgba(255,255,255,0.10),transparent_30%)]" />

        {/* Back button */}
        <button
          onClick={() => router.back()}
          type="button"
          className="absolute left-5 top-5 z-10 flex items-center gap-1.5 rounded-full border border-white/5 bg-white/[0.02] px-3 py-1.5 text-xs text-white/70 transition hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft size={14} />
          Back
        </button>

        {/* Authentication */}
        <div className="relative z-10 w-full max-w-[440px]">

          {/* Logo */}
          <div className="mb-7 flex justify-center">
            <div className="flex size-12 items-center justify-center rounded-xl border border-white/5 bg-white/[0.07] shadow-lg">
              <Infinity
                size={30}
                strokeWidth={1.7}
                className="text-white"
              />
            </div>
          </div>

          {/* Heading */}
          <div className="mb-8 text-center">
            <h1 className="text-[24px] font-medium tracking-tight sm:text-[27px]">
              Welcome back, Lucky
            </h1>
            <p className="mt-2 text-[13px] text-white/45">Sign in to manage your portfolio</p>
          </div>

          {error && <p role="alert" className="mb-3 text-sm text-red-300">{error}</p>}
            <form className="space-y-3" onSubmit={(event) => {
              event.preventDefault();
              enterDashboard(new FormData(event.currentTarget));
            }}>
              {["email", "password"].map(field => (
                <input key={field} aria-label={field === "email" ? "Email" : "Password"} name={field} type={field} required
                  autoComplete={field === "email" ? "username" : "current-password"}
                  placeholder={field === "email" ? "Email" : "Password"}
                  className="h-12 w-full rounded-xl border border-white/[0.07] bg-black/10 px-3 text-sm text-white outline-none placeholder:text-white/30 focus:border-white/30"
                />
              ))}
              <button disabled={isVerifying} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-white text-sm font-semibold text-black disabled:opacity-50">
                {isVerifying ? <Pending>Signing in...</Pending> : <>Continue to Dashboard <ArrowRight size={16}/></>}
              </button>
            </form>

          {/* Security info */}
          <div className="mt-5 flex h-12 items-center justify-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.015] text-xs text-white/65">
            <ShieldCheck size={15} className="text-white/50" />
            Administrator access only
          </div>

        </div>
      </section>
    </main>
  );
}
