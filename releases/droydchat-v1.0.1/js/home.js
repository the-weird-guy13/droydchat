if (!localStorage.getItem("token")) {
  window.location.href = "login.html";
}

async function loadHomeProfile() {
  try {
    const user = await DroydChat.request("/users/me");
    document.getElementById("username").textContent = user.username;
    if (user.avatar) {
      document.getElementById("profilePic").src = user.avatar;
    }
  } catch (error) {
    console.error(error);
  }
}

document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("token");
  window.location.href = "login.html";
});

loadHomeProfile();
