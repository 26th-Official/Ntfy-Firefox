const topicInput = document.getElementById("topicInput");
const addBtn = document.getElementById("addBtn");
const topicsList = document.getElementById("topicsList");
const settingsBtn = document.getElementById("settingsBtn");
const mainPage = document.getElementById("mainPage");
const settingsPage = document.getElementById("settingsPage");
const serverInput = document.getElementById("serverInput");
const saveServerBtn = document.getElementById("saveServerBtn");
const backBtn = document.getElementById("backBtn");
const footer = document.getElementById("footer");

// ---- Error display ----
function showMessage(msg, isError = true) {
    footer.style.display = "block";
  footer.style.color = isError ? "#ff6b6b" : "#65b5a3";
  footer.textContent = msg;
  setTimeout(() => { footer.textContent = ""; footer.style.display = "none"; }, 4000);
}

// ---- Topics handling ----
function loadTopics() {
  browser.storage.local.get("topics").then((res) => {
    const topics = res.topics || [];
    topicsList.innerHTML = "";
    topics.forEach(topic => addTopicToUI(topic));
  });
}

function addTopicToUI(topic) {
  const li = document.createElement("li");
  li.textContent = topic;

  const delBtn = document.createElement("button");
  delBtn.classList.add("btnIcon");
  delBtn.textContent = "-";
  delBtn.onclick = () => removeTopic(topic);

  li.appendChild(delBtn);
  topicsList.appendChild(li);
}

function addTopic() {
  const topic = topicInput.value.trim();
  if (!topic) return;

  browser.storage.local.get("topics").then((res) => {
    const topics = res.topics || [];
    if (!topics.includes(topic)) {
      topics.push(topic);
      browser.storage.local.set({ topics });
      browser.runtime.sendMessage({ action: "addTopic", topic });
      addTopicToUI(topic);
      showMessage(`Subscribed to ${topic}`, false);
    }
  });

  topicInput.value = "";
}

function removeTopic(topic) {
  browser.storage.local.get("topics").then((res) => {
    const topics = (res.topics || []).filter(t => t !== topic);
    browser.storage.local.set({ topics });
    browser.runtime.sendMessage({ action: "removeTopic", topic });
    loadTopics();
    showMessage(`Removed ${topic}`, false);
  });
}

// ---- Server URL handling ----
function validateServerUrl(url) {
  try {
    const parsed = new URL(url);
    if (parsed.pathname !== "/" && parsed.pathname !== "") return false;
    if (parsed.protocol === "https:") return true;
    // Allow http only for localhost or 127.0.0.1
    if (
      parsed.protocol === "http:" &&
      (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1")
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

async function saveServer() {
  const url = serverInput.value.trim();
  if (!validateServerUrl(url)) {
    showMessage("Invalid URL. Example: https://ntfy.sh");
    return;
  }
  try {
    const resp = await fetch(url, { method: "HEAD" });
    if (!resp.ok) throw new Error("Server not reachable");
    browser.storage.local.set({ serverUrl: url });
    browser.runtime.sendMessage({ action: "setServerUrl", url });
    showMessage("Server updated!", false);
    showMainPage();
  } catch (e) {
    showMessage("Server test failed: " + e.message);
  }
}

// ---- Page switching ----
function showSettingsPage() {
  mainPage.style.display = "none";
  settingsPage.style.display = "block";
  browser.storage.local.get("serverUrl").then((res) => {
    serverInput.value = res.serverUrl || "https://ntfy.sh";
  });
}
function showMainPage() {
  settingsPage.style.display = "none";
  mainPage.style.display = "block";
}

// ---- Events ----
addBtn.onclick = addTopic;
settingsBtn.onclick = showSettingsPage;
backBtn.onclick = showMainPage;
saveServerBtn.onclick = saveServer;
document.addEventListener("DOMContentLoaded", () => {
  loadTopics();
  browser.storage.local.get("serverUrl").then((res) => {
    if (!res.serverUrl) browser.storage.local.set({ serverUrl: "https://ntfy.sh" });
  });
});
