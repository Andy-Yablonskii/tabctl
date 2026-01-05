const PROJECT_KEYWORDS = {
  work: ["jira", "confluence", "slack", "notion", "linear", "figma"],
  social: ["twitter", "reddit", "youtube", "facebook", "instagram"],
  dev: ["github", "gitlab", "stackoverflow", "npmjs", "localhost"],
  docs: ["developer.chrome", "developer.mozilla", "docs.google", "w3schools"],
  ai: ["chat.openai", "claude.ai", "bard.google", "huggingface"],
};

const GROUP_COLORS = ["blue", "red", "yellow", "green", "pink", "purple", "cyan", "orange"];

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status !== "complete" || !tab.url) return;

  try {
    const project = detectProject(tab.url);
    if (!project) return;

    const existingGroups = await chrome.tabGroups.query({ windowId: tab.windowId });
    const matchingGroup = existingGroups.find(
      (g) => g.title && g.title.toLowerCase() === project
    );

    if (matchingGroup) {
      await chrome.tabs.group({ tabIds: tabId, groupId: matchingGroup.id });
    } else {
      const groupId = await chrome.tabs.group({ tabIds: tabId });
      const colorIndex = existingGroups.length % GROUP_COLORS.length;
      await chrome.tabGroups.update(groupId, {
        title: project,
        color: GROUP_COLORS[colorIndex],
        collapsed: false,
      });
    }
  } catch (err) {
    // Tab may have been closed before grouping completed
    console.debug("tabctl: could not group tab", err.message);
  }
});

function detectProject(url) {
  const hostname = url.toLowerCase();
  for (const [project, keywords] of Object.entries(PROJECT_KEYWORDS)) {
    if (keywords.some((kw) => hostname.includes(kw))) {
      return project;
    }
  }
  return null;
}

chrome.runtime.onInstalled.addListener(() => {
  console.log("tabctl: extension installed");
});
