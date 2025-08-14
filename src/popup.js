document.addEventListener("DOMContentLoaded", async () => {
  const groupListEl = document.getElementById("groupList");
  const tabCountEl = document.getElementById("tabCount");
  const searchInput = document.getElementById("searchInput");
  const sessionListEl = document.getElementById("sessionList");

  let allTabs = [];

  async function loadTabs() {
    allTabs = await chrome.tabs.query({ currentWindow: true });
    tabCountEl.textContent = `${allTabs.length} tab${allTabs.length !== 1 ? "s" : ""}`;
    renderTabs(allTabs);
  }

  function renderTabs(tabs) {
    const filter = searchInput.value.toLowerCase();
    const filtered = tabs.filter(
      (t) =>
        t.title.toLowerCase().includes(filter) ||
        t.url.toLowerCase().includes(filter)
    );

    const groups = groupByDomain(filtered);
    groupListEl.innerHTML = "";

    const sortedDomains = Object.keys(groups).sort();

    for (const domain of sortedDomains) {
      const groupEl = document.createElement("div");
      groupEl.className = "domain-group";

      const header = document.createElement("div");
      header.className = "domain-header";
      header.textContent = `${domain} (${groups[domain].length})`;
      groupEl.appendChild(header);

      for (const tab of groups[domain]) {
        const item = document.createElement("div");
        item.className = "tab-item";

        const title = document.createElement("span");
        title.className = "tab-title";
        title.textContent = tab.title || tab.url;
        title.title = tab.url;

        const closeBtn = document.createElement("span");
        closeBtn.className = "tab-close";
        closeBtn.textContent = "\u00d7";
        closeBtn.addEventListener("click", async (e) => {
          e.stopPropagation();
          await chrome.tabs.remove(tab.id);
          loadTabs();
        });

        item.addEventListener("click", () => {
          chrome.tabs.update(tab.id, { active: true });
          chrome.windows.update(tab.windowId, { focused: true });
        });

        item.appendChild(title);
        item.appendChild(closeBtn);
        groupEl.appendChild(item);
      }

      groupListEl.appendChild(groupEl);
    }
  }

  // Save session
  document.getElementById("saveSession").addEventListener("click", async () => {
    const tabs = await chrome.tabs.query({ currentWindow: true });
    const sessionData = tabs.map((t) => ({ url: t.url, title: t.title }));
    const sessionName = `Session ${new Date().toLocaleString()}`;

    const { sessions = [] } = await chrome.storage.local.get("sessions");
    sessions.unshift({ name: sessionName, tabs: sessionData, date: Date.now() });

    // Keep only last 10 sessions
    if (sessions.length > 10) sessions.length = 10;

    await chrome.storage.local.set({ sessions });
    loadSessions();
  });

  // Restore session
  document.getElementById("restoreSession").addEventListener("click", async () => {
    const { sessions = [] } = await chrome.storage.local.get("sessions");
    if (sessions.length === 0) return;

    const latest = sessions[0];
    for (const tab of latest.tabs) {
      await chrome.tabs.create({ url: tab.url });
    }
  });

  // Close duplicates
  document.getElementById("closeDuplicates").addEventListener("click", async () => {
    const tabs = await chrome.tabs.query({ currentWindow: true });
    const duplicateIds = deduplicateTabs(tabs);

    if (duplicateIds.length > 0) {
      await chrome.tabs.remove(duplicateIds);
      loadTabs();
    }
  });

  // Search filter
  searchInput.addEventListener("input", () => {
    renderTabs(allTabs);
  });

  // Load saved sessions list
  async function loadSessions() {
    const { sessions = [] } = await chrome.storage.local.get("sessions");
    sessionListEl.innerHTML = "";

    for (const session of sessions) {
      const li = document.createElement("li");

      const nameSpan = document.createElement("span");
      nameSpan.textContent = `${session.name} (${session.tabs.length} tabs)`;

      const deleteBtn = document.createElement("span");
      deleteBtn.className = "session-delete";
      deleteBtn.textContent = "\u00d7";
      deleteBtn.addEventListener("click", async (e) => {
        e.stopPropagation();
        const { sessions: current = [] } = await chrome.storage.local.get("sessions");
        const updated = current.filter((s) => s.date !== session.date);
        await chrome.storage.local.set({ sessions: updated });
        loadSessions();
      });

      li.addEventListener("click", async () => {
        for (const tab of session.tabs) {
          await chrome.tabs.create({ url: tab.url });
        }
      });

      li.appendChild(nameSpan);
      li.appendChild(deleteBtn);
      sessionListEl.appendChild(li);
    }
  }

  loadTabs();
  loadSessions();
});
