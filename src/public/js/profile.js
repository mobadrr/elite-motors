const profilePage = document.querySelector(".profile-page");

if (profilePage) {
  const profileName = document.querySelector("#profileName");
  const profileEmail = document.querySelector("#profileEmail");
  const profilePhotoInput = document.querySelector("#profilePhotoInput");
  const changePhotoButton = document.querySelector("#changePhotoButton");
  const saveProfileButton = document.querySelector("#saveProfileButton");
  const profileMessage = document.querySelector("#profileMessage");
  const adminDashboardLink = document.querySelector("[data-admin-only]");

  let selectedPhoto = null;
  let previewURL = null;

  // Display messages
  const showMessage = (element, message, type) => {
    element.textContent = message;
    element.className = `auth-message auth-message--${type}`;
    element.hidden = false;
  };

  // Display user information
  const displayUser = (user) => {
    document.querySelector("[data-profile-name]").textContent = user.name;
    document.querySelector("[data-profile-email]").textContent = user.email;

    // Show Admin Dashboard only for admin users
    if (adminDashboardLink) {
      adminDashboardLink.hidden = user.role !== "admin";
    }

    profileName.value = user.name;
    profileEmail.value = user.email;

    const photoURL = user.photo || "/img/users/default.jpg";

    document
      .querySelectorAll("[data-profile-avatar], [data-profile-photo]")
      .forEach((image) => {
        image.onload = () => {
          image.hidden = false;
        };

        image.onerror = () => {
          image.hidden = false;
          image.src = "/img/users/default.jpg";
        };

        image.src = photoURL;
      });
  };

  // Load profile information
  const loadProfile = async () => {
    try {
      const response = await fetch("/api/v1/users/me");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load profile.");
      }

      displayUser(data.data.user);
    } catch (error) {
      console.error("Error loading profile:", error);
      showMessage(profileMessage, error.message, "error");
    }
  };

  // Open file selector
  changePhotoButton.addEventListener("click", () => {
    profilePhotoInput.click();
  });

  // Preview selected photo
  profilePhotoInput.addEventListener("change", () => {
    const file = profilePhotoInput.files[0];

    if (!file) return;

    selectedPhoto = file;

    if (previewURL) {
      URL.revokeObjectURL(previewURL);
    }

    previewURL = URL.createObjectURL(file);

    document
      .querySelectorAll("[data-profile-avatar], [data-profile-photo]")
      .forEach((image) => {
        image.src = previewURL;
        image.hidden = false;
      });
  });

  // Update profile information
  saveProfileButton.addEventListener("click", async () => {
    const formData = new FormData();

    formData.append("name", profileName.value.trim());
    formData.append("email", profileEmail.value.trim());

    if (selectedPhoto) {
      formData.append("photo", selectedPhoto);
    }

    saveProfileButton.disabled = true;
    saveProfileButton.textContent = "Saving...";
    profileMessage.hidden = true;

    try {
      const response = await fetch("/api/v1/users/me", {
        method: "PATCH",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update profile.");
      }

      window.location.reload();
    } catch (error) {
      showMessage(profileMessage, error.message, "error");
    } finally {
      saveProfileButton.disabled = false;
      saveProfileButton.textContent = "Save changes";
    }
  });

  // Password fields
  const passwordForm = {
    currentPassword: document.querySelector("#currentPassword"),
    newPassword: document.querySelector("#newPassword"),
    confirmPassword: document.querySelector("#confirmPassword"),
  };

  const passwordMessage = document.querySelector("#passwordMessage");
  const updatePasswordButton = document.querySelector("#updatePasswordButton");

  // Update password
  updatePasswordButton.addEventListener("click", async () => {
    const currentPassword = passwordForm.currentPassword.value;
    const newPassword = passwordForm.newPassword.value;
    const passwordConfirm = passwordForm.confirmPassword.value;

    if (!currentPassword || !newPassword || !passwordConfirm) {
      showMessage(
        passwordMessage,
        "Please fill in all password fields.",
        "error",
      );
      return;
    }

    updatePasswordButton.disabled = true;
    updatePasswordButton.textContent = "Updating...";
    passwordMessage.hidden = true;

    try {
      const response = await fetch("/api/v1/users/updateMyPassword", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          passwordConfirm,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update password.");
      }

      passwordForm.currentPassword.value = "";
      passwordForm.newPassword.value = "";
      passwordForm.confirmPassword.value = "";

      showMessage(passwordMessage, "Password updated successfully.", "success");
    } catch (error) {
      showMessage(passwordMessage, error.message, "error");
    } finally {
      updatePasswordButton.disabled = false;
      updatePasswordButton.textContent = "Update password";
    }
  });

  loadProfile();
}
