// Builds every SVG in generated/ and README.md from the ahkOS database, the GitHub API and profile.config.mjs.
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import config from "../profile.config.mjs";
import { loadGitHub, loadPortfolio } from "./data.mjs";
import { setPalette } from "./svg.mjs";
import { headerSvg } from "./cards/header.mjs";
import { buttonSvg, sectionSvg } from "./cards/small.mjs";
import { capabilitiesSvg } from "./cards/capabilities.mjs";
import { buildingSvg, projectCardSvg } from "./cards/projects.mjs";
import { experienceSvg, stackSvg } from "./cards/stack.mjs";
import { activitySvg } from "./cards/activity.mjs";
import { bannerSvg, briefSvg, engageSvg } from "./cards/text.mjs";
import { buildReadme, imageUrl } from "./readme.mjs";

const ROOT = new URL("../", import.meta.url);
const OUT_DIR = new URL("generated/", ROOT);
const NOTE = "This profile rebuilds itself every day from my portfolio's database with GitHub Actions.";

// Writes one SVG and returns its README image URL.
function save(name, content) {
  writeFileSync(new URL(name, OUT_DIR), content);
  return imageUrl(name, content);
}

function cleanOutput() {
  mkdirSync(OUT_DIR, { recursive: true });
  for (const file of readdirSync(OUT_DIR)) if (file.endsWith(".svg")) rmSync(new URL(file, OUT_DIR));
}

// Where a project card leads: inside ahkOS when the portfolio URL is set, otherwise its live site or source.
function projectLink(project) {
  if (config.portfolioUrl) return { href: `${config.portfolioUrl}/?open=projects&id=${encodeURIComponent(project.id)}`, label: "OPEN IN AHKOS" };
  if (project.live_url) return { href: project.live_url, label: "LIVE SITE" };
  if (project.source_url) return { href: project.source_url, label: "VIEW SOURCE" };
  return { href: null, label: "" };
}

function makeButtons(links) {
  const list = [];
  for (const button of config.buttons) {
    const href = button.title === "Portfolio" ? config.portfolioUrl : links.find((l) => l.title === button.title)?.url;
    if (!href) continue;
    list.push({ href, label: button.label, src: save(`btn-${button.title.toLowerCase()}.svg`, buttonSvg(button.label, button.color)) });
  }
  return list;
}

function makeSections(featuredCount, buildingCount) {
  return {
    sectionBrief: save("section-brief.svg", sectionSvg("// SYS.BRIEF", "Outcomes first", "grn")),
    sectionEngage: save("section-engage.svg", sectionSvg("// ENGAGEMENT.MODES", "Ways to work together", "yel")),
    sectionFeatured: save("section-featured.svg", sectionSvg(`// C:\\PROJECTS · ${featuredCount} LIVE`, "Featured work", "red")),
    sectionBuilding: save("section-building.svg", sectionSvg(`// BUILD.QUEUE · ${buildingCount} IN PROGRESS`, "Currently building", "vio")),
    sectionStack: save("section-stack.svg", sectionSvg("// SKILL.MATRIX", "Tech stack", "grn")),
    sectionExperience: save("section-experience.svg", sectionSvg("// CAREER.LOG", "Experience", "blu")),
    sectionActivity: save("section-activity.svg", sectionSvg("// TELEMETRY", "GitHub activity", "grn")),
  };
}

async function main() {
  const [portfolio, github] = await Promise.all([loadPortfolio(), loadGitHub(config.githubLogin)]);
  setPalette(portfolio.palette);
  cleanOutput();
  const featuredProjects = portfolio.projects.filter((p) => config.featuredStatuses.includes(p.status));
  const building = portfolio.projects.filter((p) => config.buildingStatuses.includes(p.status));
  const featured = featuredProjects.map((project) => {
    const link = projectLink(project);
    return { ...project, link: link.href, src: save(`project-${project.id}.svg`, projectCardSvg(project, link.label)) };
  });
  const images = {
    header: save("header.svg", headerSvg(portfolio, config)),
    capabilities: save("capabilities.svg", capabilitiesSvg(portfolio, config)),
    building: save("building.svg", buildingSvg(building)),
    stack: save("stack.svg", stackSvg(portfolio, config)),
    experience: save("experience.svg", experienceSvg(portfolio)),
    activity: save("activity.svg", activitySvg(github)),
    brief: save("brief.svg", briefSvg(config)),
    engage: save("engage.svg", engageSvg(config)),
    footer: save("footer.svg", bannerSvg(config.footer, { size: 21 })),
    note: save("note.svg", bannerSvg(NOTE, { size: 14, font: "chakra-400", opacity: 0.6 })),
    ...makeSections(featured.length, building.length),
  };
  const buildingLink = config.portfolioUrl ? `${config.portfolioUrl}/?open=projects` : null;
  const readme = buildReadme({ images, buttonList: makeButtons(portfolio.links), featured, building, buildingLink, profile: portfolio.profile, config });
  writeFileSync(new URL("README.md", ROOT), readme);
  console.log(`Built README.md with ${featured.length} featured and ${building.length} in-progress projects.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
