const loginForm = document.querySelector("#loginForm");

if (loginForm) {
  const authMessage = document.querySelector("#authMessage");
  const submitButton = loginForm.querySelector('[type="submit"]');

  const showMessage = (message, type) => {
    authMessage.textContent = message;
    authMessage.className = `auth-message auth-message--${type}`;
    authMessage.hidden = false;
  };

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.querySelector("#email").value.trim();
    const password = document.querySelector("#password").value;

    submitButton.disabled = true;
    submitButton.textContent = "Signing in...";
    authMessage.hidden = true;

    try {
      const response = await fetch("/api/v1/users/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to sign in.");
      }

      showMessage("Welcome back! Redirecting...", "success");

      setTimeout(() => {
        window.location.href = "/";
      }, 1500);
    } catch (error) {
      showMessage(error.message, "error");

      submitButton.disabled = false;
      submitButton.textContent = "Sign in";
    }
  });
}
