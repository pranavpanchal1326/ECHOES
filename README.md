# 🌌 ECHOES — Inheritance Platform

> **Preserving family wisdom, stories, and legacy across generations through AI-powered storytelling.**

ECHOES (Inheritance) is a state-of-the-art platform designed to capture the essence of a family's history. It uses advanced AI to conduct interviews with elders, generate beautifully written "Portraits" of their lives, and store precious memories in a secure digital vault.

---

## ✨ Key Features

- **🎙️ AI-Conducted Interviews**: Dynamic, context-aware interviewing that guides elders through their life stories.
- **📖 Auto-Generated Portraits**: AI transforms interview transcripts into structured, thematic biographies.
- **🔐 Secure Family Vault**: A central repository for family photos, notes, and media.
- **📅 Memory Clips & Time Capsules**: Schedule messages or media to be released on specific future dates or milestones.
- **📜 Letters to the Future**: Write and seal letters to be opened by descendants decades from now.
- **🕯️ Grief & Memorial Mode**: Dedicated spaces for honoring and remembering elders who have passed.
- **🌳 Interactive Family Tree**: Visualize family connections and navigate through ancestral history.

---

## 🛠️ Technology Stack

### **Core Architecture**
- **Monorepo**: [PNPM Workspaces](https://pnpm.io/workspaces)
- **Shared Schemas**: [Zod](https://zod.dev/) for end-to-end type safety
- **Database**: [PostgreSQL](https://www.postgresql.org/) with [Drizzle ORM](https://orm.drizzle.team/)

### **Backend (`/artifacts/api-server`)**
- **Runtime**: Node.js (v20+)
- **Framework**: Express.js (v5)
- **Logging**: [Pino](https://getpino.io/) for high-performance logging
- **AI Integrations**: Custom OpenAI wrappers for GPT-4o, DALL-E 3, and Whisper.

### **Frontend (`/artifacts/inheritance`)**
- **Framework**: [React 19](https://react.dev/)
- **Build Tool**: [Vite 7](https://vitejs.dev/)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/) & [Framer Motion](https://www.framer.com/motion/)
- **State Management**: [TanStack Query v5](https://tanstack.com/query)
- **Routing**: [Wouter](https://github.com/molefrog/wouter)

---

## 📂 Project Structure

```text
├── artifacts/
│   ├── api-server/         # Express.js Backend API
│   ├── inheritance/        # Primary React Frontend App
│   └── mockup-sandbox/     # Standalone UI/UX Sandbox
├── lib/
│   ├── api-client-react/   # Generated React Hooks for the API
│   ├── api-zod/            # Shared Zod validation schemas
│   ├── db/                 # Database schema, migrations, and Drizzle config
│   └── integrations-*/     # Specialized AI and service integrations
└── package.json            # Root workspace configuration
```

---

## 🚀 Getting Started

### **1. Prerequisites**
- **Node.js**: v20.0.0 or higher
- **PNPM**: v10.0.0 or higher
- **PostgreSQL**: A running instance

### **2. Installation**
```bash
# Install dependencies for the entire workspace
pnpm install
```

### **3. Environment Setup**
Create a `.env` file in the root directory (use `.env.example` as a template):
```env
DATABASE_URL=postgres://user:password@localhost:5432/echoes
AI_INTEGRATIONS_OPENAI_API_KEY=sk-...
SESSION_SECRET=your-secret-here
```

### **4. Database Provisioning**
Initialize your database and seed the demo data (Grandpa Rajesh's story):
```bash
pnpm run db:setup
```

### **5. Run Development Servers**
Start both the API and the Frontend simultaneously:
```bash
pnpm run dev
```
- **Frontend**: [http://localhost:5174](http://localhost:5174)
- **Backend API**: [http://localhost:3000](http://localhost:3000)

---

## 📜 Development Scripts

- `pnpm run dev`: Starts primary frontend and backend.
- `pnpm run dev:all`: Starts frontend, backend, and mockup sandbox.
- `pnpm run build`: Performs a production build of all workspace artifacts.
- `pnpm run typecheck`: Runs TypeScript validation across the entire monorepo.
- `pnpm run db:setup`: Pushes the schema to the DB and seeds demo data.

---

## 🛡️ Architecture & Professional Standards

ECHOES is built with a focus on **cross-platform reliability** and **type safety**:
- **Proxy Communication**: Vite is configured with a professional proxy to handle API requests without CORS friction during development.
- **Native Binary Support**: Workspace configuration allows for high-performance native binaries (esbuild, tailwind-oxide) on Windows, Linux, and macOS.
- **Strict Error Handling**: Custom middleware and integration wrappers ensure AI and Database failures are handled gracefully with descriptive logging.

---

## 📄 License
MIT License - Copyright (c) 2026 Pranav Panchal
