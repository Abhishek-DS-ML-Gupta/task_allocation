# NexusRoute AI — Intelligent Human vs. AI Task Allocation Management System

NexusRoute AI is a full-stack Next.js (App Router) + TypeScript + Tailwind CSS + Framer Motion application that inspects incoming tasks, evaluates complexity, risk, emotional tone, and required skills, and automatically routes either the whole task or decomposed sub-tasks across three execution queues:

- **AI_AGENT**: Autonomous AI execution with generated output.
- **HYBRID_REVIEW**: AI generates a draft solution and routes it to a specific human for final approval.
- **HUMAN**: Direct assignment to the best-matched team member based on skills and real-time workload bandwidth.

## Key Features

- **Multi-Provider Backend (`/api/allocate`)**:
  - Supports **Groq API (`llama-3.3-70b-versatile`)** and **Google Gemini API (`gemini-2.5-flash`)** via environment variables (`GROQ_API_KEY` or `GEMINI_API_KEY`) or custom request headers (`x-api-key`, `x-provider`) configured in the in-app **API Key Settings** modal.
  - Includes a **deterministic smart heuristic fallback engine** so the application works out-of-the-box with zero errors even without an API key.
- **Hard Safety Guardrails**: Tasks involving legal threats, financial refunds over ₹5,000, contracts/compliance/custom pricing, security breaches, or physical on-ground work are never assigned to `AI_AGENT` and are strictly routed to `HUMAN` or `HYBRID_REVIEW`.
- **Dynamic Skill & Capacity Scoring**:
  `Score = (Matched_Skills_Count * 10) - (Active_Tasks * 3) + (Availability_Bonus)`
- **Multi-Step Project Decomposition**: Splits multi-part tasks into 2–4 independent sub-tasks across AI and human queues.
- **Full `localStorage` Persistence**: Saves tasks, team roster, API settings, and dark/light theme preferences locally, with a **Reset Demo Data** button.

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Optional — Configure LLM API Keys**:
   Create a `.env.local` file in the project root (or configure keys directly in the UI via **API Key Settings**):
   ```env
   GROQ_API_KEY=your_groq_api_key_here
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

3. **Run the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. **Production build**:
   ```bash
   npm run build
   npm start
   ```
