---
trigger: always_on
---

# PROJECT ARCHITECTURE & DEVELOPMENT RULES

## 1. TECH STACK

- **Framework:** Next.js เวอร์ชันล่าสุด ใช้ App Router
- **Server Operations:** Next.js Server Actions
- **Client State:** TanStack Query สำหรับ Cache, Refetch และ Optimistic Update
- **ORM / Database:** Prisma ORM + MySQL
- **Auth:** Better Auth รองรับ Email/Password
- **Storage:** UploadThing
- **UI:** Tailwind CSS + shadcn/ui พร้อม Dark Mode
- **Excel:** `xlsx` รองรับ `.xls` และ `.xlsx`

## 2. AUTHENTICATION & AUTHORIZATION

- รองรับ Roles อย่างน้อย `ADMIN` และ `MEMBER`
- ตรวจสอบ Session และ Role ใน Middleware, Server Components และ Server Actions
- ทุก `/admin/*` ต้องป้องกันระดับ Server
- ผู้ที่ไม่ใช่ `ADMIN` ต้องถูก Redirect ไปหน้า Login
- ห้ามนำ Prisma Client, Secret หรือ Server-only Logic ไปใช้ใน Client Components

## 3. ROUTING & LAYOUT

### Public Routes

- ใช้ `app/(public)/layout.tsx หรือ app/layout.tsx` สำหรับ Public Layout
- Header ต้อง Responsive และมีลิงก์ เงินฝาก, สินเชื่อ, หุ้น, ข่าวสาร และ Admin Login
- Footer ต้องมีข้อมูลติดต่อ เลขทะเบียนสหกรณ์ และลิงก์ PDPA
- Landing Page ต้องมี Hero, Trust Indicators, อัตราดอกเบี้ย และเครื่องมือคำนวณเบื้องต้น
- Login รองรับ Credentials และ LINE OAuth

### Admin Routes

- ใช้ `app/admin/layout.tsx`
- ต้องมี Sidebar แบบพับได้, Mobile Drawer, Breadcrumbs, Profile Menu และ Sign-out
- Admin UI ออกแบบสำหรับ Desktop/Laptop เป็นหลัก

## 4. UX/UI GUIDELINES

### Admin UI

- รองรับหน้าจออย่างน้อย 1366×768 ถึง Full HD
- ใช้ Dashboard Grid เช่น `grid-cols-2` และ `lg:grid-cols-4`
- Data Table ต้องมี Sticky Header และ `overflow-x-auto`
- จำนวนเงินต้อง `text-right`, คั่นหลักพัน และแสดงทศนิยม 2 ตำแหน่ง
- Filter Bar ต้องอยู่เหนือรายการข้อมูล
- ปุ่มลบ ปฏิเสธ หรือคำสั่งที่มีผลกระทบ ต้องมี Confirmation Modal
- ทุกหน้าที่โหลดข้อมูลต้องมี Loading, Skeleton และ Empty State

### Public UI

- ออกแบบ Mobile-first และรองรับ LINE In-App Browser
- ใช้ `min-h-dvh` หรือ `100dvh` แทน `100vh`
- รองรับ Safe Area เช่น `pb-[env(safe-area-inset-bottom)]`
- ป้องกัน Horizontal Overflow ด้วย Fluid Layout และ `overflow-x-hidden`
- ปุ่ม ลิงก์ และ Form Control ต้องมีพื้นที่กดไม่น้อยกว่า 44×44px
- Text และ Input บนมือถือไม่น้อยกว่า 16px (`text-base`)
- Form ต้องมี Label, Placeholder, Helper Text, Validation และ Feedback
- ใช้สีที่น่าเชื่อถือ อ่านง่าย และมี Contrast ตามหลัก WCAG

## 5. DATABASE RULES

- Prisma Schema ต้องอยู่ที่ `prisma/schema.prisma`
- ใช้ `provider = "mysql"`
- รองรับ Better Auth Models เช่น `User`, `Account`, `Session`, `Verification`
- Prisma Model ใช้ `PascalCase`, Field ใช้ `camelCase`
- ใช้ `@map` และ `@@map` เมื่อต้อง Map ชื่อฐานข้อมูล
- ทุก Model ต้องมี `@id`, `createdAt` และ `updatedAt`

## 6. FILE & IMAGE STORAGE

- ใช้ UploadThing ตามโครงสร้าง Next.js App Router
- สร้าง `app/api/uploadthing/core.ts` และ `app/api/uploadthing/route.ts`
- Upload UI ต้องมี Validation, Progress, Loading, Success Callback และ Error Handling
- แสดง Error ผ่าน Toast หรือ Alert ที่เหมาะสม

