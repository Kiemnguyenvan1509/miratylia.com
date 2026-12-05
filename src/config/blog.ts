/**
 * Cấu hình trang Cẩm nang (bài viết). Chuyên mục cố định — đổi danh sách này thì phải thêm migration
 * sửa ràng buộc `posts_category_check` trong database.
 */
export const BLOG_PATH = "/cam-nang";
export const BLOG_NAME = "Cẩm nang";
export const POSTS_PER_PAGE = 12;

export const postCategories = {
  "nuoc-hoa": {
    name: "Nước hoa",
    description: "Cách chọn mùi hương hợp cá tính, xịt sao cho lâu thơm và bảo quản nước hoa đúng cách.",
  },
  "hoa-tuoi": {
    name: "Hoa tươi",
    description: "Ý nghĩa các loài hoa và bí quyết giữ hoa tươi lâu trong không gian của bạn.",
  },
  "hoa-sap": {
    name: "Hoa sáp",
    description: "Hoa sáp thơm: cách bảo quản, trang trí và so sánh với hoa tươi.",
  },
  "qua-tang": {
    name: "Quà tặng",
    description: "Gợi ý quà tinh tế cho sinh nhật, 8/3, 20/10, kỷ niệm, khai trương…",
  },
} as const;

export type PostCategory = keyof typeof postCategories;
export const POST_CATEGORY_SLUGS = Object.keys(postCategories) as PostCategory[];

export const postHref = (slug: string) => `${BLOG_PATH}/${slug}`;
export const postCategoryHref = (category: PostCategory) => `${BLOG_PATH}/chuyen-muc/${category}`;
