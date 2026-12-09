const token = localStorage.getItem("token");
if (!token) window.location.href = "login.html";

const conversationList = document.getElementById("conversationList");
const messagesDiv = document.getElementById("messages");
const header = document.getElementById("chatHeader");
const msgBox = document.getElementById("msgBox");
const dmModal = document.getElementById("dmModal");

let myUser = null;
let activeConversation = null;
let activeUser = null;
const onlineUsers = new Set();

let socket = null;

function loadSocket() {
  return new Promise((resolve, reject) => {
    if (window.io) return resolve(window.io);
    const script = document.createElement("script");
    script.src = `${DroydChat.socketUrl}/socket.io/socket.io.js`;
    script.onload = () => resolve(window.io);
    script.onerror = () => reject(new Error("Could not load real-time messaging"));
    document.head.appendChild(script);
  });
}

loadSocket().then(ioClient => {
  socket = ioClient(DroydChat.socketUrl, {
    auth: { token }
  });

  socket.on("connect_error", () => {
    console.warn("Real-time connection unavailable");
  });

  socket.on("user-online", userId => {
    onlineUsers.add(Number(userId));
    loadSidebar();
  });

  socket.on("user-offline", userId => {
    onlineUsers.delete(Number(userId));
    loadSidebar();
  });

  socket.on("receive-message", payload => {
    if (activeConversation === payload.conversationId &&
        payload.senderId === activeUser) {
      addMessage(payload.message);
    }
  });
}).catch(error => console.error(error));

async function loadMe() {
  try {
    myUser = await DroydChat.request("/users/me");
    document.getElementById("username").textContent = myUser.username;
    if (myUser.avatar) {
      document.getElementById("profilePic").src = myUser.avatar;
    }
  } catch (error) {
    return;
  }
  await loadSidebar();
}

async function loadSidebar() {
  try {
    const conversations = await DroydChat.request("/conversations/sidebar");
    conversationList.innerHTML = "";

    conversations.forEach(conversation => {
      const item = document.createElement("button");
      item.type = "button";
      item.className = "conversation";
      item.dataset.user = String(conversation.user_id);
      item.dataset.conversation = String(conversation.id);

      if (onlineUsers.has(Number(conversation.user_id))) {
        const dot = document.createElement("span");
        dot.className = "online-dot";
        item.appendChild(dot);
      }
      item.appendChild(document.createTextNode(conversation.username));
      item.onclick = () => openConversation(conversation, item);
      conversationList.appendChild(item);
    });
    return conversations;
  } catch (error) {
    console.error(error);
    return [];
  }
}

async function openConversation(conversation, selectedItem) {
  activeConversation = Number(conversation.id);
  activeUser = Number(conversation.user_id);
  header.textContent = conversation.username;

  document.querySelectorAll(".conversation")
    .forEach(item => item.classList.remove("active"));
  if (selectedItem) selectedItem.classList.add("active");

  try {
    const messages = await DroydChat.request(`/messages/${activeConversation}`);
    messagesDiv.innerHTML = "";
    messages.forEach(addMessage);
  } catch (error) {
    messagesDiv.textContent = error.message;
  }
}

function addMessage(message) {
  const item = document.createElement("div");
  item.className = message.sender_id === myUser.id ? "message mine" : "message theirs";
  item.textContent = message.content;
  messagesDiv.appendChild(item);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

async function sendMessage() {
  const content = msgBox.value.trim();
  if (!activeUser || !content) return;

  const sendButton = document.getElementById("sendBtn");
  sendButton.disabled = true;
  try {
    const result = await DroydChat.request("/messages", {
      method: "POST",
      body: JSON.stringify({ receiverId: activeUser, content })
    });
    addMessage(result.message);
    msgBox.value = "";
  } catch (error) {
    alert(error.message);
  } finally {
    sendButton.disabled = false;
  }
}

async function searchUsers() {
  const query = document.getElementById("userSearch").value.trim();
  const results = document.getElementById("searchResults");
  results.innerHTML = "";

  try {
    const users = await DroydChat.request(`/users/search?q=${encodeURIComponent(query)}`);
    if (!users.length) {
      results.textContent = "No users found";
      return;
    }
    users.forEach(user => {
      const item = document.createElement("button");
      item.type = "button";
      item.className = "search-result";
      item.textContent = user.username;
      item.onclick = () => startDM(user);
      results.appendChild(item);
    });
  } catch (error) {
    results.textContent = error.message;
  }
}

async function startDM(user) {
  try {
    await DroydChat.request("/conversations", {
      method: "POST",
      body: JSON.stringify({ userId: user.id })
    });
    closeModal();
    const conversations = await loadSidebar();
    const conversation = conversations.find(item => Number(item.user_id) === Number(user.id));
    if (conversation) {
      const selectedItem = conversationList.querySelector(
        `[data-conversation="${conversation.id}"]`
      );
      await openConversation(conversation, selectedItem);
    }
  } catch (error) {
    alert(error.message);
  }
}

function openModal() {
  dmModal.classList.add("show");
  dmModal.setAttribute("aria-hidden", "false");
  document.getElementById("userSearch").focus();
}

function closeModal() {
  dmModal.classList.remove("show");
  dmModal.setAttribute("aria-hidden", "true");
  document.getElementById("searchResults").innerHTML = "";
  document.getElementById("userSearch").value = "";
}

document.getElementById("addDmBtn").onclick = openModal;
document.getElementById("closeDmModal").onclick = closeModal;
document.getElementById("searchUserBtn").onclick = searchUsers;
document.getElementById("input").addEventListener("submit", event => {
  event.preventDefault();
  sendMessage();
});
document.getElementById("logoutBtn").onclick = () => {
  localStorage.removeItem("token");
  if (socket) socket.disconnect();
  window.location.href = "login.html";
};
document.getElementById("userSearch").addEventListener("keydown", event => {
  if (event.key === "Enter") searchUsers();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && dmModal.classList.contains("show")) closeModal();
});

loadMe();
