const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const backgroundSource = readFileSync(join(__dirname, "..", "background.js"), "utf8");

class FakeWebSocket {
  static instances = [];

  constructor(url) {
    this.url = url;
    FakeWebSocket.instances.push(this);
  }

  close() {}

  receive(data) {
    this.onmessage({ data: JSON.stringify(data) });
  }
}

async function loadBackground() {
  FakeWebSocket.instances = [];
  const notificationCalls = { create: [], clear: [] };
  let runtimeListener;

  const browser = {
    notifications: {
      create: (...args) => {
        notificationCalls.create.push(args);
        return Promise.resolve(args[0]);
      },
      clear: (id) => {
        notificationCalls.clear.push(id);
        return Promise.resolve(true);
      },
    },
    runtime: {
      getURL: (path) => `moz-extension://test/${path}`,
      onMessage: {
        addListener: (listener) => {
          runtimeListener = listener;
        },
      },
    },
    storage: {
      local: {
        get: async () => ({}),
      },
    },
  };

  vm.runInNewContext(backgroundSource, {
    browser,
    console,
    Date,
    JSON,
    Promise,
    Set,
    WebSocket: FakeWebSocket,
    setTimeout,
  });

  await Promise.resolve();
  runtimeListener({ action: "addTopic", topic: "agent-alerts" });

  return {
    calls: notificationCalls,
    socket: FakeWebSocket.instances[0],
  };
}

test("a sequenced message is cleared when ntfy sends message_clear", async () => {
  const { calls, socket } = await loadBackground();
  const sequenceId = "prompt-123";

  socket.receive({
    event: "message",
    id: "message-1",
    message: "Approval needed",
    sequence_id: sequenceId,
    time: Math.floor(Date.now() / 1000) + 1,
    topic: "agent-alerts",
  });
  socket.receive({
    event: "message_clear",
    id: "clear-1",
    sequence_id: sequenceId,
    time: Math.floor(Date.now() / 1000) + 2,
    topic: "agent-alerts",
  });

  assert.equal(calls.create.length, 1);
  assert.equal(calls.create[0][0], sequenceId);
  assert.equal(calls.create[0][1].message, "Approval needed");
  assert.deepEqual(calls.clear, [sequenceId]);
});

test("repeated updates for a sequence reuse one Firefox notification ID", async () => {
  const { calls, socket } = await loadBackground();
  const sequenceId = "prompt-456";

  for (const [id, message] of [
    ["message-1", "First state"],
    ["message-2", "Updated state"],
  ]) {
    socket.receive({
      event: "message",
      id,
      message,
      sequence_id: sequenceId,
      time: Math.floor(Date.now() / 1000) + 1,
      topic: "agent-alerts",
    });
  }

  assert.deepEqual(
    calls.create.map(([notificationId]) => notificationId),
    [sequenceId, sequenceId],
  );
});

test("an unsequenced message uses its ntfy message ID", async () => {
  const { calls, socket } = await loadBackground();

  socket.receive({
    event: "message",
    id: "message-789",
    message: "Build complete",
    time: Math.floor(Date.now() / 1000) + 1,
    topic: "agent-alerts",
  });

  assert.equal(calls.create[0][0], "message-789");
});
