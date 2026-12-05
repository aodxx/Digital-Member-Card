"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Coffee,
  Loader2,
  Phone,
  Sparkles,
  User,
} from "lucide-react";
import { checkOrGetMember, registerMember } from "@/app/actions/member";
import { useLiff } from "@/components/LiffProvider";
import { ToastBanner } from "@/components/ToastBanner";
import { ROUTES, THAI_PHONE_REGEX } from "@/lib/constants";
import { publicEnv } from "@/lib/env";

export function OnboardingView() {
  const router = useRouter();
  const { profile, isLoading: liffLoading, error: liffError } = useLiff();

  const [checkingMember, setCheckingMember] = useState<boolean>(true);
  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function verifyMembership() {
      if (liffLoading) return;
      if (!profile) {
        setCheckingMember(false);
        return;
      }

      setCheckingMember(true);
      setErrorMessage(null);
      const res = await checkOrGetMember(profile.lineUserId);

      if (cancelled) return;

      if (res.success && res.data?.member) {
        router.replace(ROUTES.card);
        return;
      }

      if (!res.success && res.error) {
        setErrorMessage(res.error);
      }

      setCheckingMember(false);
    }

    verifyMembership();

    return () => {
      cancelled = true;
    };
  }, [liffLoading, profile, router]);

  const isPhoneValid = THAI_PHONE_REGEX.test(phoneNumber);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!profile || submitting) return;

    if (!isPhoneValid) {
      setErrorMessage("กรุณากรอกเบอร์โทรศัพท์มือถือ 10 หลัก (ขึ้นต้นด้วย 0)");
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);

    const res = await registerMember({
      lineUserId: profile.lineUserId,
      displayName: profile.displayName,
      avatarUrl: profile.avatarUrl,
      phoneNumber,
    });

    if (!res.success) {
      setErrorMessage(res.error ?? "ไม่สามารถเปิดบัตรสมาชิกได้");
      setSubmitting(false);
      return;
    }

    router.replace(ROUTES.card);
  }

  if (liffLoading || checkingMember) {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-4 py-8">
        <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
          <div className="mx-auto mb-4 h-14 w-14 animate-pulse rounded-2xl bg-stone-200" />
          <div className="mx-auto mb-2 h-6 w-48 animate-pulse rounded-lg bg-stone-200" />
          <div className="mx-auto mb-6 h-4 w-64 animate-pulse rounded-lg bg-stone-100" />
          <div className="mb-4 h-20 w-full animate-pulse rounded-2xl bg-stone-100" />
          <div className="mb-4 h-12 w-full animate-pulse rounded-2xl bg-stone-100" />
          <div className="h-12 w-full animate-pulse rounded-2xl bg-stone-200" />
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-4 py-8">
      <div className="rounded-3xl border border-stone-200/90 bg-white p-6 shadow-xl shadow-stone-900/5">
        {/* Brand Header */}
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2c1e16] to-[#6b4423] text-amber-200 shadow-md">
            <Coffee className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#2c1e16]">
            {publicEnv.shopName}
          </h1>
          <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-900">
            <Sparkles className="h-3.5 w-3.5 text-amber-600" />
            สมัครสมาชิกฟรี สะสมแต้มรับสิทธิพิเศษทันที
          </p>
        </div>

        {(liffError || errorMessage) && (
          <div className="mb-5">
            <ToastBanner
              type="error"
              message={liffError ?? errorMessage ?? "เกิดข้อผิดพลาด"}
              onClose={() => setErrorMessage(null)}
            />
          </div>
        )}

        {/* Auto-filled LINE Profile Card */}
        {profile && (
          <div className="mb-6 flex items-center gap-3.5 rounded-2xl border border-stone-200/80 bg-[#faf7f2] p-3.5">
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.displayName}
                className="h-14 w-14 shrink-0 rounded-full border-2 border-white object-cover shadow-sm"
              />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-800">
                <User className="h-6 w-6" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-stone-500">
                บัญชี LINE ที่เชื่อมต่อ
              </p>
              <p className="truncate text-base font-bold text-[#2c1e16]">
                {profile.displayName}
              </p>
            </div>
          </div>
        )}

        {/* Phone Number Onboarding Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="phone-number"
              className="mb-1.5 block text-sm font-semibold text-[#2c1e16]"
            >
              เบอร์โทรศัพท์มือถือ
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-stone-400" />
              <input
                id="phone-number"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={10}
                value={phoneNumber}
                onChange={(e) => {
                  const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 10);
                  setPhoneNumber(digitsOnly);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="0812345678"
                disabled={submitting || !profile}
                className="min-h-[48px] w-full rounded-2xl border border-stone-300 bg-white py-3 pr-11 pl-11 text-base font-medium tracking-wider text-[#2c1e16] placeholder:text-stone-400 focus:border-amber-600 focus:ring-2 focus:ring-amber-600/20 focus:outline-none disabled:bg-stone-100"
              />
              {isPhoneValid && (
                <CheckCircle2 className="absolute top-1/2 right-3.5 h-5 w-5 -translate-y-1/2 text-emerald-600" />
              )}
            </div>
            <p className="mt-1.5 text-xs text-stone-500">
              กรอกตัวเลข 10 หลัก (เช่น 0812345678) เพื่อใช้สะสมและยืนยันตัวตนหน้าร้าน
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting || !profile || !isPhoneValid}
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#2c1e16] px-5 py-3.5 text-base font-bold text-amber-50 shadow-lg shadow-[#2c1e16]/20 transition hover:bg-[#3f2c21] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>กำลังเปิดบัตรสมาชิก...</span>
              </>
            ) : (
              <span>เปิดบัตรสมาชิกเลย</span>
            )}
          </button>
        </form>
      </div>
    </main>
  );
}
