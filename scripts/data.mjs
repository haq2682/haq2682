// Reads the portfolio content from the ahkOS database (public-read tables) and activity from the GitHub API.
const SUPABASE_URL = (process.env.SUPABASE_URL || "").replace(/\/$/, "");
const SUPABASE_KEY = process.env.SUPABASE_ANON_KEY || "";

async function readTable(table, query = "order=sort") {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=*&${query}`, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
  });
  if (!response.ok) throw new Error(`Reading ${table} failed: ${response.status} ${await response.text()}`);
  return response.json();
}

// Small preview of an uploaded image, as a data URL so it can sit inside an SVG.
async function loadThumbnail(imagePath) {
  if (!imagePath) return null;
  const thumbPath = imagePath.replace(/\.[a-z0-9]+$/i, "") + ".thumb.webp";
  const response = await fetch(`${SUPABASE_URL}/storage/v1/object/public/upload/${thumbPath}`);
  if (!response.ok) return null;
  const bytes = Buffer.from(await response.arrayBuffer());
  return "data:image/webp;base64," + bytes.toString("base64");
}

export async function loadPortfolio() {
  if (!SUPABASE_URL || !SUPABASE_KEY) throw new Error("Set SUPABASE_URL and SUPABASE_ANON_KEY");
  const [profiles, links, experience, projects, projectSkills, groups, skills, themes] = await Promise.all([
    readTable("owner_profile", "id=eq.1"),
    readTable("profile_links"),
    readTable("experience"),
    readTable("projects"),
    readTable("project_skills", "order=project_id"),
    readTable("skill_groups"),
    readTable("skills"),
    readTable("themes", "is_default=eq.true"),
  ]);
  for (const project of projects) {
    project.skills = skillsOfProject(project.id, projectSkills, skills);
    project.thumbnail = await loadThumbnail(project.image_path);
  }
  return { profile: profiles[0], links, experience, projects, groups, skills, palette: themes[0]?.colors };
}

// Skill names a project uses, in Skill Tree order.
function skillsOfProject(projectId, projectSkills, skills) {
  const ids = projectSkills.filter((link) => link.project_id === projectId).map((link) => link.skill_id);
  return skills.filter((skill) => ids.includes(skill.id)).map((skill) => skill.name);
}

const GITHUB_QUERY = `query($login: String!) {
  user(login: $login) {
    followers { totalCount }
    repositories(ownerAffiliations: OWNER, privacy: PUBLIC, first: 100, isFork: false) {
      totalCount
      nodes { stargazerCount languages(first: 10, orderBy: { field: SIZE, direction: DESC }) { edges { size node { name } } } }
    }
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      contributionCalendar { totalContributions weeks { contributionDays { contributionCount date } } }
    }
  }
}`;

export async function loadGitHub(login) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("Set GITHUB_TOKEN");
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: GITHUB_QUERY, variables: { login } }),
  });
  const result = await response.json();
  if (!response.ok || result.errors) throw new Error("GitHub API: " + JSON.stringify(result.errors || response.status));
  return summarizeGitHub(result.data.user);
}

function summarizeGitHub(user) {
  const repos = user.repositories.nodes;
  const languageBytes = {};
  for (const repo of repos) {
    for (const edge of repo.languages.edges) languageBytes[edge.node.name] = (languageBytes[edge.node.name] || 0) + edge.size;
  }
  const calendar = user.contributionsCollection.contributionCalendar;
  return {
    repos: user.repositories.totalCount,
    stars: repos.reduce((sum, repo) => sum + repo.stargazerCount, 0),
    followers: user.followers.totalCount,
    commits: user.contributionsCollection.totalCommitContributions,
    pullRequests: user.contributionsCollection.totalPullRequestContributions,
    contributions: calendar.totalContributions,
    weeks: calendar.weeks.map((week) => week.contributionDays.map((day) => day.contributionCount)),
    languages: Object.entries(languageBytes).sort((a, b) => b[1] - a[1]),
  };
}
