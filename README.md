
---

# 🚀 AntCode Internship Platform

> **AI-powered internship ecosystem connecting students, companies, and universities through intelligent matching, skill validation, and real-time career tracking.**

---

## 📌 Overview

**AntCode** is a next-generation internship and talent ecosystem designed to replace traditional job boards with an **AI-driven skill-based hiring system**.

Instead of just resumes, AntCode focuses on:

* Verified skills
* Real projects
* AI matching
* Performance-based hiring
* Internship lifecycle tracking

It serves three main users:

* 🎓 Students (Talent seekers)
* 🏢 Companies (Recruiters)
* 🛡️ Admins (Platform governance)

---

## ✨ Key Features

### 🎓 For Students

* Skill Passport (AI-powered profile system)
* Internship discovery & recommendations
* AI-based internship matching
* Application tracking system
* Coding challenges & assessments
* Career readiness scoring
* Portfolio builder
* Leaderboards & gamification

---

### 🏢 For Companies

* Internship posting & management
* Applicant Tracking System (ATS)
* AI candidate matching
* Talent search engine
* Interview pipeline management
* Hiring analytics dashboard

---

### 🛡️ For Admins

* Full platform control system
* User management (students, companies, universities)
* Internship approval system
* Platform analytics dashboard
* Moderation & fraud detection
* Global notification system
* AI system monitoring

---

## 🧠 Core Innovation

AntCode is built around **AI-driven career intelligence**:

* Skill-based matching instead of CV-based hiring
* Real-time candidate ranking
* AI readiness scoring system
* Personalized internship recommendations
* Smart talent discovery engine

---

## 🏗️ Tech Stack

### Frontend

* Next.js (App Router)
* React
* Tailwind CSS
* ShadCN UI
* Framer Motion

### Backend

* Firebase Authentication
* Firestore Database
* Firebase Admin SDK (server-side APIs)

### AI Layer (Planned)

* Skill matching engine
* Resume parsing AI
* Internship recommendation system

---

## 🔐 Authentication & Roles

AntCode uses role-based access control (RBAC):

* `student`
* `company`
* `university`
* `mentor`
* `admin`

Each role has its own dashboard and permissions.



## 🔥 Core Modules

### 1. Authentication System

* Google / GitHub / Email login
* Role-based onboarding
* Firestore user provisioning

### 2. Internship System

* Create, edit, manage internships
* AI-powered recommendations
* Public internship feed

### 3. Application System

* Student applications
* Company ATS pipeline
* Status tracking system

### 4. AI Matching Engine

* Student ↔ Internship matching
* Skill gap detection
* Ranking system

### 5. Admin Control System

* User management
* Platform moderation
* Analytics dashboard

---

## 📊 Firestore Collections

```txt
users/
student_profiles/
companies/
university_partners/
internships/
applications/
notifications/
challenges/
assessment_results/
ai_coach_feedback/
```

---

## ⚙️ Environment Variables

```env
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=
```

---

## 🚀 Getting Started

### 1. Clone repository

```bash
git clone https://github.com/AntcodeHub/antcode-internship.git
cd antcode-internship
```

### 2. Install dependencies

```bash
npm install
```

### 3. Run development server

```bash
npm run dev
```

---

## 🔐 Security Architecture

* Firestore security rules for client access (`firestore.rules`)
* Firebase Admin SDK for server APIs (bypasses rules; used for admin user lifecycle)
* Role-based authorization (RBAC)
* Protected routes middleware

### Deploy Firestore rules

```bash
firebase deploy --only firestore:rules
```

Rules enforce: admins manage users via client reads; privileged fields (`role`, `isActive`, `isVerified`, `mentorId`) cannot be changed by non-admins; company/student/application access is scoped by ownership.

### Admin password reset email

Set in `.env.local`:

```env
RESEND_API_KEY=re_...
EMAIL_FROM=AntCode <noreply@yourdomain.com>
NEXT_PUBLIC_APP_URL=https://your-app.com
```

When configured, `POST /api/admin/users/reset-password` sends the reset link via [Resend](https://resend.com). If not configured, the API returns the link for the admin UI to copy to the clipboard.

---

## 🧠 Vision

AntCode aims to become:

> “The AI-powered operating system for early-career talent.”

Replacing:

* Traditional job boards
* Static resumes
* Manual internship matching

With:

* AI skill intelligence
* Real-time hiring systems
* Performance-based career growth

---

## 📈 Roadmap

### V1

* Authentication system
* Internship posting
* Basic applications

### V2

* AI matching engine
* ATS system
* Student Skill Passport

### V3

* Full AI career assistant
* Predictive hiring system
* Global leaderboard ecosystem

---

## 🤝 Contribution

This project is currently under active development by **RahimStudios / AntCode Initiative**.

---

## 📄 License

MIT License © 2026 AntCode

---

## ⚡ Final Note

AntCode is not just a platform — it's a **career intelligence ecosystem designed to replace traditional internship systems with AI-driven talent discovery.**

---

