# 🏗️ SiteVault – Construction Photo Management Platform

**SiteVault** is a modern, full-stack construction photo management platform designed to help contractors organize, store, manage, and share construction site photos efficiently.

It provides a centralized workspace where users can create projects, upload site images, categorize photos, download them, and share them through email.

## 🌐 Live Demo

**Live Website:** [SiteVault – Live]([ADD_YOUR_NETLIFY_URL_HERE](https://sitevaultphoto.netlify.app/))

## ✨ Features

- 🔐 **Secure Authentication** – User registration and login.
- 📁 **Project Management** – Create, edit, search, and delete construction projects.
- 📸 **Photo Management** – Upload and manage multiple construction site photos.
- 🏷️ **Photo Categories** – Organize photos into Before, During, and After categories.
- 🖼️ **Photo Preview** – Preview uploaded construction images.
- ⬇️ **Download Photos** – Download individual project photos.
- 🗑️ **Photo Deletion** – Remove unwanted photos.
- 🔍 **Smart Search** – Search projects by name, location, description, and photo filename.
- 📂 **All Photos Gallery** – Access photos from different projects in one place.
- 📧 **Email Sharing** – Send all project photos or selected photos as email attachments.
- 👤 **Company Profile** – Manage administrator name, company name, and company logo.
- 📊 **Dashboard** – View project statistics, photo counts, and storage usage.
- 🔒 **Private Storage** – Secure photo storage with user-based access policies.
- 📱 **Responsive UI** – Modern interface designed for desktop and mobile devices.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend |
| Vite | Build Tool |
| Tailwind CSS | Styling |
| Lucide React | Icons |
| Supabase | Backend and Database |
| Supabase Auth | Authentication |
| Supabase Storage | Photo Storage |
| Supabase Edge Functions | Server-side Email Processing |
| Resend | Email Delivery |
| Netlify | Deployment |

## 📂 Project Structure

```text
SiteVault/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   └── Auth.jsx
│   ├── lib/
│   │   └── supabase.js
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── tailwind.config.js
└── vite.config.js
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/aashuchoudhary07/SiteVault.git
```

### 2. Navigate to the Project

```bash
cd SiteVault
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Add your own Supabase project credentials. Never commit your `.env` file or expose secret keys.

### 5. Start Development Server

```bash
npm run dev
```

Open the local URL provided by Vite in your browser.

### 6. Production Build

```bash
npm run build
```

## 🔐 Security

- Supabase Row Level Security (RLS) policies protect user data.
- Private Supabase Storage bucket for construction photos.
- User-specific access restrictions for projects and photos.
- Authenticated server-side processing for email sharing.
- Environment variables used for application configuration.

## 🚀 Deployment

The frontend is deployed using **Netlify**, with Supabase providing backend services, authentication, database, and storage.

## 🎯 Project Objective

The main objective of SiteVault is to simplify construction site photo management for contractors.

Instead of storing images randomly in phone galleries, contractors can organize photos according to projects and access them whenever required.

## 👨‍💻 Developer

**Aashu Choudhary**

- GitHub: [@aashuchoudhary07](https://github.com/aashuchoudhary07)
- Project: [SiteVault](https://github.com/aashuchoudhary07/SiteVault)

---

⭐ If you find this project useful, consider giving it a star!

**Built with ❤️ for smarter construction management.**
