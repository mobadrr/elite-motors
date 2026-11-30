const headerActions = document.querySelector("#headerActions");

if (headerActions) {
  const guestActions = headerActions.querySelector("[data-guest-actions]");
  const userActions = headerActions.querySelector("[data-user-actions]");
  const userPhoto = headerActions.querySelector("[data-user-photo]");
  const userName = headerActions.querySelector("[data-user-name]");
  const logoutButton = headerActions.querySelector("[data-logout]");

  // Elements visible only to authenticated users
  const authOnlyElements = document.querySelectorAll("[data-auth-only]");

  const showGuestActions = () => {
    guestActions.hidden = false;
    userActions.hidden = true;

    authOnlyElements.forEach((element) => {
      element.hidden = true;
    });
  };

  const showUserActions = (user) => {
    guestActions.hidden = true;
    userActions.hidden = false;

    userName.textContent = user.name;
    userPhoto.src = user.photo || "/img/users/default.jpg";
    userPhoto.alt = `${user.name}'s profile photo`;

    authOnlyElements.forEach((element) => {
      element.hidden = false;
    });
  };

  const checkAuthStatus = async () => {
    try {
      const response = await fetch("/api/v1/users/me");
      const data = await response.json();

      if (!response.ok) {
        showGuestActions();
        return;
      }

      showUserActions(data.data.user);
    } catch (error) {
      showGuestActions();
    }
  };

  logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;
    logoutButton.textContent = "Logging out...";

    try {
      const response = await fetch("/api/v1/users/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Logout failed.");
      }

      window.location.href = "/";
    } catch (error) {
      logoutButton.disabled = false;
      logoutButton.textContent = "Logout";
      alert("Unable to log out. Please try again.");
    }
  });

  checkAuthStatus();
}