## 7. ENVIRONMENT & DOMAIN CONFIGURATION

- ห้าม Hardcode Secret, API Key, Database URL, Domain, Host, Base URL, Callback URL หรือ Production URL ใน Source Code
- Server URL ใช้ `APP_URL`
- URL ที่ Client ต้องใช้เท่านั้นให้ใช้ `NEXT_PUBLIC_APP_URL`
- ห้ามใช้ `process.env` กระจัดกระจาย ให้เรียกผ่าน `lib/env.ts`
- ห้ามกำหนด Production Domain เป็น Default หรือ Fallback ใน Code
- OAuth Callback, Upload Callback, Sitemap, Robots, Canonical, Metadata และ Open Graph URL ต้องใช้ Environment กลาง
- ใช้ `.env` สำหรับ Local, `.env.production` สำหรับ Production และ `.env.example` เป็น Template
- เมื่อเพิ่ม Environment Variable ใหม่ ต้องเพิ่มใน `.env.example` พร้อม Dummy Value เสมอ

ตัวอย่าง `.env.example`:

```env
NODE_ENV=development
DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/cooperative_db"

BETTER_AUTH_SECRET="replace-with-secure-secret"
BETTER_AUTH_URL="http://localhost:3000"

APP_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

LINE_CLIENT_ID="your-line-client-id"
LINE_CLIENT_SECRET="your-line-client-secret"

UPLOADTHING_SECRET="replace_me"
UPLOADTHING_APP_ID="replace_me"

MYSQL_DATABASE="cooperative_db"
MYSQL_PASSWORD="replace-with-strong-password"
MYSQL_ROOT_PASSWORD="replace-with-strong-root-password"
```

ตัวอย่าง `lib/env.ts`:

```ts
import { z } from "zod";

const schema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  DATABASE_URL: z.string().min(1),
  BETTER_AUTH_SECRET: z.string().min(1),
  BETTER_AUTH_URL: z.string().url(),
  APP_URL: z.string().url(),
  NEXT_PUBLIC_APP_URL: z.string().url(),
  LINE_CLIENT_ID: z.string().min(1),
  LINE_CLIENT_SECRET: z.string().min(1),
  UPLOADTHING_SECRET: z.string().min(1),
  UPLOADTHING_APP_ID: z.string().min(1),
});

export const env = schema.parse(process.env);
```

## 8. DOCKER DEPLOYMENT

- ระบบต้อง Deploy ได้ด้วย Docker และ Docker Compose
- Next.js ต้องเปิด `output: "standalone"` ใน `next.config.ts`
- Dockerfile ต้องใช้ Multi-stage Build: `deps`, `builder`, `runner`
- Production Container ต้องใช้ `NODE_ENV=production`, Non-root User และเปิดเฉพาะ Port `3000`
- ห้าม Copy `.env`, `.env.production` หรือ Secret เข้า Docker Image
- ส่งค่า Environment ผ่าน Docker Compose, Server Environment หรือ Secret Management
- ต้อง Run `prisma generate` ระหว่าง Build
- Production ต้องใช้ `prisma migrate deploy`; ห้ามใช้ `prisma db push`
- MySQL ต้องใช้ Volume Persistence และไม่เปิด Public Port หากไม่จำเป็น
- Application ต้องใช้ `restart: unless-stopped`
- ต้องมี Health Check สำหรับ Application และ MySQL
- Production ต้องใช้ HTTPS ผ่าน Reverse Proxy หรือ Load Balancer

ตัวอย่าง `next.config.ts`:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
};

export default nextConfig;
```

ตัวอย่าง `Dockerfile`:

```dockerfile
FROM node:22-alpine AS base

FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate
RUN npm run build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/prisma ./prisma

USER nextjs
EXPOSE 3000

CMD ["sh", "-c", "npx prisma migrate deploy && node server.js"]
```

ตัวอย่าง `docker-compose.yml`:

```yaml
services:
  app:
    build: .
    restart: unless-stopped
    env_file: .env.production
    environment:
      NODE_ENV: production
      DATABASE_URL: mysql://app_user:${MYSQL_PASSWORD}@mysql:3306/${MYSQL_DATABASE}
    depends_on:
      mysql:
        condition: service_healthy
    ports:
      - "3000:3000"
    networks:
      - app-network

  mysql:
    image: mysql:8.4
    restart: unless-stopped
    environment:
      MYSQL_DATABASE: ${MYSQL_DATABASE}
      MYSQL_USER: app_user
      MYSQL_PASSWORD: ${MYSQL_PASSWORD}
      MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD}
    volumes:
      - mysql_data:/var/lib/mysql
    networks:
      - app-network
    healthcheck:
      test:
        [
          "CMD-SHELL",
          "mysqladmin ping -h localhost -u root -p$$MYSQL_ROOT_PASSWORD || exit 1",
        ]
      interval: 10s
      timeout: 5s
      retries: 10

