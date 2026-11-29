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

تا پیش از انتقال DNS، رکوردهای `crcscreening.ir` و `www.crcscreening.ir` به IP هاست قبلی اشاره می‌کنند. هر دو رکورد A باید به `5.102.37.34` تغییر کنند. پس از مشاهده IP جدید در DNS، گواهی با این دستور صادر می‌شود:

```bash
certbot --nginx -d crcscreening.ir -d www.crcscreening.ir
```

پیش از صدور گواهی، سایت با Host header روی خود VPS آزمایش شده است. حساب‌ها فقط پس از فعال‌شدن HTTPS استفاده شوند، چون کوکی نشست در محیط تولید Secure است.

## بکاپ و بازیابی

هنگام اجرای API، بکاپ داده روزانه و آرشیو کد هفتگی ساخته می‌شود. دو پوشه فعلی روی یک دیسک VPS هستند؛ برای تحمل خرابی کامل سرور باید یکی از نسخه‌ها به فضای مستقل منتقل شود. فایل کلید در `/etc/medscreen/medscreen.env` است و بدون آن بازیابی داده رمزگذاری‌شده ممکن نیست.

فایل اطلاعات ورود مالک اولیه فقط در مسیر محلی `.local/production-owner-credentials.json` نگهداری می‌شود و در Git قرار نمی‌گیرد.
