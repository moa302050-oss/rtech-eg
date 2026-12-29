# النسخ الاحتياطي, R-TECH

النسخة المجانية من Supabase مالهاش نسخ احتياطي تلقائي، فالنسخة عندنا بتيجي من
GitHub Actions: كل يوم الساعة ٣:٣٠ الفجر بيعمل `pg_dump` لقاعدة `rtech-eg`،
بيضغطه، وبيبعته على **ريبو خاص منفصل**: `moa302050-oss/rtech-backups`
(آخر ١٤ يوم). الريبو ده Private.

**مهم:** الـ dump ما بيتحفظش أبداً في ريبو `rtech-eg`، لأن الريبو ده Public
والـ dump فيه أسماء عملاء وأرقام تليفونات. مفيش نسخة في الريبو العام ولا في
تاريخه، وممنوع ترجع تحطها هناك. `backups/` في `.gitignore` للأمان ده.

النسخة بتشمل schema `public` بس (الجداول والـ views والـ functions). والـ workflow
بيتأكد إن الملف فيه `CREATE TABLE` قبل ما يحفظه, لو `pg_dump` فشل، الـ run بيفشل
ومافيش ملف بيتحفظ، فمش ممكن تفتكر إن عندك نسخة وهي فاضية.

## الإعداد مرة واحدة

1. في Supabase: SQL Editor، شغّل السطر اللي تحت. بيعمل مستخدم قاعدة بيانات
   **قراءة فقط** اسمه `backup_reader`, مش بيقدر يكتب ولا يمسح حاجة.

   ```sql
   create role backup_reader with login password '<كلمة سر عشوائية طويلة>';
   grant connect on database postgres to backup_reader;
   grant usage on schema public to backup_reader;
   grant select on all tables in schema public to backup_reader;
   alter default privileges in schema public grant select on tables to backup_reader;
   grant select on all sequences in schema public to backup_reader;
   alter default privileges in schema public grant select on sequences to backup_reader;

   -- الجداول اللي عليها RLS مش هتتقرأ من غير policy، فالـ dump بيقف عند أول جدول.
   -- السطر ده بيعمل policy قراءة بس (select) للمستخدم ده على كل جداول public.
   do $$
   declare r record;
   begin
     for r in select tablename from pg_tables where schemaname='public' loop
       begin
         execute format('drop policy if exists backup_read on public.%I', r.tablename);
         execute format('create policy backup_read on public.%I for select to backup_reader using (true)', r.tablename);
       exception when others then null;
       end;
     end loop;
   end $$;
   ```

2. هات connection string من Supabase: Settings → Database → Connection string →
   **Session mode** (البورت ٥٤٣٢)، وبدّل اسم المستخدم بـ `backup_reader` وكلمة
   السر باللي حطيتها فوق.

3. اعمل ريبو **خاص** اسمه `rtech-backups` تحت نفس الحساب.

4. اعمل SSH key جديد (من غير passphrase)، وحط النص العام بتاعه Deploy key في
   `rtech-backups` → Settings → Deploy keys، وفعّل **Allow write access**.

5. في ريبو `rtech-eg`: Settings → Secrets and variables → Actions، وضيف سرّين:
   - `SUPABASE_DB_URL` = الـ connection string الكامل من خطوة ٢.
   - `BACKUP_DEPLOY_KEY` = النص الخاص (private key) بتاع الـ deploy key من خطوة ٤.

6. شغّل الـ workflow مرة باليد من تبويب Actions (db-backup → Run workflow) عشان
   تتأكد إن أول نسخة اتحفظت في `rtech-backups`.

## الاسترجاع

```bash
# نزّل الريبو الخاص بالنسخ (لازم يكون عندك صلاحية عليه)
git clone git@github.com:moa302050-oss/rtech-backups.git
cd rtech-backups

# استرجع على قاعدة جديدة (مش على rtech-eg مباشرة قبل ما تجرب)
gunzip -c rtech-YYYY-MM-DD.sql.gz | psql "<connection string للقاعدة الجديدة>"
```

الترتيب اللي بيشتغل مع بعضه: الدالة `pgcrypto`، ثم الأنواع (enums)، ثم الجداول،
ثم الـ policies. ملف `backend/supabase/migrations/` فيه نفس الترتيب لو احتجت
تبني القاعدة من الصفر بدل ما تسترجع dump.

## تجربة الاسترجاع

مرة كل شهر: استرجع آخر نسخة على مشروع تجريبي (مش على `rtech-eg`)، واتأكد إن
الجداول والصلاحيات رجعت، وبعدها امسح المشروع التجريبي. نسخة ما اتجربتش
استرجاعها مش نسخة.

## تجربة الاسترجاع, 30 ديسمبر 2026

اتعملت فعلياً على قاعدة منفصلة على نفس العنقود (`rtech_restore_check`, واتمسحت بعدها), بنفس أوامر الـ workflow وبنفس نسخة `pg_dump` (17 على سيرفر 17.12):

| | إنتاج | بعد الاسترجاع |
| --- | --- | --- |
| جداول / views / policies | 13 / 3 / 44 | 13 / 3 / 44 |
| functions / triggers / indexes | 25 / 35 / 36 | 25 / 35 / 36 |
| صفوف (11 جدول) | — | مطابقة صف بصف |
| RLS مفعّل | 13 جدول | 13 جدول |

**ثلاث حاجات اتضحوا من التجربة, وبتتغير بيهم الخطوات تحت:**

1. **الاسترجاع على Postgres فاضي محتاج هيكل Supabase الأول.** الملف فيه 44 استخدام لـ `auth.uid()` ومفتاح أجنبي على `auth.users`; من غير `schema auth` + `auth.uid()/jwt()/role()` + `auth.users` بيفشلوا 16 policy و2 view. الهدف الصح مشروع Supabase جديد (فيه الهيكل ده جاهز). على Postgres عادي, اعمل الـ stub ده الأول:

   ```sql
   create schema if not exists auth;
   create table if not exists auth.users (id uuid primary key);
   create or replace function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
   create or replace function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb, '{}'::jsonb) $$;
   create or replace function auth.role() returns text language sql stable as $$ select nullif(current_setting('request.jwt.claim.role', true), '') $$;
   ```

2. **~64 خطأ "does not exist" في أول الاسترجاع طبيعي**, مش فشل: ده `--clean --if-exists` بيحاول يمسح حاجات مش موجودة على قاعدة فاضية. علامة الفشل الحقيقية هي خطأ في `CREATE` أو `INSERT`, أو نقص في أعداد الجداول/الصفوف اللي فوق.

3. **النسخة بتغطي `public` بس, مش `auth`.** يعني البيانات والصلاحيات والـ RLS بترجع, والحسابات نفسها لأ — أي `profiles` هتلاقي `auth.users` فاضية. ده قرار مفتوح (مكتوب في `docs/SECURITY-CHECKLIST.md`, أ13): إضافة `pg_dump` لـ `auth.users`, ولا خطة إعادة إنشاء حسابات موثّقة.

**أمر الاسترجاع النهائي:**

```bash
# 1. مشروع Supabase جديد (أو الـ stub فوق على Postgres عادي)
# 2. الاسترجاع
gunzip -c rtech-YYYY-MM-DD.sql.gz > /tmp/restore.sql
psql "$TARGET_URL" -c "set session_replication_role = replica" -f /tmp/restore.sql
# 3. التحقق
psql "$TARGET_URL" -c "select count(*) from information_schema.tables where table_schema='public'"
psql "$TARGET_URL" -c "select count(*) from pg_policies where schemaname='public'"
psql "$TARGET_URL" -c "select count(*) from public.public_properties"
```
