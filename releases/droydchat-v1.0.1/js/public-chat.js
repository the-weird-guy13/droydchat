const token = localStorage.getItem("token");
if (!token) window.location.href = "login.html";

const messagesDiv = document.getElementById("messages");
const msgBox = document.getElementById("msgBox");
let myUser = null;
let socket = null;

async function loadMe() {
  try {
    myUser = await DroydChat.request("/users/me");
    document.getElementById("username").textContent = myUser.username;
    if (myUser.avatar) document.getElementById("profilePic").src = myUser.avatar;
  } catch (error) {
    console.error(error);
  }
}

function loadSocket() {
  return new Promise((resolve, reject) => {
    if (window.io) return resolve(window.io);
    const script = document.createElement("script");
    script.src = `${DroydChat.socketUrl}/socket.io/socket.io.js`;
    script.onload = () => resolve(window.io);
    script.onerror = () => reject(new Error("Could not load public chat"));
    document.head.appendChild(script);
  });
}

function appendMessage(message) {
  const emptyState = messagesDiv.querySelector(".empty-state");
  if (emptyState) emptyState.remove();

  const row = document.createElement("div");
  row.className = `message ${myUser && message.senderId === myUser.id ? "mine" : "theirs"}`;

  const sender = document.createElement("strong");
  sender.textContent = message.username + ": ";
  row.appendChild(sender);
  row.appendChild(document.createTextNode(message.content));
  messagesDiv.appendChild(row);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

loadSocket().then(ioClient => {
  socket = ioClient(DroydChat.socketUrl, { auth: { token } });
  socket.on("public-message", appendMessage);
}).catch(error => {
  console.error(error);
  alert(error.message);
});

document.getElementById("input").addEventListener("submit", event => {
  event.preventDefault();
  const content = msgBox.value.trim();
  if (!content || !socket) return;
  socket.emit("public-message", content);
  msgBox.value = "";
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("token");
  if (socket) socket.disconnect();
  window.location.href = "login.html";
});

loadMe();
