const fmt = new Intl.DateTimeFormat("vi-VN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" });

/** "5 tháng 12, 2026" */
export const formatPostDate = (iso: string) => fmt.format(new Date(iso));
