# Digital Tuition Portal (Class 6–12)

A modern, mobile-first, weak-student-friendly Tuition Management Platform built with **Next.js (App Router)**, **Tailwind CSS**, **Framer Motion**, and **MongoDB** (including GridFS file storage), ready for **Vercel** deployment.

## Features Implemented
- **Student Registration & Login (`/register`, `/login`)**:
  - Name, Class selection checkboxes (6–12), conditional Stream checkboxes (Science, Arts, Commerce) for Classes 11–12, 10-digit Mobile Number, and **Profile Photo Upload with Interactive Crop**.
  - Bilingual (Assamese + English) first-time student welcome message.
- **Teacher / Admin Control Panel (`/admin`)**:
  - **Upload Simple Notes**: Text, PDF, Image, Audio/Voice Notes, Video, Practice MCQs, and YouTube/Facebook/Image/Video Links, targeted by Class (6–12), Stream, and Subject (11 built-in subjects + custom "Others" subject).
  - **Homework / Assignments**: Supports MCQ, Long Q&A, PDF Upload, and up to **30 compressed notebook images**, live `Submitted / Target` count, submission grading, and 1-click **WhatsApp Share Link with full assignment details**.
  - **Online Tests**: MCQ (auto-evaluated with instant marks & answer review) plus Short, Long, Short+Long, and PDF Question Paper tests with manual evaluation & marks entry by Sir.
  - **All Registered Students**: Search/filter by class, inspect activity, WhatsApp message, reset PIN, or **Register Student Manually** for students who need help.
  - **Teacher-Only Admin Training Hub (Assamese & English)**: Dedicated bilingual guide on keeping weak students motivated and active daily.
  - **Mobile Notifications**: In-app notification bell + PWA Service Worker (`public/sw.js`) for Web Push mobile alerts.
- **Public & Compliance Pages**: Home (`/`), About (`/about`), Privacy Policy (`/privacy-policy`), Contact (`/contact` with WhatsApp `+91 99570 99194`), plus future Google AdSense support (`src/lib/site-config.ts` & Admin Settings).

## Environment Setup (`.env.local` & Vercel)
Copy `.env.example` to `.env.local` and set:
```env
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/tuition_portal
ADMIN_USERNAME=sir
ADMIN_PASSWORD=your_strong_password
JWT_SECRET=your_random_32_char_secret
```
Optional (for background Web Push alerts on Android/Desktop):
```bash
npx web-push generate-vapid-keys
```
Add `NEXT_PUBLIC_VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` to `.env.local` and Vercel Environment Variables.

## Run Locally
```bash
npm run dev
```

## Deploy to Vercel
1. Push this repository to GitHub (or deploy with `vercel`).
2. Add the environment variables (`MONGODB_URI`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `JWT_SECRET`, and optional VAPID keys) in Vercel Project Settings.
3. Deploy!
