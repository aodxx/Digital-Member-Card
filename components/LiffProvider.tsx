"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, UserCheck, ShieldCheck, ScanLine, X } from "lucide-react";
import { MOCK_CUSTOMERS, ROUTES } from "@/lib/constants";
import { publicEnv } from "@/lib/env";
import type { LiffProfile } from "@/types/database";

interface LiffContextValue {
  profile: LiffProfile | null;
  isLoading: boolean;
  error: string | null;
  isMockMode: boolean;
  activeMockIndex: number;
  switchMockProfile: (index: number) => void;
}

const LiffContext = createContext<LiffContextValue>({
  profile: null,
  isLoading: true,
  error: null,
  isMockMode: publicEnv.mockLiff,
  activeMockIndex: 0,
  switchMockProfile: () => {},
});

const MOCK_STORAGE_KEY = "digital_member_mock_idx";

export function useLiff() {
  return useContext(LiffContext);
}

export function LiffProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isMockMode = publicEnv.mockLiff;

  const [activeMockIndex, setActiveMockIndex] = useState<number>(0);
  const [profile, setProfile] = useState<LiffProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [switcherOpen, setSwitcherOpen] = useState<boolean>(false);

  const switchMockProfile = useCallback((index: number) => {
    const safeIdx = index >= 0 && index < MOCK_CUSTOMERS.length ? index : 0;
    setActiveMockIndex(safeIdx);
    setProfile(MOCK_CUSTOMERS[safeIdx]);
    try {
      window.sessionStorage.setItem(MOCK_STORAGE_KEY, String(safeIdx));
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      if (isMockMode) {
        let initialIdx = 0;
        try {
          const saved = window.sessionStorage.getItem(MOCK_STORAGE_KEY);
          if (saved !== null) {
            const parsed = Number(saved);
            if (
              Number.isInteger(parsed) &&
              parsed >= 0 &&
              parsed < MOCK_CUSTOMERS.length
            ) {
              initialIdx = parsed;
            }
          }
        } catch {
          // Ignore storage errors
        }

        if (!cancelled) {
          setActiveMockIndex(initialIdx);
          setProfile(MOCK_CUSTOMERS[initialIdx]);
          setIsLoading(false);
        }
        return;
      }

      // Real LINE LIFF Mode
      try {
        if (!publicEnv.liffId || publicEnv.liffId === "your_line_liff_id") {
          throw new Error("ยังไม่ได้ตั้งค่า NEXT_PUBLIC_LIFF_ID");
        }

        const liffModule = await import("@line/liff");
        const liff = liffModule.default;

        await liff.init({ liffId: publicEnv.liffId });

        if (!liff.isLoggedIn()) {
          liff.login();
          return;
        }

        const lineProfile = await liff.getProfile();
        if (!cancelled) {
          setProfile({
            lineUserId: lineProfile.userId,
            displayName: lineProfile.displayName,
            avatarUrl: lineProfile.pictureUrl ?? null,
          });
          setIsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "ไม่สามารถเชื่อมต่อ LINE LIFF ได้ กรุณาลองใหม่อีกครั้ง"
          );
          setIsLoading(false);
        }
      }
    }

    init();

    return () => {
      cancelled = true;
    };
  }, [isMockMode]);

  return (
    <LiffContext.Provider
      value={{
        profile,
        isLoading,
        error,
        isMockMode,
        activeMockIndex,
        switchMockProfile,
      }}
    >
      {children}

      {isMockMode && (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2 pb-[env(safe-area-inset-bottom)]">
          {switcherOpen && (
            <div className="w-64 rounded-2xl border border-stone-200 bg-white/95 p-3 shadow-xl backdrop-blur-md">
              <div className="mb-2 flex items-center justify-between border-b border-stone-100 pb-2">
                <span className="text-xs font-semibold text-stone-700">
                  Demo Mode Switcher
                </span>
                <button
                  type="button"
                  onClick={() => setSwitcherOpen(false)}
                  aria-label="ปิดหน้าต่างสลับโหมด"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-stone-400 hover:bg-stone-100 hover:text-stone-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-1.5">
                <p className="px-1 text-[11px] font-medium text-stone-500">
                  สลับบัญชีลูกค้า (LIFF Mock)
                </p>
                {MOCK_CUSTOMERS.map((c, idx) => {
                  const active = idx === activeMockIndex;
                  return (
                    <button
                      key={c.lineUserId}
                      type="button"
                      onClick={() => {
                        switchMockProfile(idx);
                        setSwitcherOpen(false);
                      }}
                      className={`flex min-h-[40px] w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs font-medium transition ${
                        active
                          ? "bg-amber-100 text-amber-900 ring-1 ring-amber-300"
                          : "bg-stone-50 text-stone-700 hover:bg-stone-100"
                      }`}
                    >
                      <UserCheck className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{c.displayName}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 space-y-1.5 border-t border-stone-100 pt-2">
                <p className="px-1 text-[11px] font-medium text-stone-500">
                  ข้ามไปยังหน้าจออื่น
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  <Link
                    href={ROUTES.home}
                    onClick={() => setSwitcherOpen(false)}
                    className={`flex min-h-[40px] items-center justify-center rounded-xl px-2 text-xs font-medium transition ${
                      pathname === ROUTES.home || pathname === ROUTES.card
                        ? "bg-[#2c1e16] text-amber-50"
                        : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                    }`}
                  >
                    หน้าลูกค้า
                  </Link>
                  <Link
                    href={ROUTES.staff}
                    onClick={() => setSwitcherOpen(false)}
                    className={`flex min-h-[40px] items-center justify-center gap-1 rounded-xl px-2 text-xs font-medium transition ${
                      pathname === ROUTES.staff
                        ? "bg-[#2c1e16] text-amber-50"
                        : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                    }`}
                  >
                    <ScanLine className="h-3.5 w-3.5" />
                    Staff
                  </Link>
                  <Link
                    href={ROUTES.admin}
                    onClick={() => setSwitcherOpen(false)}
                    className={`col-span-2 flex min-h-[40px] items-center justify-center gap-1 rounded-xl px-2 text-xs font-medium transition ${
                      pathname === ROUTES.admin
                        ? "bg-[#2c1e16] text-amber-50"
                        : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Owner Admin
                  </Link>
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setSwitcherOpen((prev) => !prev)}
            className="flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#2c1e16]/90 px-3.5 py-2 text-xs font-semibold text-amber-100 shadow-lg ring-1 ring-amber-400/30 backdrop-blur transition hover:bg-[#2c1e16] active:scale-95"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            <span>Demo: {profile?.displayName ?? "Mock"}</span>
          </button>
        </div>
      )}
    </LiffContext.Provider>
  );
}
