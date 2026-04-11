# ExportMitra 🚀

ExportMitra is a modern, comprehensive web platform designed to streamline and demystify the international trade process for MSME (Micro, Small & Medium Enterprises) exporters in India. It serves as an intelligent bridge linking business owners, compliance professionals (Chartered Accountants), and system administrators under one seamless ecosystem.

## 🌟 Key Features

### 1. Multi-Role Ecosystem
- **Business Exporters:** Build detailed business profiles specifying exact export intents (Goods/Services, HS/SAC codes). 
- **Chartered Accountants (CA) Portal:** Dedicated workflows for compliance professionals to track, verify, and upload final documentation for their assigned export clients.
- **Admin Dashboard:** Total system oversight, user management, CA-to-client assignment logic, and manual regulatory update broadcasting.

### 2. Intelligent BI Tools
- Leverages the powerful **Groq API** (`llama-3.3-70b-versatile` model) to act as a dynamic Business Intelligence engine.
- Instantly evaluates an exporter's product profile to aggressively score and suggest the top 5 targeted global destination countries based on real-time market demand, pricing, and specific product traits.

### 3. Contextual Regulatory Updates
- A dynamic news feed delivering critical trade compliance updates, policy changes, and market alerts.
- **Role & Roster-aware:** Instead of static generic feeds, the integrated AI autonomously scans a business user's saved intended products and tailors regulatory notifications specifically impacting their exact exports. 
- Clean, noise-free layout filtering down strictly to what matters for the active session.

### 4. Dynamic Compliance Engine
- Auto-generates exact, country-and-product-specific compliance document checklists. Service exporters (SAC) process different legal requirements immediately from goods (HS) exporters.

---

## 🛠 Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) (App Router & Server Components built with Turbopack)
- **Language:** TypeScript
- **Database ORM:** [Prisma](https://www.prisma.io/)
- **Database:** SQLite (Default for rapid setup, easily swappable architecture)
- **AI Integration:** [Groq AI](https://groq.com/) for lightning-fast algorithmic reasoning
- **Design:** Custom Vanilla CSS tailored for dynamic dark modes, sleek layouts, and glassmorphic micro-animations.

---

## 🚀 Getting Started

### Prerequisites
Make sure you have Node.js (v18+) and npm installed on your machine.

### Installation

#### ⚡ One-Click Setup (Windows)
If you are on Windows, simply double-click the `setup.bat` file in the root directory. It will:
1. Install all necessary dependencies (`npm install`).
2. Create a default `.env` file (if missing).
3. Initialize your local database (`npx prisma db push`).
4. Start the development server.

---

#### 🛠 Manual Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/sujitjaju1/echelon-one.git
   cd echelon-one
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables (`.env`):**
   Create a `.env` file in the root directory. The following API keys and tokens are **strictly necessary** to utilize all features:
   ```env
   # Local SQLite Database Connection
   DATABASE_URL="file:./dev.db"

   # Security Token for secure Authentication Sessions
   JWT_SECRET="your_random_secure_64_character_string_here"

   # External APIs used by the platform
   GROQ_API_KEY="your_groq_api_key_here"
   EXCHANGERATE_API_KEY="your_exchangerate_api_key_here"
   ```
   **APIs Explained:**
   - **Groq API** (`GROQ_API_KEY`): Powers the core AI engine (using `llama-3.3-70b-versatile`). It drives dynamic Country Recommendations, Global Demand calculations, Profit Margin analysis, and context-aware compliance instructions.
   - **ExchangeRate API** (`EXCHANGERATE_API_KEY`): Used for live, multi-currency conversion calculations in the "Currency Checker" tools.

4. **Initialize the Database Schema:**
   *(Since the local `.db` file is not tracked in Git, you must push the schema locally)*
   ```bash
   npx prisma db push
   ```

5. **Seed the Database with Demo Accounts (CRITICAL):**
   *(If you skip this step, you will face "Invalid Credentials" errors because your database has no users in it!)*
   ```bash
   npm run seed
   ```

6. **Start the Development Server:**
   ```bash
   npm run dev
   ```

7. **Navigate to the App:**
   Open your browser to `http://localhost:3000`. You can log in using any of the freshly seeded accounts:
   - **Business Account:** `user@exportmitra.com` | Password: `password123`
   - **CA Account:** `ca@exportmitra.com` | Password: `password123`
   - **Admin Account:** `admin@exportmitra.com` | Password: `password123`

---

## 🤝 Contribution

This repository focuses on breaking down the notoriously complex barriers of global trade compliance using modern AI and intelligent workflow design. 

Contributions, PRs, and feature inquiries are welcome to help democratize exporting!
