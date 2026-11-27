// Hand-written copy and settings. Everything else (profile, projects, skills, experience) comes from the ahkOS database.
export default {
  githubLogin: "haq2682",

  // Live ahkOS URL; project cards open the project inside ahkOS
  portfolioUrl: "https://ahkos.vercel.app",

  // Contact links shown as buttons (titles must match the Contact links in ahkOS Studio)
  buttons: [
    { title: "Portfolio", label: "AHKOS PORTFOLIO", color: "grn", icon: "os" },
    { title: "LinkedIn", label: "LINKEDIN", color: "blu", icon: "in" },
    { title: "Upwork", label: "UPWORK", color: "yel", icon: "up" },
    { title: "Fiverr", label: "FIVERR", color: "vio", icon: "fv" },
  ],

  headerRole: "FULL-STACK SOFTWARE ENGINEER · AI & AGENTIC SYSTEMS",
  timeZone: "UTC+5",

  pitch: [
    "I build AI-powered, scalable software and apps, and I measure my work by the outcomes it delivers.",
    "Every project starts with the result it has to achieve: less manual work, faster workflows, better decisions from data, or a product people keep coming back to. From there I build the whole system to get there: web, mobile and desktop apps, the APIs and databases behind them, AI that does real work (assistants grounded in your own documents, agents that use tools, and automated workflows), and the cloud setup that keeps it fast and reliable as it grows.",
  ],

  // Capability cards; `group` picks the Skill Tree group whose top skills show as chips
  capabilities: [
    {
      title: "FULL-STACK PRODUCTS",
      color: "grn",
      group: "fullstack",
      lines: ["Web, mobile and desktop apps from UI to API to DB", "Built to scale as users and data grow", "Tested, documented and easy to maintain"],
    },
    {
      title: "AI-POWERED FEATURES",
      color: "vio",
      group: "aieng",
      lines: ["Assistants and RAG over your own documents", "Agents with tool calling and MCP servers", "LLM workflows that remove manual work"],
    },
    {
      title: "DATA PLATFORMS",
      color: "yel",
      group: "dataeng",
      lines: ["Pipelines that ingest, clean and model data", "Analytics, dashboards and forecasting", "Insights that drive real decisions"],
    },
    {
      title: "CLOUD & DEVOPS",
      color: "blu",
      group: "devops",
      lines: ["Containers, Kubernetes and GitOps", "CI/CD that tests and ships every change", "Monitoring that keeps systems reliable"],
    },
  ],

  engagements: [
    ["Full-time role", "A full-stack and AI engineer who owns features from idea to production."],
    ["Contract or freelance", "A product or feature built end to end, billed by milestone or monthly."],
    ["AI integration", "An assistant, RAG search or AI agent added to a product you already have."],
    ["Scale and modernize", "A slow or fragile system rebuilt so it holds up as usage grows."],
  ],

  howIWork: "I start from the outcome, ship in small reviewed steps with CI/CD on every change, and give clear written updates so you always know where things stand.",

  // Tech stack panel: [name, icon file in assets/icons]
  techStack: [
    { title: "LANGUAGES", color: "yel", items: [["JavaScript", "javascript"], ["TypeScript", "typescript"], ["Python", "python"]] },
    {
      title: "FULL-STACK",
      color: "grn",
      items: [["React", "react"], ["Next.js", "nextjs"], ["Node.js", "nodejs"], ["Express", "express"], ["Tailwind", "tailwind"], ["FastAPI", "fastapi"], ["Django", "django"]],
    },
    {
      title: "AI & AGENTS",
      color: "vio",
      items: [["OpenAI", "openai"], ["LangChain", "langchain"], ["CrewAI", "crewai"], ["MCP", "mcp"], ["Hugging Face", "huggingface"], ["Ollama", "ollama"]],
    },
    {
      title: "DATABASES",
      color: "red",
      items: [["PostgreSQL", "postgresql"], ["MongoDB", "mongodb"], ["MySQL", "mysql"], ["Redis", "redis"], ["Supabase", "supabase"], ["Qdrant", "qdrant"]],
    },
    {
      title: "DATA ENGINEERING",
      color: "blu",
      items: [["Spark", "spark"], ["Kafka", "kafka"], ["Airflow", "airflow"], ["Databricks", "databricks"], ["Pandas", "pandas"]],
    },
  ],

  // Project statuses for each section
  featuredStatuses: ["LIVE"],
  buildingStatuses: ["IN DEVELOPMENT", "PLANNED"],

  footer: "Have a product to build, an AI feature to add, or a system that needs to scale? Let's talk.",
};
