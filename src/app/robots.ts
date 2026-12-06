import type { MetadataRoute } from "next";
import { isIndexable } from "@/lib/env";
import { PRIVATE_PATHS, SITE } from "@/lib/site";

/*
 * AI answer engines are a main source of readers, so every AI crawler is named and allowed
 * (training, search index and live browsing agents alike). Naming them keeps the intent
 * unambiguous for crawlers that only read their own group. Only the private paths stay closed.
 */
const AI_AND_SEARCH_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "anthropic-ai",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Googlebot",
  "Bingbot",
  "Applebot",
  "Applebot-Extended",
  "CCBot",
  "Amazonbot",
  "Meta-ExternalAgent",
  "DuckAssistBot",
  "YouBot",
  "cohere-ai",
];

export default function robots(): MetadataRoute.Robots {
  if (!isIndexable()) {
    // Pre-launch and non-production deployments: keep everything out of the index.
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }
  const disallow = [...PRIVATE_PATHS];
  return {
    rules: [
      { userAgent: AI_AND_SEARCH_CRAWLERS, allow: "/", disallow },
      { userAgent: "*", allow: "/", disallow },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}
