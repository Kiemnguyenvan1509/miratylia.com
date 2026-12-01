import Link from "next/link";
import { ChevronRight } from "lucide-react";

export type Crumb = { label: string; href?: string };

/** Đường dẫn điều hướng (breadcrumb). Mục cuối là trang hiện tại. */
export function Breadcrumb({ items, className = "" }: { items: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Đường dẫn" className={className}>
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-body-sm text-on-surface-variant">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`} className="flex items-center gap-1.5">
              {item.href && !last ? (
                <Link href={item.href} className="-my-3 inline-flex min-h-11 items-center transition-colors hover:text-primary">
                  {item.label}
                </Link>
              ) : (
                <span aria-current={last ? "page" : undefined} className={last ? "text-on-surface" : ""}>
                  {item.label}
                </span>
              )}
              {!last && <ChevronRight className="size-3.5 text-outline" aria-hidden />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
