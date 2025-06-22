/**
 * Extract the domain from a URL string.
 * Returns "other" for chrome:// and edge:// URLs.
 */
function extractDomain(url) {
  try {
    if (url.startsWith("chrome://") || url.startsWith("edge://")) {
      return "browser";
    }
    const hostname = new URL(url).hostname;
    // Strip "www." prefix
    return hostname.replace(/^www\./, "") || "other";
  } catch {
    return "other";
  }
}

/**
 * Group an array of tab objects by their domain.
 * Returns an object: { domain: [tab, tab, ...] }
 */
function groupByDomain(tabs) {
  const groups = {};
  for (const tab of tabs) {
    const domain = extractDomain(tab.url || "");
    if (!groups[domain]) groups[domain] = [];
    groups[domain].push(tab);
  }
  return groups;
}

/**
 * Find duplicate tabs and return their IDs for removal.
 * Keeps the first occurrence, marks subsequent ones as duplicates.
 */
function deduplicateTabs(tabs) {
  const seen = new Set();
  const duplicateIds = [];
  for (const tab of tabs) {
    const normalized = tab.url?.split("#")[0]; // ignore hash fragments
    if (seen.has(normalized)) {
      duplicateIds.push(tab.id);
    } else {
      seen.add(normalized);
    }
  }
  return duplicateIds;
}
