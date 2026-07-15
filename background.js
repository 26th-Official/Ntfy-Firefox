const startupTime = Math.floor(Date.now() / 1000);
const sockets = {};           // topic -> WebSocket
let activeTopics = new Set(); // topics user wants
let serverUrl = "https://ntfy.sh"; // default server

// Build full WebSocket URL for a topic
function wsUrl(topic) {
  return serverUrl.replace(/^http/, "ws") + `/${topic}/ws`;
}

function connectTopic(topic) {
  if (sockets[topic]) return; // already connected
  activeTopics.add(topic);

  const url = wsUrl(topic);
  console.log("Connecting to", url, "with server:", serverUrl);

  const ws = new WebSocket(url);
  sockets[topic] = ws;

  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      if (data.event === "message" && data.time > startupTime) {
        const notificationId = data.sequence_id || data.id;
        browser.notifications.create(notificationId, {
          type: "basic",
          iconUrl: browser.runtime.getURL("icons/icon.png"),
          title: data.topic || topic,
          message: data.message || ""
        });
      } else if (data.event === "message_clear" && data.sequence_id) {
        browser.notifications.clear(data.sequence_id);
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

// Initialize on startup - load server URL first, then connect to topics
async function initializeOnStartup() {
  try {
    // Load server URL first
    const serverData = await browser.storage.local.get("serverUrl");
    if (serverData.serverUrl) {
      serverUrl = serverData.serverUrl;
    }
    console.log("Initialized with server URL:", serverUrl);
    
    // Now load and connect to topics
    const topicsData = await browser.storage.local.get("topics");
    const topics = topicsData.topics || [];
    console.log("Connecting to", topics.length, "topics:", topics);
    topics.forEach(connectTopic);
  } catch (error) {
    console.error("Failed to initialize on startup:", error);
  }
}

// Start initialization
initializeOnStartup();
