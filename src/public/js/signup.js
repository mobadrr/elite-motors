const signupForm = document.querySelector("#signupForm");

if (signupForm) {
  const authMessage = document.querySelector("#authMessage");
  const submitButton = signupForm.querySelector('[type="submit"]');

  const showMessage = (message, type) => {
    authMessage.textContent = message;
    authMessage.className = `auth-message auth-message--${type}`;
    authMessage.hidden = false;
  };

  signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.querySelector("#name").value.trim();
    const email = document.querySelector("#email").value.trim();
    const password = document.querySelector("#password").value;
    const passwordConfirm = document.querySelector("#passwordConfirm").value;

    if (password !== passwordConfirm) {
      showMessage("Passwords do not match.", "error");
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Creating account...";
    authMessage.hidden = true;

    try {
      const response = await fetch("/api/v1/users/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          password,
          passwordConfirm,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
      }

      showMessage("Your account has been created successfully!", "success");

      setTimeout(() => {
        window.location.href = "/login";
      }, 3000);
    } catch (error) {
      showMessage(error.message, "error");

      submitButton.disabled = false;
      submitButton.textContent = "Create account";
    }
  });
}
