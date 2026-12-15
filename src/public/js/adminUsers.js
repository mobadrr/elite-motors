const usersTable = document.querySelector("[data-users-list]");

if (usersTable) {
  const usersCount = document.querySelector("[data-users-count]");

  // Create a user row
  function createUserRow(user) {
    const row = document.createElement("tr");

    // User name
    const nameCell = document.createElement("td");
    nameCell.textContent = user.name || "—";

    // Email
    const emailCell = document.createElement("td");
    emailCell.textContent = user.email || "—";

    // Role
    const roleCell = document.createElement("td");

    const roleSelect = document.createElement("select");
    roleSelect.classList.add("admin-user-role");

    ["user", "admin"].forEach((role) => {
      const option = document.createElement("option");
      option.value = role;
      option.textContent = role.charAt(0).toUpperCase() + role.slice(1);
      option.selected = user.role === role;
      roleSelect.appendChild(option);
    });

    roleSelect.addEventListener("change", () => {
      updateUserRole(user._id, roleSelect.value, roleSelect);
    });

    roleCell.appendChild(roleSelect);

    // Joined date
    const dateCell = document.createElement("td");
    dateCell.textContent = user.createdAt
      ? new Date(user.createdAt).toLocaleDateString()
      : "—";

    // Actions
    const actionsCell = document.createElement("td");
    actionsCell.classList.add("admin-user-actions");

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.classList.add("admin-user-delete");
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => {
      deleteUser(user._id, row, deleteButton);
    });

    actionsCell.appendChild(deleteButton);

    row.append(nameCell, emailCell, roleCell, dateCell, actionsCell);

    return row;
  }

  // Load all users
  async function loadUsers() {
    try {
      usersTable.innerHTML = `
        <tr>
          <td class="admin-reviews-loading" colspan="5">
            Loading users...
          </td>
        </tr>
      `;

      const response = await fetch("/api/v1/admin/users");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load users.");
      }

      const users = data.data.users;

      usersTable.innerHTML = "";

      if (usersCount) {
        usersCount.textContent = users.length;
      }

      if (users.length === 0) {
        usersTable.innerHTML = `
          <tr>
            <td class="admin-reviews-loading" colspan="5">
              No users available.
            </td>
          </tr>
        `;
        return;
      }

      users.forEach((user) => {
        usersTable.appendChild(createUserRow(user));
      });
    } catch (error) {
      console.error("Users error:", error);

      usersTable.innerHTML = `
        <tr>
          <td class="admin-reviews-loading" colspan="5">
            Unable to load users.
          </td>
        </tr>
      `;
    }
  }

  // Update user role
  async function updateUserRole(id, role, select) {
    const previousRole = select.dataset.previousRole || select.value;

    try {
      select.disabled = true;

      const response = await fetch(`/api/v1/admin/users/${id}/role`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ role }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update user role.");
      }

      select.dataset.previousRole = role;
    } catch (error) {
      console.error("Update user role error:", error);
      alert(error.message);
      select.value = previousRole;
    } finally {
      select.disabled = false;
    }
  }

  // Delete a user
  async function deleteUser(id, row, button) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this user? Their reviews will also be deleted.",
    );

    if (!confirmed) return;

    try {
      button.disabled = true;

      const response = await fetch(`/api/v1/admin/users/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Unable to delete user.");
      }

      row.remove();

      const currentCount = Number(usersCount.textContent);
      usersCount.textContent = Math.max(0, currentCount - 1);

      if (!usersTable.querySelector("tr")) {
        usersTable.innerHTML = `
          <tr>
            <td class="admin-reviews-loading" colspan="5">
              No users available.
            </td>
          </tr>
        `;
      }
    } catch (error) {
      console.error("Delete user error:", error);
      alert(error.message);
      button.disabled = false;
    }
  }

  loadUsers();
}
