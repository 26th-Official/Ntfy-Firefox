const startupTime = Math.floor(Date.now() / 1000);
const sockets = {};           // topic -> WebSocket
let activeTopics = new Set(); // topics user wants
let serverUrl = "https://ntfy.sh"; // default server

// Load server URL at startup
browser.storage.local.get("serverUrl").then((res) => {
  if (res.serverUrl) serverUrl = res.serverUrl;
});

// Build full WebSocket URL for a topic
function wsUrl(topic) {
  return serverUrl.replace(/^http/, "ws") + `/${topic}/ws`;
}

function connectTopic(topic) {
  if (sockets[topic]) return; // already connected
  activeTopics.add(topic);

  const url = wsUrl(topic);
  console.log("Connecting to", url);

  const ws = new WebSocket(url);
  sockets[topic] = ws;

  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      if (data.event === "message" && data.time > startupTime) {
        browser.notifications.create({
          type: "basic",
          iconUrl: browser.runtime.getURL("icons/icon.png"),
          title: data.topic || topic,
          message: data.message || ""
        });
      }
    } catch (e) {
      console.error("Invalid JSON:", event.data, e);
    }
  };

  ws.onclose = () => {
    console.warn("WS closed for", topic);
    // reconnect only if still active
    if (activeTopics.has(topic)) {
      setTimeout(() => connectTopic(topic), 5000);
    } else {
      console.log("Not reconnecting, topic removed:", topic);
      delete sockets[topic];
    }
  };

  ws.onerror = (err) => {
    console.error("WS error for", topic, err);
    ws.close();
  };
}

function disconnectTopic(topic) {
  activeTopics.delete(topic);
  if (sockets[topic]) {
    sockets[topic].close();
    delete sockets[topic];
  }
}

// Disconnect all and reconnect to new server
function reconnectAll() {
  console.log("Reconnecting all topics with new server:", serverUrl);
  for (const topic of [...activeTopics]) {
    if (sockets[topic]) {
      sockets[topic].close();
      delete sockets[topic];
    }
    connectTopic(topic);
  }
}

// Handle messages from popup.js
browser.runtime.onMessage.addListener((msg) => {
  if (msg.action === "addTopic") {
    connectTopic(msg.topic);
  } else if (msg.action === "removeTopic") {
    disconnectTopic(msg.topic);
  } else if (msg.action === "setServerUrl") {
    serverUrl = msg.url;
    reconnectAll();
  }
});

// Initialize on startup
browser.storage.local.get("topics").then((res) => {
  (res.topics || []).forEach(connectTopic);
});
