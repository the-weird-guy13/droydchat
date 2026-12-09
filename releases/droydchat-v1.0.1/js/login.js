const loginForm = document.querySelector(".auth-card");

async function login() {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const button = document.getElementById("loginBtn");

  button.disabled = true;
  try {
    const data = await DroydChat.request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
    localStorage.setItem("token", data.token);
    window.location.href = "dms.html";
  } catch (error) {
    alert(error.message);
  } finally {
    button.disabled = false;
  }
}

loginForm.addEventListener("submit", event => {
  event.preventDefault();
  login();
});