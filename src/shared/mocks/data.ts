import type { Content } from "@/shared/api";
export const content: Content = {
  header: {
    brand: "نکست شاپ",
    links: [
      { label: "خانه", href: "/" },
      { label: "محصولات", href: "/products" },
      { label: "مقالات", href: "/articles" },
      { label: "درباره ما", href: "/about" },
      { label: "تماس با ما", href: "/contact" },
      { label: "سوالات متداول", href: "/faq" },
    ],
    login: "ورود / ثبت‌نام",
  },
  footer: {
    brand: "نکست شاپ",
    description: "فضایی ساده برای تجربه‌ای بهتر از خرید آنلاین.",
    links: [
      { label: "خانه", href: "/" },
      { label: "محصولات", href: "/products" },
      { label: "مقالات", href: "/articles" },
      { label: "درباره ما", href: "/about" },
      { label: "تماس با ما", href: "/contact" },
      { label: "سوالات متداول", href: "/faq" },
    ],
    copyright: "تمامی حقوق این نمونه محفوظ است.",
  },
  home: {
    title: "سادگی، شروع یک انتخاب خوب",
    description:
      "به نکست شاپ خوش آمدید. این صفحه نمونه‌ای از ساختار فروشگاه آینده است.",
    items: [
      {
        title: "انتخاب روزمره",
        description: "نمونه‌ای ساده برای همراهی در هر روز.",
      },
      {
        title: "جزئیات کاربردی",
        description: "طراحی شده برای لحظه‌های کوچک زندگی.",
      },
      {
        title: "یک شروع تازه",
        description: "ایده‌ای تازه برای انتخاب‌های آینده.",
      },
    ],
  },
};
