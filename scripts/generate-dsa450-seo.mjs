import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const outputDirectory = path.resolve("dist");
const sourceHtml = await readFile(path.join(outputDirectory, "index.html"), "utf8");
const siteOrigin = "https://www.codexsheet.in";
const productUrl = `${siteOrigin}/dsa-450`;

const pages = [
  {
    route: "dsa-450",
    title: "DSA 450: 450 Interview Questions by Pattern | CodexSheet",
    description: "Practice 50 free DSA interview questions, then unlock all 450 pattern-wise problems for a one-time ₹20 payment. Track progress by topic and pattern.",
    url: productUrl,
    imageAlt: "CodexSheet DSA 450 pattern-wise interview practice sheet",
    pageType: "WebPage",
  },
  {
    route: path.join("dsa-450", "practice"),
    title: "DSA 450 Practice: Pattern-Wise Coding Questions | CodexSheet",
    description: "Browse DSA interview questions by pattern, topic, company and progress. Start with 50 free questions; unlock the complete 450-question sheet for ₹20.",
    url: `${productUrl}/practice`,
    imageAlt: "Browse DSA 450 questions by coding interview pattern",
    pageType: "CollectionPage",
  },
];

function escapeAttribute(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function replaceMeta(html, attribute, key, value) {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const tagPattern = new RegExp(`<meta\\s+${attribute}="${escapedKey}"\\s+content="[^"]*"\\s*\\/?>`);
  if (!tagPattern.test(html)) throw new Error(`Missing ${attribute} metadata for ${key}.`);
  return html.replace(tagPattern, `<meta ${attribute}="${key}" content="${escapeAttribute(value)}" />`);
}

function routeHtml(page) {
  let html = sourceHtml.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeAttribute(page.title)}</title>`);
  html = replaceMeta(html, "name", "description", page.description);
  html = replaceMeta(html, "property", "og:url", page.url);
  html = replaceMeta(html, "property", "og:title", page.title);
  html = replaceMeta(html, "property", "og:description", page.description);
  html = replaceMeta(html, "property", "og:image:alt", page.imageAlt);
  html = replaceMeta(html, "name", "twitter:title", page.title);
  html = replaceMeta(html, "name", "twitter:description", page.description);

  const canonicalPattern = /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/;
  if (!canonicalPattern.test(html)) throw new Error("Missing canonical link in the built app shell.");
  html = html.replace(canonicalPattern, `<link rel="canonical" href="${page.url}" />`);
  html = html.replace(/<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/, "");

  const pageId = `${page.url}#webpage`;
  const graph = [
    {
      "@type": ["Organization", "EducationalOrganization"],
      "@id": `${siteOrigin}/#organization`,
      name: "CodexSheet",
      url: `${siteOrigin}/`,
      logo: `${siteOrigin}/codexsheet-primary.svg`,
      areaServed: "IN",
    },
    {
      "@type": "WebSite",
      "@id": `${siteOrigin}/#website`,
      url: `${siteOrigin}/`,
      name: "CodexSheet",
      inLanguage: "en-IN",
      publisher: { "@id": `${siteOrigin}/#organization` },
    },
    {
      "@type": page.pageType,
      "@id": pageId,
      url: page.url,
      name: page.title,
      description: page.description,
      inLanguage: "en-IN",
      isPartOf: { "@id": `${siteOrigin}/#website` },
      breadcrumb: { "@id": `${page.url}#breadcrumb` },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${page.url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${siteOrigin}/` },
        { "@type": "ListItem", position: 2, name: "DSA 450 Practice Sheet", item: productUrl },
        ...(page.route.endsWith("practice")
          ? [{ "@type": "ListItem", position: 3, name: "Practice", item: page.url }]
          : []),
      ],
    },
  ];

  if (page.route === "dsa-450") {
    graph.push({
      "@type": "Product",
      "@id": `${productUrl}#product`,
      name: "CodexSheet DSA 450 Pattern-Wise Practice Sheet",
      description: "A 450-question DSA practice sheet organized by interview pattern and topic. Preview 50 questions for free; unlock the full sheet with a one-time payment.",
      category: "Online DSA interview practice",
      brand: { "@type": "Brand", name: "CodexSheet" },
      url: productUrl,
      mainEntityOfPage: { "@id": pageId },
      offers: {
        "@type": "Offer",
        priceCurrency: "INR",
        price: "20",
        availability: "https://schema.org/InStock",
        url: productUrl,
      },
    });
  }

  const jsonLd = JSON.stringify({ "@context": "https://schema.org", "@graph": graph })
    .replace(/</g, "\\u003c");
  html = html.replace("</head>", `<script id="codexsheet-route-seo" type="application/ld+json">${jsonLd}</script>\n  </head>`);
  return html;
}

for (const page of pages) {
  const pageDirectory = path.join(outputDirectory, page.route);
  await mkdir(pageDirectory, { recursive: true });
  await writeFile(path.join(pageDirectory, "index.html"), routeHtml(page), "utf8");
}

console.log(`Generated route-specific SEO HTML for ${pages.length} DSA 450 pages.`);
