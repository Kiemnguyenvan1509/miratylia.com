import type { ReactNode } from "react";
import { Container } from "./Container";
import { Breadcrumb } from "./Breadcrumb";

type PageHeaderProps = {
  title: string;
  eyebrow: string;
  intro?: string;
  /** Nhãn của trang hiện tại trên breadcrumb (mặc định = title) */
  crumb?: string;
  children?: ReactNode;
};

/** Đầu trang dùng chung cho các trang nội dung (Bộ sưu tập, Liên hệ, Tìm kiếm) — tông đồng/hồng thương hiệu. */
export function PageHeader({ title, eyebrow, intro, crumb, children }: PageHeaderProps) {
  return (
    <section className="relative bg-gradient-to-b from-blush/70 via-canvas to-canvas pt-header">
      <Container className="flex flex-col gap-4 py-10 lg:py-14">
        <Breadcrumb items={[{ label: "Trang chủ", href: "/" }, { label: crumb ?? title }]} />
        <div className="flex items-center gap-2.5 pt-2 text-primary">
          <span className="h-px w-6 bg-current" aria-hidden />
          <span className="text-label-uppercase uppercase">{eyebrow}</span>
        </div>
        <h1 className="max-w-3xl text-display-hero-mobile text-balance text-on-surface lg:text-[48px] lg:leading-[58px]">
          {title}
        </h1>
        <div aria-hidden className="h-[3.5px] w-20 rounded-full bg-bronze-light" />
        {intro && <p className="max-w-2xl text-body-lg text-on-surface-variant">{intro}</p>}
        {children}
      </Container>
    </section>
  );
}
