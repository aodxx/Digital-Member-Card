"use client";

import { useRef, useState } from "react";
import { Scanner } from "@yudiel/react-qr-scanner";
import { Camera, CameraOff, PauseCircle, PlayCircle } from "lucide-react";

interface QrScannerBoxProps {
  onScanCode: (code: string) => void;
  disabled?: boolean;
}

export function QrScannerBox({ onScanCode, disabled = false }: QrScannerBoxProps) {
  const [cameraActive, setCameraActive] = useState<boolean>(true);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const lastScannedRef = useRef<{ code: string; time: number }>({
    code: "",
    time: 0,
  });

  function handleDetected(codes: Array<{ rawValue?: string }>) {
    if (disabled || !cameraActive || codes.length === 0) return;
    const raw = codes[0]?.rawValue?.trim();
    if (!raw) return;

    const now = Date.now();
    if (
      lastScannedRef.current.code === raw &&
      now - lastScannedRef.current.time < 2500
    ) {
      return;
    }

    lastScannedRef.current = { code: raw, time: now };
    onScanCode(raw);
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-stone-100 px-4 py-3">
        <div className="flex items-center gap-2">
          <Camera className="h-4 w-4 text-amber-700" />
          <span className="text-sm font-semibold text-[#2c1e16]">
            สแกน QR Code สมาชิก
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            setCameraError(null);
            setCameraActive((prev) => !prev);
          }}
          className="flex min-h-[36px] items-center gap-1.5 rounded-xl bg-stone-100 px-3 py-1.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-200"
        >
          {cameraActive ? (
            <>
              <PauseCircle className="h-4 w-4" />
              <span>พักกล้อง</span>
            </>
          ) : (
            <>
              <PlayCircle className="h-4 w-4" />
              <span>เปิดกล้อง</span>
            </>
          )}
        </button>
      </div>

      <div className="relative aspect-square max-h-72 w-full bg-stone-950">
        {cameraActive && !cameraError ? (
          <Scanner
            onScan={handleDetected}
            onError={(err) => {
              const message =
                err instanceof Error ? err.message : "ไม่สามารถเปิดกล้องได้";
              if (
                message.toLowerCase().includes("permission") ||
                message.toLowerCase().includes("notallowed")
              ) {
                setCameraError(
                  "ไม่ได้รับอนุญาตให้ใช้กล้อง กรุณาอนุญาตสิทธิ์กล้องหรือใช้ช่องค้นหาด้านล่างแทน"
                );
              } else {
                setCameraError(
                  "ไม่พบกล้องหรือกล้องไม่พร้อมใช้งาน สามารถค้นหาด้วยเบอร์โทรหรือรหัสสมาชิกด้านล่างได้"
                );
              }
            }}
            paused={!cameraActive || disabled}
            components={{
              finder: true,
            }}
            styles={{
              container: { width: "100%", height: "100%" },
              video: { width: "100%", height: "100%", objectFit: "cover" },
            }}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center text-stone-300">
            <CameraOff className="mb-2 h-10 w-10 text-stone-500" />
            <p className="text-sm font-medium text-stone-200">
              {cameraError ? "ไม่สามารถใช้งานกล้องได้" : "กล้องถูกพักชั่วคราว"}
            </p>
            {cameraError && (
              <p className="mt-1 text-xs leading-relaxed text-stone-400">
                {cameraError}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
