const resetPasswordForm = document.querySelector("#resetPasswordForm");

if (resetPasswordForm) {
  const authMessage = document.querySelector("#authMessage");
  const submitButton = resetPasswordForm.querySelector('[type="submit"]');

  const showMessage = (message, type) => {
    authMessage.textContent = message;
    authMessage.className = `auth-message auth-message--${type}`;
    authMessage.hidden = false;
  };

  resetPasswordForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const token = document.querySelector("#resetToken").value;
    const password = document.querySelector("#password").value;
    const passwordConfirm = document.querySelector("#passwordConfirm").value;

    if (password !== passwordConfirm) {
      showMessage("Passwords do not match.", "error");
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Resetting...";
    authMessage.hidden = true;

    try {
      const response = await fetch(`/api/v1/users/resetPassword/${token}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ password, passwordConfirm }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to reset your password.");
      }

      showMessage("Password reset successfully! Redirecting...", "success");

      setTimeout(() => {
        window.location.href = "/login";
      }, 1500);
    } catch (error) {
      showMessage(error.message, "error");
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Reset Password";
    }
  });
}
