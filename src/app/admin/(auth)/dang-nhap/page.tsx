import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Logo } from "@/components/ui/Logo";
import { getAdmin } from "@/lib/admin/session";
import { LoginForm } from "./LoginForm";
import { LoginReason } from "./LoginReason";

export const metadata: Metadata = { title: "Đăng nhập" };

/** Đã đăng nhập rồi thì vào thẳng trang quản trị. */
async function RedirectIfLoggedIn() {
  if (await getAdmin()) redirect("/admin");
  return null;
}

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <Suspense>
        <RedirectIfLoggedIn />
      </Suspense>
      <div className="flex w-full max-w-sm flex-col gap-6 rounded-2xl bg-white p-7 shadow-soft">
        <div className="flex flex-col items-center gap-2 text-center">
          <Logo variant="stacked" className="h-20" />
          <h1 className="font-serif text-[24px]">Quản trị website</h1>
          <p className="text-body-sm text-on-surface-variant">Đăng nhập để quản lý sản phẩm và nội dung.</p>
        </div>
        <Suspense>
          <LoginReason />
        </Suspense>
        <LoginForm />
      </div>
    </main>
  );
}
