export const companyInterviewTracks = ["Amazon", "Google", "Meta", "Apple", "Netflix", "Nvidia"] as const;

export type CompanyInterviewTrack = (typeof companyInterviewTracks)[number];
export type CompanyInterviewTags = Partial<Record<CompanyInterviewTrack, string[]>>;
export type CompanyInterviewTitles = Partial<Record<CompanyInterviewTrack, string[]>>;

const sourceRoot = "https://raw.githubusercontent.com/snehasishroy/leetcode-companywise-interview-questions/master";

function parseCsvRow(line: string) {
  const fields: string[] = [];
  let field = "";
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (character === '"' && line[index + 1] === '"' && quoted) {
      field += '"';
      index += 1;
    } else if (character === '"') {
      quoted = !quoted;
    } else if (character === "," && !quoted) {
      fields.push(field);
      field = "";
    } else {
      field += character;
    }
  }
  fields.push(field);
  return fields;
}

function parseCompanyProblems(csv: string) {
  const slugs: string[] = [];
  const titles: string[] = [];
  for (const line of csv.split(/\r?\n/).slice(1)) {
    const [, link, title] = parseCsvRow(line);
    if (title?.trim()) titles.push(title.trim());
    if (!link) continue;
    try {
      const parts = new URL(link).pathname.split("/").filter(Boolean);
      const slug = parts[parts.length - 1];
      if (slug) slugs.push(slug.toLowerCase());
    } catch {
      continue;
    }
  }
  return { slugs, titles };
}

export async function fetchCompanyInterviewData(): Promise<{
  tags: CompanyInterviewTags;
  titles: CompanyInterviewTitles;
  unavailable: CompanyInterviewTrack[];
}> {
  const results = await Promise.allSettled(companyInterviewTracks.map(async (company) => {
    const response = await fetch(`${sourceRoot}/${company.toLowerCase()}/all.csv`);
    if (!response.ok) throw new Error(`Could not load ${company} interview tags (HTTP ${response.status}).`);
    return [company, parseCompanyProblems(await response.text())] as const;
  }));
  const tags: CompanyInterviewTags = {};
  const titles: CompanyInterviewTitles = {};
  const unavailable: CompanyInterviewTrack[] = [];
  results.forEach((result, index) => {
    if (result.status === "fulfilled") {
      tags[result.value[0]] = result.value[1].slugs;
      titles[result.value[0]] = result.value[1].titles;
    }
    else unavailable.push(companyInterviewTracks[index]);
  });
  return { tags, titles, unavailable };
}

export async function fetchCompanyInterviewTags(): Promise<{
  tags: CompanyInterviewTags;
  unavailable: CompanyInterviewTrack[];
}> {
  const { tags, unavailable } = await fetchCompanyInterviewData();
  return { tags, unavailable };
}

export function normalizeCompanyProblemTitle(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]/g, "");
}
