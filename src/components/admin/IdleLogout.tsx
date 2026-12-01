"use client";

/**
 * Tự đăng xuất trang quản trị khi không thao tác IDLE_MINUTES phút.
 * - Thao tác = di chuột, bấm, gõ phím, cuộn, chạm màn hình.
 * - Nhiều tab admin dùng chung mốc "thao tác cuối" (localStorage) → làm việc ở tab này không làm tab kia bị đăng xuất.
 * - Trước khi đăng xuất 1 phút hiện cảnh báo + nút "Tôi vẫn đang làm việc".
 * - Gửi nhịp "đang hoạt động" lên server (~1 lần/phút khi có thao tác): giữ phiên phía server, đồng thời phát hiện
 *   phiên đã bị hủy (vd đổi mật khẩu ở máy khác) → chuyển về trang đăng nhập.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock } from "lucide-react";
import { heartbeatAction, idleLogoutAction } from "@/app/admin/(panel)/account-actions";
import { IDLE_MINUTES, IDLE_WARNING_SECONDS } from "@/lib/admin/idle";

const KEY = "mt_admin_last_activity";
const IDLE_MS = IDLE_MINUTES * 60_000;
const HEARTBEAT_MS = 60_000;
const EXPIRED_URL = "/admin/dang-nhap?ly-do=het-phien";

const readShared = () => {
  try {
    return Number(localStorage.getItem(KEY)) || 0;
  } catch {
    return 0;
  }
};
const writeShared = (t: number) => {
  try {
    localStorage.setItem(KEY, String(t));
  } catch {}
};

export function IdleLogout() {
  const router = useRouter();
  // Gán mốc thời gian thật trong useEffect (không gọi Date.now() lúc render).
  const lastActivity = useRef(0);
  const lastHeartbeat = useRef(0);
  const loggingOut = useRef(false);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

  const markActive = useCallback(() => {
    const now = Date.now();
    if (now - lastActivity.current < 1000) return; // gộp các sự kiện liên tục (di chuột)
    lastActivity.current = now;
    writeShared(now);
  }, []);

  const logout = useCallback(async () => {
    if (loggingOut.current) return;
    loggingOut.current = true;
    try {
      await idleLogoutAction(); // tự chuyển trang (redirect)
    } catch {}
    router.replace(EXPIRED_URL); // phòng khi mất mạng
  }, [router]);

  useEffect(() => {
    lastActivity.current = lastHeartbeat.current = Date.now();
    writeShared(lastActivity.current);
    const events = ["pointerdown", "pointermove", "keydown", "wheel", "scroll", "touchstart"] as const;
    events.forEach((e) => window.addEventListener(e, markActive, { passive: true, capture: true }));

    const tick = window.setInterval(async () => {
      const last = Math.max(lastActivity.current, readShared());
      const idleFor = Date.now() - last;
      const left = Math.ceil((IDLE_MS - idleFor) / 1000);

      if (left <= 0) return logout();
      setSecondsLeft(left <= IDLE_WARNING_SECONDS ? left : null);

      // Có thao tác kể từ nhịp trước → báo server (và kiểm tra phiên còn hiệu lực không).
      if (last > lastHeartbeat.current && Date.now() - lastHeartbeat.current >= HEARTBEAT_MS) {
        lastHeartbeat.current = Date.now();
        try {
          const res = await heartbeatAction();
          if (!res.ok && !loggingOut.current) {
            loggingOut.current = true;
            router.replace(EXPIRED_URL);
          }
        } catch {
          /* mất mạng tạm thời — thử lại ở nhịp sau */
        }
      }
    }, 1000);

    return () => {
      events.forEach((e) => window.removeEventListener(e, markActive, { capture: true }));
      window.clearInterval(tick);
    };
  }, [markActive, logout, router]);

  if (secondsLeft === null) return null;
  return (
    <div role="alertdialog" aria-live="assertive" aria-labelledby="idle-title" className="fixed inset-x-3 bottom-3 z-[150] mx-auto max-w-md rounded-2xl bg-charcoal p-4 text-white shadow-lift sm:bottom-6">
      <div className="flex items-start gap-3">
        <Clock className="mt-0.5 size-5 shrink-0 text-[#f3dcc6]" aria-hidden />
        <div className="flex flex-1 flex-col gap-3">
          <p id="idle-title" className="text-[15px]">
            Bạn không thao tác một lúc rồi. Tự đăng xuất sau <b className="tabular-nums">{secondsLeft}</b> giây để bảo vệ tài khoản.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              autoFocus
              onClick={() => {
                lastActivity.current = Date.now();
                writeShared(lastActivity.current);
                setSecondsLeft(null);
              }}
              className="admin-btn bg-white text-charcoal hover:bg-white/90"
            >
              Tôi vẫn đang làm việc
            </button>
            <button type="button" onClick={logout} className="admin-btn border border-white/30 text-white hover:bg-white/10">
              Đăng xuất ngay
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
