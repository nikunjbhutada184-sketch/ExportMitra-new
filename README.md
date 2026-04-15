# ExportMitra 🚀

ExportMitra is a premium, AI-powered web platform designed to streamline and demystify the international trade process for MSME (Micro, Small & Medium Enterprises) exporters in India. It serves as an intelligent bridge linking business owners, compliance professionals (Chartered Accountants), and system administrators under one seamless ecosystem.

## 🌟 Key Features

### 1. Multi-Role Ecosystem
- **Business Exporters:** Build detailed business profiles, manage export documents, and track compliance.
- **Consultant (CA) Portal:** Dedicated workflows for compliance professionals to verify and manage client documents.
- **Admin Dashboard:** System oversight, rule management, and critical update broadcasting.

### 2. Intelligent AI Engine
- **BI Tools:** Powered by **Groq** and **Gemini AI** to provide dynamic market insights, country recommendations, and profit margin analysis.
- **Contextual Updates:** Role-aware regulatory feed that filters updates based on your specific product category (HS/SAC codes).

### 3. Dynamic Compliance & Documents
- **Automated Checklists:** Generates country-and-product-specific compliance requirements instantly.
- **DigiLocker KYC Integration:** One-click fetching of Aadhaar and PAN documents for seamless verification.
- **Persistent Drafts:** Manual forms now support local-saving to prevent data loss during navigation.

### 4. Advanced Logistics
- **CHA Matching:** intelligent matching with Custom House Agents based on destination and shipping mode.
- **Unit Conversions:** Built-in logistics tools for weight and currency unit conversions.

---

## 🛠 Tech Stack

- **Framework:** [Next.js 15+](https://nextjs.org/) (App Router & Server Components)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Database:** [MongoDB](https://www.mongodb.com/) (Atlas/Local)
- **ORM:** [Prisma](https://www.prisma.io/)
- **AI Integration:** Groq (Llama 3.3) & Google Gemini
- **Aesthetics:** Custom Vanilla CSS with glassmorphism, dynamic animations, and premium dark/light modes.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB (Running locally or a cloud URI)

### Installation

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
   Create a `.env` file in the root directory:
   ```env
   # Database
   DATABASE_URL="mongodb+srv://your_username:password@cluster.mongodb.net/exportmitra"

   # Security
   JWT_SECRET="your_secure_random_string"

   # AI API Keys
   GROQ_API_KEY="your_groq_api_key"
   GEMINI_API_KEY="your_gemini_api_key"

   # Third-party Integrations
   EXCHANGERATE_API_KEY="your_exchangerate_api_key"
   SANDBOX_API_KEY="your_sandbox_api_key" # For DigiLocker integration
   ```

4. **Initialize Prisma Client:**
   ```bash
   npx prisma generate
   ```

5. **Seed Demo Accounts:**
   ```bash
   npm run seed
   ```

6. **Start Development Server:**
   ```bash
   npm run dev
   ```

---

## 🔑 Demo Access
Open `http://localhost:3000` and use these pre-seeded accounts:
- **Business:** `user@exportmitra.com` | `password123`
- **Consultant:** `consultant@exportmitra.com` | `password123`
- **Admin:** `admin@exportmitra.com` | `password123`

---

## 🤝 Roadmap & Contribution
We are continuously adding features like real-time shipping tracking, automated tax Filing, and deeper AI-driven market forecasting. Contributions are welcome!
