# Next Shop

اسکلت اولیه Next.js برای توسعه آینده فروشگاه و بلاگ، بدون قابلیت تجاری.

## اجرا

پیش‌نیاز: Node.js 20.9 یا جدیدتر و npm.

```bash
npm install
npm run dev
```

نشانی پیش‌فرض: http://localhost:3000. بررسی TypeScript و ساخت و اجرای نسخه production:

```bash
npm run typecheck
npm run build
npm start
```

## ساختار

```text
src/
  app/                 مسیرها و تنظیمات سراسری App Router
  views/               صفحات در مفهوم FSD
  widgets/             بخش‌های ترکیبی مستقل
  features/            تعاملات و قابلیت‌ها
  entities/            موجودیت‌های دامنه
  shared/
    styles/tokens.css  توکن‌های Tailwind
    ui/                atoms, molecules, organisms, templates
```

Next.js از `src/pages` برای Pages Router استفاده می‌کند؛ برای جلوگیری از مسیرهای ناخواسته، لایه pages در FSD با نام `src/views` نگهداری می‌شود. فایل‌های route در `src/app` قرار می‌گیرند و در آینده می‌توانند از views استفاده کنند. وابستگی‌ها از بالا به پایین هستند: app → views → widgets → features → entities → shared. لایه پایین‌تر به لایه بالاتر وابسته نمی‌شود و هر slice در صورت نیاز API عمومی خودش را خواهد داشت.

Atomic Design اجزای عمومی رابط کاربری را در `shared/ui` دسته‌بندی می‌کند؛ منطق دامنه و قابلیت‌ها در لایه مناسب FSD می‌ماند. صفحات در Atomic Design نمونه‌های کامل صفحه‌اند و در این پروژه با views و routeهای App Router مرتبط می‌شوند، بدون router جداگانه.

## توکن‌ها

توکن‌های مکمل Tailwind v4 در `src/shared/styles/tokens.css` با `@theme` تعریف و از CSS سراسری وارد می‌شوند. نمونه کلاس‌ها: `bg-brand-500`، `text-content-muted`، `bg-surface-muted`، `text-success`، `p-space-md`، `rounded-card`، `text-body`، `text-heading` و `shadow-card`. مقیاس پیش‌فرض Tailwind حفظ شده است.
## نمونه صفحه و جریان داده

- `src/app` فایل‌های route و layout را نگه می‌دارد. `src/views/home` صفحه را ترکیب می‌کند؛ `src/widgets/header` و `src/widgets/footer` بخش‌های مستقل صفحه‌اند و `src/features/auth-modal` تعامل ورود نمایشی را نگه می‌دارد. لایه‌های پایین‌تر به لایه بالاتر وابسته نیستند.
- Atomic Design برای اجزای عمومی در `shared/ui` است؛ این نمونه نیازی به استخراج یک کامپوننت عمومی جدید نداشت. اجزای وابسته به دامنه یا تعامل در widgets و features می‌مانند.
- بعد از نمایش وضعیت بارگذاری، در مرورگر `Home` ابتدا `startMocks()` را منتظر می‌ماند؛ سپس `getContent()` با `fetch` درخواست `GET /api/mock/content` را می‌فرستد. handler در `src/shared/mocks/handlers.ts` پاسخ را از `src/shared/mocks/data.ts` برمی‌گرداند. این endpoint محتوای هدر، فوتر و صفحه اصلی را یکجا برمی‌گرداند. نوع پاسخ و تابع درخواست در `src/shared/api/content.ts` هستند.
- MSW در مرورگر هم در development و هم production فعال است و فایل `public/mockServiceWorker.js` با دستور رسمی `npx msw init public --save` تولید شده است. روی localhost یا HTTPS قابل استفاده است. داده‌ها بعد از شروع worker بارگذاری می‌شوند؛ خطا پیام و تلاش مجدد دارد. بک‌اند خارجی در این نمونه استفاده نمی‌شود.
- برای تغییر متن‌ها و آیتم‌ها `src/shared/mocks/data.ts` را ویرایش کنید. برای اتصال بک‌اند واقعی، آدرس و قرارداد درخواست در `shared/api` را تغییر دهید و راه‌اندازی MSW و handlerهای مربوط را حذف یا غیرفعال کنید.
- لینک‌ها به بخش‌های همین صفحه می‌روند. مودال و فرم ورود صرفاً نمایشی‌اند و اطلاعاتی ارسال نمی‌کنند.
