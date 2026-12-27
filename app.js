
const $ = (id) => document.getElementById(id);

const STORAGE_KEY = "Vyra-chat-history-v1";

let chats = loadChats();
let activeChatId = chats[0]?.id || null;
let isSending = false;

function loadChats() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveChats() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
}

function currentChat() {
  return chats.find(chat => chat.id === activeChatId);
}

function makeChat() {
  const chat = {
    id: crypto.randomUUID(),
    title: "New chat",
    messages: [],
    updatedAt: Date.now()
  };

  chats.unshift(chat);
  activeChatId = chat.id;
  saveChats();
  render();
}

function renderHistory() {
  const history = $("historyList");
  history.innerHTML = "";

  const query = $("chatSearch").value.trim().toLowerCase();

  const filteredChats = chats.filter(chat =>
    chat.title.toLowerCase().includes(query)
  );

  filteredChats.forEach(chat => {
    const item = document.createElement("button");

    item.className = "history-item" +
      (chat.id === activeChatId ? " active" : "");

    const title = document.createElement("span");
    title.textContent = chat.title;

    const del = document.createElement("span");
    del.className = "delete-chat";
    del.textContent = "×";
    del.title = "Delete chat";

    del.addEventListener("click", event => {
      event.stopPropagation();

      chats = chats.filter(c => c.id !== chat.id);

      if (activeChatId === chat.id) {
        activeChatId = chats[0]?.id || null;
      }

      saveChats();
      render();
    });

    item.append(title, del);

    item.addEventListener("click", () => {
      activeChatId = chat.id;
      render();
      closeSidebar();
    });

    history.append(item);
  });
}

function renderMessages() {
  const container = $("messages");
  container.innerHTML = "";

  const chat = currentChat();
  const hasMessages = Boolean(chat?.messages.length);

  $("welcome").hidden = hasMessages;

  if (!chat) return;

  chat.messages.forEach(message => {
    const row = document.createElement("article");
    row.className = `message ${message.role}`;

    const avatar = document.createElement("div");
    avatar.className = "message-avatar";
    avatar.textContent = message.role === "user" ? "Y" : "V";

    const content = document.createElement("div");
    content.className = "message-content";

    message.content.split("\n").forEach(line => {
      const p = document.createElement("p");
      p.textContent = line || " ";
      content.append(p);
    });

    row.append(avatar, content);
    container.append(row);
  });

  if (isSending) {
    const typing = document.createElement("div");
    typing.className = "typing";
    typing.innerHTML = "<i></i><i></i><i></i>";
    container.append(typing);
  }

  $("chatArea").scrollTop = $("chatArea").scrollHeight;
}

function render() {
  renderHistory();
  renderMessages();
}

// SIDEBAR CONTROLS

function closeSidebar() {
  $("sidebar").classList.remove("open");
  $("scrim").classList.remove("show");
}

function toggleSidebar() {
  const isMobile = window.matchMedia("(max-width: 700px)").matches;

  if (isMobile) {
    $("sidebar").classList.toggle("open");
    $("scrim").classList.toggle("show");
  } else {
    $("sidebar").classList.toggle("collapsed");
  }
}

// CHAT MESSAGE FUNCTION

async function sendMessage(text) {
  const content = text.trim();

  if (!content || isSending) return;

  if (!currentChat()) makeChat();

  const chat = currentChat();

  chat.messages.push({
    role: "user",
    content
  });

  if (chat.title === "New chat") {
    chat.title = content.slice(0, 34) +
      (content.length > 34 ? "…" : "");
  }

  chat.updatedAt = Date.now();
  saveChats();

  $("messageInput").value = "";
  resizeInput();

  isSending = true;
  render();

  $("sendButton").disabled = true;

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messages: chat.messages.map(m => ({
          role: m.role,
          content: m.content
        }))
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.detail || `Request failed (${response.status})`
      );
    }

    chat.messages.push({
      role: "assistant",
      content: data.reply
    });

  } catch (error) {
    chat.messages.push({
      role: "assistant",
      content:
        `Sorry, I couldn't get a response. ${error.message}\n\n` +
        "Check that FastAPI and Ollama are running."
    });

  } finally {
    isSending = false;
    $("sendButton").disabled = false;

    chat.updatedAt = Date.now();
    saveChats();
    render();
  }
}

// INPUT CONTROLS

function resizeInput() {
  const input = $("messageInput");

  input.style.height = "auto";
  input.style.height =
    Math.min(input.scrollHeight, 180) + "px";
}

$("chatForm").addEventListener("submit", event => {
  event.preventDefault();
  sendMessage($("messageInput").value);
});

$("messageInput").addEventListener("input", resizeInput);

$("messageInput").addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    $("chatForm").requestSubmit();
  }
});

// BUTTON EVENTS

$("newChat").addEventListener("click", () => {
  makeChat();
  closeSidebar();
});

$("themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("light");

  localStorage.setItem(
    "nova-theme",
    document.body.classList.contains("light")
      ? "light"
      : "dark"
  );
});

$("openSidebar").addEventListener("click", toggleSidebar);

$("closeSidebar").addEventListener("click", closeSidebar);

$("scrim").addEventListener("click", closeSidebar);

// REFRESH BUTTON

$("refreshPage")?.addEventListener("click", () => {
  window.location.reload();
});

// SUGGESTIONS

document.querySelectorAll(".suggestion").forEach(button => {
  button.addEventListener("click", () => {
    sendMessage(button.dataset.prompt);
  });
});

// INITIAL SETTINGS

if (localStorage.getItem("nova-theme") === "light") {
  document.body.classList.add("light");
}

// Search chat history
$("chatSearch").addEventListener("input", renderHistory);

// Vyra logo acts as refresh button
$("brandRefresh").addEventListener("click", () => {
    const logo = $("vyraLogo");

    logo.classList.remove("spinning");

    // Restart animation
    void logo.offsetWidth;

    logo.classList.add("spinning");

    // Reload after animation
    setTimeout(() => {
        window.location.reload();
    }, 900);
});

if (!activeChatId) {
  makeChat();
} else {
  render();
}
