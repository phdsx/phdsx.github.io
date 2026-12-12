// Public endpoint only. Never pass a user token or include private repositories.
const { writeFileSync } = require("node:fs");
const { join } = require("node:path");
const { setTimeout: delay } = require("node:timers/promises");
// Add owner/repository to this list only after reviewing new stars.
const reviewed = new Set(require("./reviewed-stars.json"));
const restricted = /成人内容|成人向|色情|情色|里番|绅士向|限制级|十八禁|18禁|黄漫|裸聊|\b(?:nsfw|hentai|adult|xxx|r-?18|erotic|porn\w*)\b/i;

async function getPage(page) {
  const url = "https://api.github.com/users/phdsx/starred?per_page=100&sort=created&direction=desc&page=" + page;
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(url, {
        headers: { Accept: "application/vnd.github+json", "User-Agent": "Toolbox-Pages" },
        signal: AbortSignal.timeout(20000)
      });
      if (!response.ok) throw new Error("GitHub returned HTTP " + response.status);
      const repos = await response.json();
      if (!Array.isArray(repos)) throw new Error("Invalid GitHub response");
      return repos;
    } catch (error) {
      if (attempt >= 2) throw error;
      await delay(1500 * (attempt + 1));
    }
  }
}

async function sync() {
  const stars = new Map();
  for (let page = 1; ; page++) {
    const repos = await getPage(page);
    for (const repo of repos) {
      if (repo.private !== false || repo.visibility !== "public" || repo.disabled) continue;
      if (!reviewed.has(repo.full_name)) continue;
      const metadata = [repo.full_name, repo.description, ...(repo.topics || [])].join(" ").replaceAll("_"," ");
      if (restricted.test(metadata)) continue;
      if (!/^[\w.-]+\/[\w.-]+$/.test(repo.full_name)) throw new Error("Invalid repository path");
      const [owner, title] = repo.full_name.split("/");
      stars.set(repo.id, {
        owner, title, desc: (repo.description || "").trim(), language: repo.language || "",
        stars: repo.stargazers_count
      });
    }
    if (repos.length < 100) break;
  }
  // Only replace the snapshot after every page has been retrieved.
  const data = [...stars.values()].map(item=>JSON.stringify(item).replaceAll("<","\\u003c"));
  writeFileSync(join(__dirname,"..","stars.js"), "const starredRepos = [\n  " + data.join(",\n  ") + "\n];\n");
  console.log("Public starred repositories:", stars.size);
}
sync().catch(error=>{ console.error(error); process.exitCode = 1; });
