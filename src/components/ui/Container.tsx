import type { ComponentPropsWithoutRef, ElementType } from "react";

type ContainerProps<T extends ElementType> = {
  as?: T;
} & ComponentPropsWithoutRef<T>;

/** Khung nội dung chuẩn: tối đa 1360px, lề 20px (mobile) / 48px (desktop). */
export function Container<T extends ElementType = "div">({
  as,
  className = "",
  ...props
}: ContainerProps<T>) {
  const Tag = as ?? "div";
  return <Tag className={`mx-auto w-full max-w-site px-margin-mobile lg:px-12 ${className}`} {...props} />;
}