volumes:
  mysql_data:

networks:
  app-network:
    driver: bridge
```

## 9. CENTRALIZED CONSTANTS

- Static Values ที่ใช้ซ้ำต้องเก็บใน `lib/constants.ts`
- รวม App Name, Description, ชื่อสหกรณ์, ช่องทางติดต่อ, Social Links, Navigation, Route Paths และ Default Metadata ไว้ที่เดียว
- Header, Footer, Layout, Metadata และ Components ต้อง Import ค่าจาก Constants
- ห้ามเก็บ Secret, Token, API Key หรือ Database URL ใน `lib/constants.ts`
- URL ที่ต้องอ้าง Domain ให้ใช้ `lib/env.ts` เสมอ

```ts
export const APP_CONFIG = {
  name: "สหกรณ์ออมทรัพย์",
  shortName: "สอ.",
  description: "ระบบบริการข้อมูลและธุรกรรมสำหรับสมาชิกสหกรณ์ออมทรัพย์",
  locale: "th_TH",
  contact: {
    phone: "0XX-XXX-XXXX",
    email: "contact@example.com",
    address: "ระบุที่อยู่สหกรณ์",
  },
} as const;

export const ROUTES = {
  home: "/",
  login: "/login",
  admin: "/admin",
  deposits: "/deposits",
  loans: "/loans",
  shares: "/shares",
  news: "/news",
  privacyPolicy: "/privacy-policy",
} as const;
```

## 10. AGENT CODE GENERATION RULES

- แยก Server Logic และ Client Interactive Components อย่างชัดเจน
- ใส่ `"use client"` เฉพาะไฟล์ที่ต้องใช้ State, Events หรือ Browser APIs
- ใช้ Server Actions สำหรับ Form Submission และ Database Mutation
- ใช้ TanStack Query สำหรับ Client Fetching, Cache, Refetch และ Optimistic Update
- Mutation ต้องจัดการ Loading, Success, Error และ Invalidate Cache ให้ถูกต้อง
- Form และ Upload ต้องมี Input Validation, Error Handling และ Toast Feedback
- ป้องกันการ Submit ซ้ำระหว่างกำลังประมวลผล
- Error ที่ส่งให้ผู้ใช้ห้ามเปิดเผย Stack Trace, Secret หรือข้อมูลภายในระบบ
- เมื่อสร้างไฟล์ทดสอบชั่วคราว เช่น Script, Mock Data, Playground หรือ Scratchpad ต้องลบทันทีหลังทดสอบเสร็จ
- เก็บเฉพาะ Unit/Integration Tests ที่เป็นส่วนหนึ่งของโปรเจกต์จริง

## 11. SECURITY & IGNORE FILES

- Validate Input, Session และ Role ทุกครั้งก่อนทำงานกับข้อมูลสำคัญ
- ห้ามเชื่อข้อมูลจาก Client โดยตรง
- Endpoint สำคัญควรมี Rate Limiting ตามความเหมาะสม

`.gitignore` ต้องมี:

```gitignore
.env
.env.*
!.env.example
node_modules/
.next/
out/
build/
dist/
*.log
.DS_Store
Thumbs.db
.vscode/
.idea/
public/uploads/
```

`.dockerignore` ต้องมี:

```dockerignore
node_modules/
.next/
out/
build/
.git/
.github/
README.md
.env
.env.*
Dockerfile*
docker-compose*
.dockerignore
.vscode/
.idea/
```

## 12. FINAL VALIDATION CHECKLIST

ก่อนสรุปงาน ต้องตรวจสอบว่า:

- ไม่มี Hardcoded Domain, URL, Secret หรือ Credential
- ตัวแปรใหม่ถูกเพิ่มใน `.env.example`
- App Name และ Description ไม่ซ้ำกระจัดกระจาย
- URL สำคัญอ้างอิงจาก `lib/env.ts`
- Static Values ใช้จาก `lib/constants.ts`
- Admin Routes ถูกป้องกันด้วย Session และ Role
- Form, Upload และ Mutation มี Loading, Error และ Success State
- Docker Build และ Docker Compose ทำงานได้
- Prisma Migration สำเร็จ และ MySQL Volume เก็บข้อมูลได้หลัง Restart
- ไม่มีไฟล์ทดสอบชั่วคราวตกค้าง
