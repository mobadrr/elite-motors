const forgotPasswordForm = document.querySelector("#forgotPasswordForm");

if (forgotPasswordForm) {
  const authMessage = document.querySelector("#authMessage");
  const submitButton = forgotPasswordForm.querySelector('[type="submit"]');

  const showMessage = (message, type) => {
    authMessage.textContent = message;
    authMessage.className = `auth-message auth-message--${type}`;
    authMessage.hidden = false;
  };

  forgotPasswordForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.querySelector("#email").value.trim();

    submitButton.disabled = true;
    submitButton.textContent = "Sending...";
    authMessage.hidden = true;

    try {
      const response = await fetch("/api/v1/users/forgotPassword", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to send reset link.");
      }

      showMessage(
        data.message ||
          "If an account exists with this email, a reset link will be sent.",
        "success",
      );

      forgotPasswordForm.reset();
    } catch (error) {
      showMessage(error.message, "error");
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Send Reset Link";
    }
  });
}
