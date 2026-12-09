(() => {
  const frontendDevPorts = ["5500", "5501", "5173", "8080"];
  const servedByBackend = window.location.protocol.startsWith("http") &&
    !frontendDevPorts.includes(window.location.port);
  const API_BASE = window.DROYDCHAT_API ||
    (servedByBackend ? window.location.origin : "http://localhost:3001");

  window.DroydChat = {
    apiBase: `${API_BASE}/api`,
    socketUrl: API_BASE,
    async request(path, options = {}) {
      const token = localStorage.getItem("token");
      const headers = new Headers(options.headers || {});
      if (token) headers.set("Authorization", `Bearer ${token}`);
      if (options.body && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
      }

      let response;
      try {
        response = await fetch(`${this.apiBase}${path}`, {
          ...options,
          headers
        });
      } catch (error) {
        throw new Error(
          `Cannot reach the server at ${this.apiBase}. Start the backend and check the API URL.`
        );
      }
      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error(
          `The server returned a non-JSON response (HTTP ${response.status}). Check the backend logs.`
        );
      }

      let data;
      try {
        data = await response.json();
      } catch (error) {
        throw new Error(`The server returned invalid JSON (HTTP ${response.status}).`);
      }
      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem("token");
          if (!window.location.pathname.endsWith("login.html")) {
            window.location.href = "login.html";
          }
        }
        throw new Error(data.error || `Request failed (${response.status})`);
      }
      return data;
    }
  };
})();