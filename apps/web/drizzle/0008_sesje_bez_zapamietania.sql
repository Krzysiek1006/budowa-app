-- Custom SQL migration file, put your code below! --
-- Sesje sprzed „Zapamiętaj mnie” miały 30 dni bez zgody. Skracamy je do 12 godzin od wdrożenia, tak jak nowe sesje bez zaznaczenia.
UPDATE `sessions` SET `expires_at` = (CAST(strftime('%s', 'now') AS INTEGER) + 43200) * 1000 WHERE `expires_at` > (CAST(strftime('%s', 'now') AS INTEGER) + 43200) * 1000;--> statement-breakpoint
-- Demo założone przed wdrożeniem ma stare numery w danych przykładowych. Data założenia z 1970 roku sprawia, że najbliższe wejście do demo założy je od nowa.
UPDATE `companies` SET `created_at` = 0 WHERE `id` IN (SELECT `company_id` FROM `users` WHERE `email` = 'demo@ekipo.local');
