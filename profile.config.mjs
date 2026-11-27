// Hand-written copy and settings. Everything else (profile, projects, skills, experience) comes from the ahkOS database.
export default {
  githubLogin: "haq2682",

  // TODO: set the live ahkOS URL; project cards then open the project inside ahkOS
  portfolioUrl: "",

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
    "I build the products your clients pay for, and the AI features they are now asking for.",
    "Software houses bring me in to take client work from spec to deployment: web, mobile and desktop apps, the APIs and databases behind them, and AI that does real work (assistants grounded in company documents, agents that use tools, and automated workflows). I keep delivery clean with tests, CI/CD, readable code and clear updates, so your team never has to guess where things stand.",
  ],

  // Capability cards; `group` picks the Skill Tree group whose top skills show as chips
  capabilities: [
    {
      title: "FULL-STACK DELIVERY",
      color: "grn",
      group: "fullstack",
      lines: ["Web, mobile and desktop apps from UI to API to DB", "Fits the stacks agencies sell to clients", "Clean handover: docs, tests, readable code"],
    },
    {
      title: "AI & AGENTIC FEATURES",
      color: "vio",
      group: "aieng",
      lines: ["Assistants and RAG over client documents", "Agents with tool calling and MCP servers", "LLM workflows that automate real tasks"],
    },
    {
      title: "DATA PLATFORMS",
      color: "yel",
      group: "dataeng",
      lines: ["Pipelines that ingest, clean and model data", "Analytics, dashboards and forecasting", "Batch and streaming at scale"],
    },
    {
      title: "CLOUD & DEVOPS",
      color: "blu",
      group: "devops",
      lines: ["Containers, Kubernetes and GitOps", "CI/CD that tests and ships every change", "Monitoring so issues surface early"],
    },
  ],

  engagements: [
    ["Full-time remote", "Join your team as a full-stack and AI engineer, on your stack and your process."],
    ["Dedicated developer", "Own a client project for you, billed monthly or by milestone."],
    ["White-label delivery", "Build features or whole products under your brand, for your clients."],
    ["AI add-on", "Add an assistant, RAG search or agent to a product you have already shipped."],
  ],

  howIWork: "Agile and Scrum with Jira, small reviewed pull requests, written async updates, and flexible hours to overlap with your team.",

  // Skill Tree groups shown in the tech stack panel, in this order
  stackGroups: ["fullstack", "aieng", "dataeng", "devops", "database-administration", "mldl"],

  // Project statuses for each section
  featuredStatuses: ["LIVE"],
  buildingStatuses: ["IN DEVELOPMENT", "PLANNED"],

  footer: "Running a software house and need an extra pair of hands, or an AI feature your client keeps asking about? Let's talk.",
};
