# คู่มือตั้งค่า Digital Member Card

## บริการที่ต้องใช้

1. **Supabase** — ฐานข้อมูลสมาชิกและประวัติแต้ม ต้องสร้างตารางและ RPC ตามไฟล์ `supabase/schema.sql` ก่อน
2. **บริการโฮสต์ Next.js** — แนะนำ Vercel เพราะเชื่อม GitHub และ deploy Next.js ได้สะดวก ตั้งค่า environment variables ที่ Project Settings → Environment Variables
3. **LINE Developers / LINE Official Account** — จำเป็นเมื่อจะใช้ LINE จริง (LIFF) ถ้ายังไม่พร้อม สามารถเริ่มด้วยโหมด Mock เพื่อทดสอบหน้าจอและ flow ได้

แอปนี้ยังไม่ได้เชื่อมบริการชำระเงินหรือส่งข้อความ LINE Messaging API; LINE ที่ใช้ในโค้ดปัจจุบันคือ LIFF สำหรับอ่านโปรไฟล์ผู้ใช้

## 1) สร้างฐานข้อมูล Supabase

1. สร้าง Supabase project ในบัญชีของคุณ แล้วเปิด **SQL Editor → New query**
2. คัดลอกเนื้อหาทั้งหมดจาก [`supabase/schema.sql`](../supabase/schema.sql) วางแล้วกด Run
3. ไปที่ **Project Settings → API** (หรือหน้า API Keys ตามหน้าตา dashboard) และคัดลอก Project URL กับ `service_role` / secret key สำหรับฝั่งเซิร์ฟเวอร์เท่านั้น
4. ห้ามนำ service-role key ไปไว้ในโค้ดฝั่ง browser, ในแชต, หรือใน GitHub

สคริปต์นี้สร้าง `members`, `point_logs`, index, trigger อัปเดตเวลา และ RPC `add_member_points` ที่โค้ดใช้เพิ่มแต้มแบบบันทึกประวัติพร้อมกัน ตารางเปิด RLS และอนุญาตเฉพาะ service role ตามรูปแบบการเข้าถึงของแอปนี้

## 2) ตั้งค่าตัวแปรแวดล้อม

### ทดสอบบนเครื่อง

คัดลอก `.env.example` เป็น `.env.local` ในโฟลเดอร์โปรเจกต์ แล้วใส่ค่า:

| ตัวแปร | ค่า/ความหมาย | ความลับ |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL จาก Supabase | ไม่ใช่ secret แต่ถูกฝังใน client bundle |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role/secret key จาก Supabase | **ลับมาก** ใช้ฝั่ง server เท่านั้น |
| `NEXT_PUBLIC_LIFF_ID` | LIFF ID จาก LINE Developers | เป็น public config |
| `NEXT_PUBLIC_MOCK_LIFF` | `true` เพื่อทดสอบโดยไม่ใช้ LINE; `false` เพื่อใช้ LIFF จริง | ไม่ใช่ secret |
| `NEXT_PUBLIC_SHOP_NAME` | ชื่อร้านที่แสดง เช่น `Bean & Brew Cafe` | ไม่ใช่ secret |
| `STAFF_PIN` | PIN พนักงาน **ตัวเลข 6 หลัก** ที่คุณกำหนดเอง | **ลับ** |

ตั้งค่า Supabase URL และ key จริงก่อนเรียกใช้งานฐานข้อมูล แม้จะเปิด Mock LIFF อยู่ก็ตาม เพราะการสมัคร/ค้นหาสมาชิกและระบบแต้มยังทำงานผ่าน Supabase

จากนั้นรัน:

```bash
npm install
npm run dev
```

เปิด `http://localhost:3000` โหมด Mock มีตัวเลือกสลับผู้ใช้ตัวอย่างและเข้าหน้าพนักงาน/เจ้าของร้านสำหรับทดสอบ

## 3) Deploy ให้มี HTTPS

1. ใน Vercel เลือก **Add New → Project** แล้ว import `aodxx/Digital-Member-Card`
2. เพิ่ม environment variables ทั้ง 6 ตัวด้านบนใน Vercel Project Settings → Environment Variables (ตั้งให้ Production และ Preview ตามที่ต้องการ)
3. ตั้ง `NEXT_PUBLIC_MOCK_LIFF=true` ก่อนเพื่อทดสอบ แล้วกด Deploy
4. เปิด URL HTTPS ที่ได้ และตรวจว่าหน้าหลักโหลดได้; ทดลองสมัครสมาชิก/ค้นหาสมาชิก/เพิ่มแต้มในข้อมูลทดสอบ
5. เมื่อเปลี่ยน environment variables ให้ redeploy เพื่อให้ Next.js build ใหม่

## 4) เปิดใช้งาน LINE LIFF จริง

1. สร้าง/เลือก Provider และ LINE Login channel ใน LINE Developers; บัญชีและ channel ต้องอยู่ในสถานะพร้อมใช้งาน
2. เพิ่ม LIFF app โดยเลือก scope อย่างน้อย `profile` และ `openid` ตามข้อกำหนดของ LIFF/ช่องทางที่สร้าง
3. กำหนด LIFF Endpoint URL เป็น URL HTTPS ของเว็บที่ deploy แล้ว (เช่น `https://<โดเมนของคุณ>/`) และเลือก LIFF size ตามต้องการ
4. คัดลอก LIFF ID ซึ่งอยู่ในรูป `...-...` ไปตั้งเป็น `NEXT_PUBLIC_LIFF_ID`
5. ตั้ง `NEXT_PUBLIC_MOCK_LIFF=false` ใน Vercel แล้ว redeploy
6. เปิดแอปผ่าน LIFF URL/LINE เพื่อทดสอบการ login และโปรไฟล์จริง

ถ้าต้องการเปิดจาก LINE Official Account ให้เชื่อม LINE Login channel/LIFF กับ OA ตามการตั้งค่าของ LINE Developers/Official Account Manager ของคุณ

## 5) เส้นทางของแอป

- `/` และ `/card` — ประสบการณ์สมาชิก
- `/staff` — พนักงานเข้าสู่ระบบด้วย `STAFF_PIN` เพื่อค้นหาสมาชิกและเพิ่มแต้ม
- `/admin` — ภาพรวมร้าน; ใช้การยืนยันพนักงานชุดเดียวกัน

## ข้อควรระวังด้านความปลอดภัย

- อย่า commit `.env.local` หรือเปิดเผย `SUPABASE_SERVICE_ROLE_KEY` และ `STAFF_PIN`; ถ้าเคยหลุด ให้ rotate key/PIN ทันที
- ตั้ง PIN ใหม่ที่ไม่ซ้ำกับตัวอย่างและจำกัดผู้รู้เฉพาะพนักงานที่เกี่ยวข้อง
- โค้ดนี้ใช้ shared PIN 6 หลัก และยังไม่มีระบบบัญชีพนักงานรายบุคคลหรือ rate limit ในการลอง PIN จึงควรเพิ่มมาตรการจำกัดความพยายาม/ป้องกัน abuse ก่อนใช้งานกับร้านจริงที่เปิดสู่สาธารณะ
- ทดสอบด้วยข้อมูลจำลองก่อนนำข้อมูลลูกค้าจริงเข้าใช้งาน และพิจารณานโยบายความเป็นส่วนตัว/การขอความยินยอมให้เหมาะกับธุรกิจของคุณ
