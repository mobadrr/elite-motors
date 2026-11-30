const reviewsTable = document.querySelector("[data-reviews-list]");

if (reviewsTable) {
  const reviewsCount = document.querySelector("[data-reviews-count]");

  // Create a review row
  function createReviewRow(review) {
    const row = document.createElement("tr");

    // Customer
    const customerCell = document.createElement("td");

    const customer = document.createElement("div");
    customer.classList.add("admin-review-customer");

    const avatar = document.createElement("img");
    avatar.classList.add("admin-review-avatar");

    const photo = review.photo || "default.jpg";

    avatar.src = photo.startsWith("/") ? photo : `/img/users/${photo}`;

    avatar.alt = `${review.name}'s profile photo`;
    avatar.loading = "lazy";

    avatar.addEventListener(
      "error",
      () => {
        avatar.src = "/img/users/default.jpg";
      },
      { once: true },
    );

    const customerInfo = document.createElement("div");
    customerInfo.classList.add("admin-review-customer-info");

    const name = document.createElement("p");
    name.classList.add("admin-review-name");
    name.textContent = review.name;

    const label = document.createElement("p");
    label.classList.add("admin-review-label");
    label.textContent = "Elite Motors Client";

    customerInfo.append(name, label);
    customer.append(avatar, customerInfo);
    customerCell.appendChild(customer);

    // Review text
    const reviewCell = document.createElement("td");

    const reviewText = document.createElement("p");
    reviewText.classList.add("admin-review-text");
    reviewText.textContent = review.review;

    reviewCell.appendChild(reviewText);

    // Date
    const dateCell = document.createElement("td");
    dateCell.classList.add("admin-review-date");

    dateCell.textContent = review.createdAt
      ? new Date(review.createdAt).toLocaleDateString()
      : "—";

    // Delete action
    const actionsCell = document.createElement("td");
    actionsCell.classList.add("admin-review-actions");

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.classList.add("admin-review-delete");
    deleteButton.setAttribute("aria-label", "Delete review");
    deleteButton.title = "Delete review";

    deleteButton.innerHTML = `
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M3 6h18"></path>
        <path d="M8 6V4h8v2"></path>
        <path d="m19 6-1 14H6L5 6"></path>
        <path d="M10 11v5"></path>
        <path d="M14 11v5"></path>
      </svg>
    `;

    deleteButton.addEventListener("click", () => {
      deleteReview(review._id, row, deleteButton);
    });

    actionsCell.appendChild(deleteButton);

    row.append(customerCell, reviewCell, dateCell, actionsCell);

    return row;
  }

  // Load all reviews
  async function loadReviews() {
    try {
      reviewsTable.innerHTML = `
        <tr>
          <td class="admin-reviews-loading" colspan="4">
            Loading reviews...
          </td>
        </tr>
      `;

      const response = await fetch("/api/v1/reviews/admin");

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load reviews.");
      }

      const reviews = data.data.reviews;

      reviewsTable.innerHTML = "";

      if (reviewsCount) {
        reviewsCount.textContent = reviews.length;
      }

      if (reviews.length === 0) {
        reviewsTable.innerHTML = `
          <tr>
            <td class="admin-reviews-loading" colspan="4">
              No customer reviews available.
            </td>
          </tr>
        `;
        return;
      }

      reviews.forEach((review) => {
        reviewsTable.appendChild(createReviewRow(review));
      });
    } catch (error) {
      console.error("Reviews error:", error);

      reviewsTable.innerHTML = `
        <tr>
          <td class="admin-reviews-loading" colspan="4">
            Unable to load customer reviews.
          </td>
        </tr>
      `;
    }
  }

  // Delete a review
  async function deleteReview(id, row, button) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this review?",
    );

    if (!confirmed) return;

    try {
      button.disabled = true;

      const response = await fetch(`/api/v1/reviews/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Unable to delete review.");
      }

      row.remove();

      const currentCount = Number(reviewsCount.textContent);
      reviewsCount.textContent = Math.max(0, currentCount - 1);

      if (!reviewsTable.querySelector("tr")) {
        reviewsTable.innerHTML = `
          <tr>
            <td class="admin-reviews-loading" colspan="4">
              No customer reviews available.
            </td>
          </tr>
        `;
      }
    } catch (error) {
      console.error("Delete review error:", error);
      alert(error.message);
      button.disabled = false;
    }
  }

  loadReviews();
}
