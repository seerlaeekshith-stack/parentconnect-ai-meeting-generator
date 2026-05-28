# ParentConnect AI ⚡

**ParentConnect AI** is a production-ready AI SaaS web application designed for schools, daycare centers, tuition centers, and coaching institutes. It converts rough parent-teacher meeting notes into polite, encouraging, professional summaries, key takeaways, and structured action items.

---

## 🚀 Key Features

1. **AI Summary Engine**: Converts raw points into professional parent messages.
2. **Writing Customizer**: Adjust tone (Formal, Friendly, Encouraging, Concise) and length (Short, Detailed).
3. **Advanced AI Operations**: Grammar enhancements, positive rephrasing, and meeting sentiment audits.
4. **Speech-to-Text Integration**: Tap the microphone to dictate discussion notes in real-time.
5. **Multi-Language Bridges**: Instantly translate outputs into English, Hindi, and Kannada.
6. **Smart Templates**: Pre-fill variables with plans for Academics, Behavior, Homework, Exams, and attendance concerns.
7. **Official PDF Exports**: Print official letters with school logos and designated signature slots.
8. **AI Insights Analytics**: View pie charts of general sentiments and bar charts of common school issues.
9. **Interactive AI Chatbot**: Double-check ideas or ask for rephrasing support.
10. **Draft Protection & Fallback**: Auto-saves text in local storage. Automatically shifts to client-side localStorage database when the API is offline.

---

## 🛠️ Tech Stack

- **Frontend**: ReactJS (Vite), Tailwind CSS, Framer Motion, Recharts, Lucide Icons.
- **Backend**: Node.js, Express.js, PDFKit (PDF builder).
- **AI Integration**: Google Gemini AI (using `@google/generative-ai` SDK).
- **Authentication & DB**: Firebase Authentication & Firestore (ready for production, with zero-config Local Storage fallback).

---

## 📂 Project Structure

```
parentconnect-ai/
├── frontend/             # React Client App (Vite)
│   ├── public/           # Static icons and assets
│   ├── src/
│   │   ├── components/   # UI elements (Sidebar, AI chatbot)
│   │   ├── context/      # Theme and Auth state providers
│   │   ├── pages/        # Dashboard, Create, History, Analytics, Settings
│   │   ├── services/     # API integration (handles Express calls & offline storage fallbacks)
│   │   ├── index.css     # Global styles & glassmorphism directives
│   │   └── main.jsx      # React mounting element
│   ├── tailwind.config.js
│   └── vite.config.js
├── backend/              # Node.js Express API
│   ├── src/
│   │   ├── controllers/  # API routers and validators
│   │   ├── services/     # Gemini, PDFKit, and DB adapters
│   │   ├── index.js      # Main Express boots
│   │   └── routes.js     # API Route lists
│   ├── mockDb.json       # Local JSON database fallback
│   └── .env              # Server keys
├── package.json          # Root scripts runner
└── README.md             # Guide documentation
```

---

## ⚡ Quick Start: Local Demo Mode (Zero Setup Required)

The application has been engineered with a **hybrid local-demo architecture**. If you do not have Firebase or Gemini keys, the application automatically runs in **Local Demo Mode** using local file-based storage (`mockDb.json`) and mock AI simulation. 

This enables you to run the application immediately after cloning:

### 1. Install all dependencies (Root, Frontend, & Backend)
Run this single command at the root folder:
```bash
npm run install:all
```

### 2. Launch Client & Server concurrently
Run this script:
```bash
npm run dev
```

- **Frontend client** launches at: `http://localhost:5173`
- **Backend API server** launches at: `http://localhost:5000`

On the Login screen, click **"Quick Run Demo Account"** to access the dashboard instantly!

---

## 🌐 Production Cloud Setup (Firebase & Gemini)

To transition to production cloud environments, configure the credentials:

### 1. Connect Google Gemini API
1. Head to [Google AI Studio](https://aistudio.google.com/) and obtain a free API key.
2. In `backend/.env`, replace the variable:
   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key_here
   ```
3. Restart the server. The backend will automatically transition from simulation to real Google Gemini AI.

### 2. Connect Cloud Firestore Database (Optional)
If you wish to save data to Firebase Firestore rather than the local JSON file database:
1. Create a Firebase Project in the console.
2. Under project settings, generate a new **Private Key** for your Service Account.
3. Fill out the variables in `backend/.env`:
   ```env
   FIREBASE_PROJECT_ID=your_project_id
   FIREBASE_CLIENT_EMAIL=your_service_account_email
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n..."
   ```

---

## 📝 Verification Roadmap
1. **Audio Transcription**: Tap the microphone icon inside the Notes field to use your microphone.
2. **Draft Persistence**: Type into any field, refresh the browser, and watch the draft restore instantly.
3. **Switch Tone/Modes**: In the Summary Creator, switch between friendly, formal, encouraging, and concise to see the AI output restructure instantly.
4. **PDF Generator**: Click "Download PDF" on any meeting summary card to save a formatted signature-ready letter.
5. **Theme Selection**: Access the settings page to switch dark/light panels or upload a school logo.
