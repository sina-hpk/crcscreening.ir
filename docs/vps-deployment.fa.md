# استقرار VPS مداسکرین

## وضعیت فعلی

در ۲۹ نوامبر ۲۰۲۶ برنامه روی VPS با IP `5.102.37.34` در کنار سایت‌های موجود مستقر شد. فایل‌های عمومی با Nginx ارائه می‌شوند، API با کاربر سیستمی محدود `medscreen` روی `127.0.0.1:4100` اجرا می‌شود و PostgreSQL فقط روی خود سرور در دسترس است.

مسیرهای اصلی:

- نسخه فعال: `/var/www/medscreen/current`
- تنظیم محرمانه: `/etc/medscreen/medscreen.env`
- سرویس: `medscreen-api.service`
- تنظیم Nginx: `/etc/nginx/sites-available/medscreen`
- بکاپ رمزگذاری‌شده: `/var/backups/medscreen` و `/var/www/medscreen-backups`

دستورهای بررسی:

```bash
systemctl status medscreen-api
curl http://127.0.0.1:4100/api/v1/health/ready
nginx -t
journalctl -u medscreen-api -n 100 --no-pager
```

## DNS و HTTPS

در ۲۹ نوامبر ۲۰۲۶ کارگزارهای دامنه به Cloudflare منتقل شدند و رکورد اصلی دامنه به `5.102.37.34` و `www` به دامنه اصلی اشاره می‌کند. گواهی Let’s Encrypt برای هر دو نام نصب شده، HTTP به HTTPS هدایت می‌شود و تمدید خودکار Certbot فعال است. گواهی فعلی تا ۲۷ فوریه ۲۰۲۷ اعتبار دارد و آزمون شبیه‌سازی تمدید با موفقیت انجام شده است.

برای بررسی عمومی:

```bash
curl -I https://crcscreening.ir/
curl https://crcscreening.ir/api/v1/health/ready
certbot renew --dry-run --no-random-sleep-on-renew
```

در Cloudflare حالت TLS باید `Full (strict)` باشد. فقط رکوردهای وب دامنه اصلی و `www` می‌توانند Proxied (ابر نارنجی) باشند؛ رکوردهای ایمیل و سرویس‌های قدیمی مانند `mail`، `MX`، `ftp` و `webmail` باید DNS only بمانند. کوکی نشست در محیط تولید `Secure` است و ورود باید فقط از HTTPS انجام شود.

## بکاپ و بازیابی

هنگام اجرای API، بکاپ داده روزانه و آرشیو کد هفتگی ساخته می‌شود. دو پوشه فعلی روی یک دیسک VPS هستند؛ برای تحمل خرابی کامل سرور باید یکی از نسخه‌ها به فضای مستقل منتقل شود. فایل کلید در `/etc/medscreen/medscreen.env` است و بدون آن بازیابی داده رمزگذاری‌شده ممکن نیست.

فایل اطلاعات ورود مالک اولیه فقط در مسیر محلی `.local/production-owner-credentials.json` نگهداری می‌شود و در Git قرار نمی‌گیرد.
