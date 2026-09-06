# Yatrakaro (TravelKaro) 🗺️✈️

**Yatrakaro** is an AI-powered travel planning web application built with **React**, **TypeScript**, **Tailwind CSS**, **shadcn/ui**, and **Supabase**. It provides personalized travel itineraries, interactive destination exploration, offline PWA capabilities, and mobile app support via **Capacitor**.

---

## ✨ Features

- 🤖 **AI-Powered Travel Planning**: Generate custom itineraries based on destination, budget, trip duration, and travel preferences.
- 📱 **Progressive Web App (PWA)**: Installable on mobile and desktop with offline support.
- 📱 **Mobile Native Support**: Capacitor integration for Android export.
- 🔒 **Authentication & Roles**: Secure login with user profiles and role-based access control (Admin route included).
- ☁️ **Edge Functions Integration**: Powered by Supabase Edge Functions for seamless travel plan processing.
- ⚡ **Modern UI/UX**: Built with shadcn/ui components, Framer Motion animations, and dark mode support.

---

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS, shadcn/ui, Lucide Icons, Framer Motion
- **Backend & Database**: Supabase (Database, Auth, Edge Functions)
- **Mobile / PWA**: Capacitor (`@capacitor/android`), Vite PWA Plugin
- **Deployment**: Vite build target, Cloudflare Worker / Vercel ready

---

## 🚀 Getting Started

### Prerequisites

Make sure you have Node.js (v18+) and `npm` installed.

```bash
node -v
npm -v
```

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/DineshPatel-tech/Yatrakaro.git
   cd Yatrakaro
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the root directory and add your Supabase configuration:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Start the Development Server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:8080` in your browser.

---

## 📜 Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts local development server on port 8080 |
| `npm run build` | Builds production bundle |
| `npm run build:dev` | Builds bundle in development mode |
| `npm run preview` | Previews production build locally |
| `npm run lint` | Runs ESLint check |

---

## 📱 Android Build (Capacitor)

To build the native Android application:

1. **Build web assets**:
   ```bash
   npm run build
   ```
2. **Sync Capacitor**:
   ```bash
   npx cap sync android
   ```
3. **Open Android Studio**:
   ```bash
   npx cap open android
   ```

---

## 📄 License

This project is open-source under the [MIT License](LICENSE).
