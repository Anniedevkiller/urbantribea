"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Loader2, Shield } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const json = (await res.json()) as {
        error?: string;
        user?: { role: "ADMIN" | "STAFF" };
      };

      if (!res.ok || !json.user) {
        throw new Error(json.error || "Authentication failed.");
      }

      if (json.user.role !== "ADMIN") {
        router.push("/verify");
        router.refresh();
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="pt-20 min-h-screen bg-[#000000] text-[#F3EADF] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-3xl bg-[#15151A] border border-[#9AA0B5]/20 p-8 sm:p-10 space-y-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="bg-[#000000] rounded-xl p-1.5 border border-[#9AA0B5]/20">
            <Image
              src="/images/urban-tribe-logo.jpg"
              alt="Urban Tribe"
              width={48}
              height={32}
              className="h-8 w-auto object-contain"
            />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0053FA]/15 border border-[#0053FA]/40 px-3 py-1 text-xs font-bold uppercase tracking-widest text-[#0053FA]">
            <Shield className="h-3.5 w-3.5" />
            Admin Access
          </span>
        </div>

        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">
            Urban Tribe Console
          </h1>
          <p className="mt-1.5 text-sm text-[#9AA0B5]">
            Sign in with an administrator account to manage events, tickets,
            vendors, participants, and content.
          </p>
        </div>

        {error && (
          <div className="rounded-2xl bg-[#000000] border border-[#0053FA] px-4 py-3 text-sm text-[#F3EADF]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#9AA0B5] mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@urbantribe.example"
              className="w-full rounded-xl bg-[#000000] border border-[#9AA0B5]/25 px-4 py-3 text-sm text-[#F3EADF] placeholder:text-[#9AA0B5]/60 focus:border-[#0053FA] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#9AA0B5] mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl bg-[#000000] border border-[#9AA0B5]/25 px-4 py-3 text-sm text-[#F3EADF] placeholder:text-[#9AA0B5]/60 focus:border-[#0053FA] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="ut-lift w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0053FA] py-3.5 text-sm font-semibold text-[#F3EADF] disabled:opacity-50"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Sign In to Dashboard
          </button>
        </form>
      </div>
    </div>
  );
}
