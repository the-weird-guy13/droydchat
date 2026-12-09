const registerForm = document.querySelector(".auth-card");

async function register() {
  const username = document.getElementById("username").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const button = document.getElementById("registerBtn");

  button.disabled = true;
  try {
    await DroydChat.request("/auth/register", {
      method: "POST",
      body: JSON.stringify({ username, email, password })
    });
    window.location.href = "login.html";
  } catch (error) {
    alert(error.message);
  } finally {
    button.disabled = false;
  }
}

registerForm.addEventListener("submit", event => {
  event.preventDefault();
  register();
});