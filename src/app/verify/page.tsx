"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import jsQR from "jsqr";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Loader2,
  LogOut,
  QrCode,
  ShieldCheck,
  XCircle,
} from "lucide-react";

interface StaffUser {
  id?: string;
  userId?: string;
  name: string;
  email: string;
  role: "ADMIN" | "STAFF";
}

interface TicketLookup {
  id: string;
  bookingReference: string;
  ticketTypeName: string;
  holderName: string;
  holderEmail: string;
  status: string;
  redeemedAt: string | null;
  redeemedBy: string | null;
  event: {
    title: string;
    dateDisplay: string;
    location: string;
  };
}

export default function StaffVerifyPage() {
  const [user, setUser] = useState<StaffUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  // Login form state for unauthenticated staff
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // Scanner / verification state
  const [codeInput, setCodeInput] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [redeemLoading, setRedeemLoading] = useState(false);
  const [ticket, setTicket] = useState<TicketLookup | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    kind: "success" | "blocked" | "error";
    text: string;
  } | null>(null);

  // Camera QR scanner
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then(async (res) => {
        if (res.ok) {
          const json = (await res.json()) as { user: StaffUser };
          setUser(json.user);
        }
      })
      .finally(() => setAuthChecked(true));

    return () => {
      stopCamera();
    };
  }, []);

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }

  async function startCamera() {
    setStatusMessage(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      setCameraActive(true);
      requestAnimationFrame(scanFrame);
    } catch {
      setStatusMessage({
        kind: "error",
        text: "Camera permission denied or unavailable. Enter the booking reference manually.",
      });
    }
  }

  function scanFrame() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !streamRef.current) return;

    if (video.srcObject !== streamRef.current) {
      video.srcObject = streamRef.current;
      void video.play();
    }

    if (video.readyState === video.HAVE_ENOUGH_DATA) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const decoded = jsQR(
          imageData.data,
          imageData.width,
          imageData.height
        );
        if (decoded?.data) {
          stopCamera();
          setCodeInput(decoded.data);
          void lookupCode(decoded.data);
          return;
        }
      }
    }

    if (streamRef.current) {
      requestAnimationFrame(scanFrame);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const json = (await res.json()) as { error?: string; user?: StaffUser };
      if (!res.ok || !json.user) {
        throw new Error(json.error || "Sign in failed.");
      }
      setUser(json.user);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleLogout() {
    stopCamera();
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setTicket(null);
    setStatusMessage(null);
  }

  async function lookupCode(codeToCheck: string) {
    if (!codeToCheck.trim()) return;
    setLookupLoading(true);
    setTicket(null);
    setStatusMessage(null);
    try {
      const res = await fetch(
        `/api/tickets/verify?code=${encodeURIComponent(codeToCheck.trim())}`
      );
      const json = (await res.json()) as {
        valid?: boolean;
        error?: string;
        ticket?: TicketLookup;
      };
      if (!res.ok || !json.ticket) {
        setStatusMessage({
          kind: "error",
          text: json.error || "Ticket could not be verified.",
        });
        return;
      }
      setTicket(json.ticket);
      if (json.ticket.status === "REDEEMED") {
        setStatusMessage({
          kind: "blocked",
          text: "ALREADY REDEEMED — Do not admit duplicate entry.",
        });
      }
    } catch (err) {
      setStatusMessage({
        kind: "error",
        text: err instanceof Error ? err.message : "Verification lookup failed.",
      });
    } finally {
      setLookupLoading(false);
    }
  }

  async function handleRedeem() {
    if (!ticket) return;
    setRedeemLoading(true);
    try {
      const res = await fetch("/api/tickets/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: ticket.bookingReference }),
      });
      const json = (await res.json()) as {
        redeemed?: boolean;
        duplicateBlocked?: boolean;
        error?: string;
        message?: string;
        ticket?: TicketLookup;
      };
      if (!res.ok || !json.redeemed) {
        setStatusMessage({
          kind: json.duplicateBlocked ? "blocked" : "error",
          text: json.error || "Failed to redeem ticket.",
        });
        if (json.ticket) setTicket(json.ticket);
        return;
      }
      if (json.ticket) setTicket(json.ticket);
      setStatusMessage({
        kind: "success",
        text: "Ticket verified & checked in! Guest cleared for entry.",
      });
    } catch (err) {
      setStatusMessage({
        kind: "error",
        text: err instanceof Error ? err.message : "Check-in failed.",
      });
    } finally {
      setRedeemLoading(false);
    }
  }

  return (
    <div className="pt-20">
      <section className="bg-[#000000] text-[#F3EADF] py-12 px-4 sm:px-6 lg:px-8 border-b border-[#15151A]">
        <div className="mx-auto max-w-4xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#0053FA]">
              Authorised Staff Portal
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold mt-1">
              Ticket Verification &amp; Check-In
            </h1>
          </div>
          {user && (
            <div className="flex items-center gap-3">
              <span className="text-xs text-[#9AA0B5]">
                {user.name} ({user.role})
              </span>
              {user.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className="rounded-full bg-[#15151A] border border-[#0053FA] px-4 py-1.5 text-xs font-semibold text-[#F3EADF]"
                >
                  Admin Dashboard
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#15151A] px-3.5 py-1.5 text-xs text-[#9AA0B5] hover:text-[#F3EADF]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="bg-[#F3EADF] text-[#000000] py-14 px-4 sm:px-6 lg:px-8 min-h-[70vh]">
        <div className="mx-auto max-w-4xl">
          {!authChecked ? (
            <div className="rounded-3xl bg-[#000000] text-[#F3EADF] p-10 text-center">
              <Loader2 className="h-8 w-8 text-[#0053FA] animate-spin mx-auto" />
            </div>
          ) : !user ? (
            <form
              onSubmit={handleLogin}
              className="mx-auto max-w-md rounded-3xl bg-[#000000] text-[#F3EADF] p-8 border border-[#15151A] space-y-5"
            >
              <div className="flex items-center gap-2 text-[#0053FA]">
                <ShieldCheck className="h-5 w-5" />
                <span className="text-xs font-bold uppercase tracking-widest">
                  Staff / Admin Sign In
                </span>
              </div>
              <h2 className="font-display text-2xl font-bold">
                Verify Credentials to Scan Tickets
              </h2>
              {loginError && (
                <p className="rounded-xl bg-[#15151A] border border-[#0053FA] p-3 text-xs text-[#F3EADF]">
                  {loginError}
                </p>
              )}
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="Staff or Admin email"
                className="w-full rounded-xl bg-[#15151A] border border-[#9AA0B5]/25 px-4 py-3 text-sm text-[#F3EADF] focus:border-[#0053FA] focus:outline-none"
              />
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Password"
                className="w-full rounded-xl bg-[#15151A] border border-[#9AA0B5]/25 px-4 py-3 text-sm text-[#F3EADF] focus:border-[#0053FA] focus:outline-none"
              />
              <button
                type="submit"
                disabled={loginLoading}
                className="w-full rounded-full bg-[#0053FA] py-3.5 text-sm font-semibold text-[#F3EADF]"
              >
                {loginLoading ? "Signing in..." : "Sign In"}
              </button>
            </form>
          ) : (
            <div className="space-y-6">
              <div className="rounded-3xl bg-[#000000] text-[#F3EADF] p-7 sm:p-8 border border-[#15151A] space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#0053FA]">
                    <QrCode className="h-4 w-4" />
                    Scan QR or Enter Booking Reference
                  </div>
                  <button
                    type="button"
                    onClick={cameraActive ? stopCamera : startCamera}
                    className="inline-flex items-center gap-2 rounded-full bg-[#15151A] border border-[#0053FA]/50 px-4 py-2 text-xs font-semibold text-[#F3EADF] hover:bg-[#0053FA]"
                  >
                    <Camera className="h-4 w-4" />
                    {cameraActive ? "Stop Camera" : "Open Camera Scanner"}
                  </button>
                </div>

                {cameraActive && (
                  <div className="rounded-2xl overflow-hidden bg-[#15151A] border border-[#0053FA] p-3">
                    <video
                      ref={videoRef}
                      playsInline
                      muted
                      className="w-full max-h-72 object-cover rounded-xl"
                    />
                    <canvas ref={canvasRef} className="hidden" />
                    <p className="text-center text-xs text-[#9AA0B5] mt-2">
                      Point camera directly at the attendee&apos;s Urban Tribe QR
                      code.
                    </p>
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void lookupCode(codeInput);
                  }}
                  className="flex flex-col sm:flex-row gap-3"
                >
                  <input
                    type="text"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value)}
                    placeholder="Booking ref (e.g. UT-TKT-...) or scanned UT|... token"
                    className="flex-1 rounded-xl bg-[#15151A] border border-[#9AA0B5]/25 px-4 py-3 text-sm text-[#F3EADF] placeholder:text-[#9AA0B5]/60 focus:border-[#0053FA] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={lookupLoading}
                    className="rounded-xl bg-[#0053FA] px-6 py-3 text-sm font-semibold text-[#F3EADF] disabled:opacity-50"
                  >
                    {lookupLoading ? "Checking..." : "Lookup Ticket"}
                  </button>
                </form>
              </div>

              {statusMessage && (
                <div
                  className={`rounded-3xl p-6 border flex items-start gap-4 ${
                    statusMessage.kind === "success"
                      ? "bg-[#000000] text-[#F3EADF] border-[#0053FA]"
                      : "bg-[#15151A] text-[#F3EADF] border-[#0053FA]"
                  }`}
                >
                  {statusMessage.kind === "success" ? (
                    <CheckCircle2 className="h-6 w-6 text-[#0053FA] shrink-0" />
                  ) : statusMessage.kind === "blocked" ? (
                    <AlertTriangle className="h-6 w-6 text-[#0053FA] shrink-0" />
                  ) : (
                    <XCircle className="h-6 w-6 text-[#9AA0B5] shrink-0" />
                  )}
                  <p className="text-sm sm:text-base font-semibold">
                    {statusMessage.text}
                  </p>
                </div>
              )}

              {ticket && (
                <div className="rounded-3xl bg-[#000000] text-[#F3EADF] border border-[#15151A] p-7 sm:p-8 space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#15151A] pb-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-[#0053FA]">
                        {ticket.event.title}
                      </p>
                      <h2 className="font-display text-2xl font-bold mt-1">
                        {ticket.bookingReference}
                      </h2>
                    </div>
                    <span
                      className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-widest ${
                        ticket.status === "VALID"
                          ? "bg-[#0053FA] text-[#F3EADF]"
                          : "bg-[#15151A] border border-[#9AA0B5]/30 text-[#9AA0B5]"
                      }`}
                    >
                      {ticket.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                    <div className="rounded-2xl bg-[#15151A] p-4">
                      <p className="text-xs text-[#9AA0B5] uppercase">
                        Attendee
                      </p>
                      <p className="font-bold mt-1">{ticket.holderName}</p>
                    </div>
                    <div className="rounded-2xl bg-[#15151A] p-4">
                      <p className="text-xs text-[#9AA0B5] uppercase">
                        Ticket Tier
                      </p>
                      <p className="font-bold text-[#0053FA] mt-1">
                        {ticket.ticketTypeName}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[#15151A] p-4">
                      <p className="text-xs text-[#9AA0B5] uppercase">
                        Redemption
                      </p>
                      <p className="font-bold mt-1">
                        {ticket.redeemedAt
                          ? `Redeemed ${new Date(
                              ticket.redeemedAt
                            ).toLocaleString()}`
                          : "Not yet redeemed"}
                      </p>
                    </div>
                  </div>

                  {ticket.status === "VALID" ? (
                    <button
                      type="button"
                      disabled={redeemLoading}
                      onClick={handleRedeem}
                      className="ut-lift w-full sm:w-auto rounded-full bg-[#0053FA] px-8 py-4 text-sm font-bold text-[#F3EADF] disabled:opacity-50"
                    >
                      {redeemLoading
                        ? "Confirming Check-In..."
                        : "Confirm Entry & Redeem Ticket"}
                    </button>
                  ) : (
                    <p className="text-xs font-semibold uppercase tracking-widest text-[#9AA0B5]">
                      Duplicate redemption is blocked by the server.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
