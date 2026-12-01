import { contact } from "@/config/site";

/**
 * Ngữ cảnh khi khách bấm nút Zalo:
 * - general: header, nút nổi, footer — mở Zalo, không kèm lời nhắn
 * - category: nút tư vấn ở từng danh mục trên trang chủ
 * - product: thẻ sản phẩm / trang chi tiết — kèm tên sản phẩm (+ phiên bản)
 * - search: tìm kiếm không có kết quả — kèm từ khóa
 */
export type ZaloContext =
  | { type: "general" }
  | { type: "category"; categoryName: string }
  | { type: "collection"; collectionName: string }
  | { type: "product"; productName: string; variantName?: string }
  | { type: "search"; query: string };

export function zaloMessage(ctx: ZaloContext): string | null {
  switch (ctx.type) {
    case "general":
      return null;
    case "category":
      return `Xin chào, tôi muốn được tư vấn về ${ctx.categoryName.toLowerCase()}.`;
    case "collection":
      return `Xin chào, tôi muốn được tư vấn bộ sưu tập "${ctx.collectionName}".`;
    case "product": {
      const product = ctx.variantName ? `${ctx.productName} – ${ctx.variantName}` : ctx.productName;
      return contact.zaloMessageTemplate.replace("{product}", product);
    }
    case "search":
      return `Xin chào, tôi đang tìm sản phẩm "${ctx.query}". Nhờ cửa hàng tư vấn giúp.`;
  }
}

/**
 * Link mở Zalo OA.
 * Lưu ý: link zalo.me không hỗ trợ điền sẵn tin nhắn, nên lời nhắn được sao chép
 * vào clipboard khi bấm (xem ZaloButton) để khách dán vào ô chat.
 */
export function zaloUrl(): string {
  return contact.zaloOaUrl;
}
