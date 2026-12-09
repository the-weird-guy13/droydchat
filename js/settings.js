(() => {
  const themeCookie = "droydchat_theme";
  const cookieMaxAge = 60 * 60 * 24 * 365;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";

  function readCookie(name) {
    const cookie = document.cookie
      .split(";")
      .map(value => value.trim())
      .find(value => value.startsWith(`${name}=`));

    if (!cookie) return null;
    try {
      return decodeURIComponent(cookie.slice(name.length + 1));
    } catch (error) {
      return null;
    }
  }

  function writeCookie(name, value) {
    document.cookie = `${name}=${encodeURIComponent(value)}; Max-Age=${cookieMaxAge}; Path=/; SameSite=Lax${secure}`;
  }

  function removeCookie(name) {
    document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax${secure}`;
  }

  const savedTheme = readCookie(themeCookie) || sessionStorage.getItem("droydchat_theme_session");
  let theme = savedTheme === "light" ? "light" : "dark";
  document.documentElement.dataset.theme = theme;
  writeCookie(themeCookie, theme);
  removeCookie("droydchat_cookie_consent");
  sessionStorage.removeItem("droydchat_theme_session");
  sessionStorage.removeItem("droydchat_cookie_choice");

  function updateThemeStatus() {
    const status = document.getElementById("themeStatus");
    if (status) {
      status.textContent = `Your preferences are saved.`;
    }
  }

  function initialize() {
    const toggle = document.getElementById("darkModeToggle");
    if (toggle) {
      toggle.checked = theme === "dark";
      toggle.addEventListener("change", () => {
        theme = toggle.checked ? "dark" : "light";
        document.documentElement.dataset.theme = theme;
        writeCookie(themeCookie, theme);
        updateThemeStatus();
      });
    }

    updateThemeStatus();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize, { once: true });
  } else {
    initialize();
  }
})();
