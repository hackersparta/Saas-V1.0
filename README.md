# FlowSaaS: The Future of Autonomous Automation 🌌

FlowSaaS is a next-generation SaaS platform that bridges the gap between natural language and complex workflow orchestration. By leveraging high-performance AI models (Groq) and the power of n8n, FlowSaaS allows anyone to build, deploy, and manage production-ready automations without writing a single line of JSON or code.

---

## 🚀 Key Features

### 🧠 **AI Architect**
Transform descriptions into logic. Describe what you want ("Check trading news and alert me on Telegram"), and the AI Architect will design the complete n8n workflow, including nodes and connections, instantly.

### 🛍️ **Outcome Library (Marketplace)**
Access a curated catalog of pre-configured automation templates. Skip the design process and activate "Proven Outcomes" with one click.

### ⚡ **Automated n8n Integration**
Zero manual configuration. The platform automatically creates, connects, and configures workflows directly within your n8n instance via authenticated API calls.

### 🔑 **Credential Vault**
Securely manage your API keys, tokens, and OAuth2 connections. Features a zero-knowledge approach where keys are encrypted before storage.

### 📊 **Runtime Command Center**
Monitor your autonomous agents in real-time. Track execution history, success rates, and system health from a clean, cosmic-themed dashboard.

---

## 🛠️ Technology Stack

- **Frontend**: [Next.js 14](https://nextjs.org/) (React) + [Tailwind CSS](https://tailwindcss.com/)
- **Backend**: [FastAPI](https://fastapi.tiangolo.com/) (Python 3.11)
- **Workflow Engine**: [n8n](https://n8n.io/)
- **Database**: [PostgreSQL](https://www.postgresql.org/)
- **Cache/Queue**: [Redis](https://redis.io/)
- **AI Provider**: [Groq](https://groq.com/) (Llama 3.3 70B Versatile)
- **Deployment**: [Docker Compose](https://docs.docker.com/compose/)

---

## 📦 Installation & Setup

### Prerequisites
- Docker & Docker Compose installed
- A Groq API Key (get one at [console.groq.com](https://console.groq.com/))

### 1. Clone & Enter Directory
```bash
git clone <your-repo-url>
cd Saas-V1.0
```

### 2. Configure Environment
Create a `.env` file in the root directory (refer to `.env.example` if available):
```env
# AI Provider
GROQ_API_KEY=your_groq_api_key_here

# n8n Config
N8N_API_KEY=your_n8n_api_key_here
N8N_USER=admin
N8N_PASSWORD=admin_password_dev

# Database
POSTGRES_USER=flowsaas_user
POSTGRES_PASSWORD=your_secure_password
POSTGRES_DB=flowsaas_db
```

### 3. Launch Services
```bash
docker-compose up -d --build
```

Access the app at:
- **Frontend**: `http://localhost:3000`
- **Backend API**: `http://localhost:8000/docs`
- **n8n Editor**: `http://localhost:5678`

---

## 📖 How to Use

### Step 1: Login
Access the platform using your credentials. Navigate through the cosmic-themed sidebar to find your tools.

### Step 2: Generate with AI Architect
1. Click **"AI Architect"** in the Admin or Marketplace section.
2. Input your automation requirement (e.g., "Daily crypto price tracker sent to Slack").
3. Wait for the AI to generate the blueprint.
4. Click **"Deploy to n8n"** to instantiate the workflow.

### Step 3: Configure Credentials
Navigate to the **Credential Vault** to add the necessary API keys for your specific services (Telegram, OpenAI, Slack, etc.).

### Step 4: Monitor Automations
Visit the **Dashboard** to see the "Runtime Status" table. Toggle workflows on/off and watch as outcomes are delivered autonomously.

---

## 🌌 Theme: Cosmic Space
The application features a premium **Space Theme** design system:
- Interactive starfields and nebula backgrounds.
- High-contrast gradients using Deep Purple, Galactic Pink, and Nova Blue.
- Glassmorphic UI components for a modern, high-tech aesthetic.

---

## 🤝 Contributing
Contributions are welcome! Please create a feature branch and submit a PR to the `main` or specific development branch.

---

*Built with ❤️ for the future of Automation.*
