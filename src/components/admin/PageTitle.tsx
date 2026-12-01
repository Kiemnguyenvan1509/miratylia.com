import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import { LinkPending } from "@/components/admin/loading";

export function PageTitle({ title, description, back, actions }: { title: string; description?: ReactNode; back?: { href: string; label: string }; actions?: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      {back && (
        <Link href={back.href} className="flex w-fit items-center gap-1 text-[14px] text-charcoal/60 hover:text-primary">
          <ChevronLeft className="size-4" /> {back.label} <LinkPending className="size-3.5" />
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="font-serif text-[26px] leading-tight sm:text-[30px]">{title}</h1>
          {description && <p className="text-[15px] text-charcoal/60">{description}</p>}
        </div>
        {actions}
      </div>
    </div>
  );
}
