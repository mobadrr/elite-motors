const reviewDialog = document.querySelector("[data-review-dialog]");

if (reviewDialog) {
  const openReviewButton = document.querySelector("[data-review-open]");
  const closeReviewButton = document.querySelector("[data-review-close]");
  const reviewForm = document.querySelector("[data-review-form]");
  const reviewMessage = document.querySelector("[data-review-message]");
  const submitButton = document.querySelector("[data-review-submit]");
  const reviewTextarea = reviewForm.querySelector("textarea");

  // Open review dialog
  openReviewButton.addEventListener("click", () => {
    reviewDialog.showModal();
  });

  // Close review dialog
  closeReviewButton.addEventListener("click", () => {
    reviewDialog.close();
  });

  // Close dialog when clicking outside
  reviewDialog.addEventListener("click", (event) => {
    if (event.target === reviewDialog) {
      reviewDialog.close();
    }
  });

  // Display feedback messages
  function showMessage(message, type) {
    reviewMessage.textContent = message;
    reviewMessage.className = `auth-message auth-message--${type}`;
    reviewMessage.hidden = false;
  }

  // Submit review
  reviewForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const review = reviewTextarea.value.trim();

    if (!review) {
      showMessage("Please write your review first.", "error");
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";
    reviewMessage.hidden = true;

    try {
      const response = await fetch("/api/v1/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ review }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to submit your review.");
      }

      reviewForm.reset();

      showMessage("Your review has been submitted successfully!", "success");

      // Reload testimonials after successful submission
      if (typeof window.loadTestimonials === "function") {
        await window.loadTestimonials();
      } else {
        window.location.reload();
        return;
      }

      setTimeout(() => {
        reviewDialog.close();
        reviewMessage.hidden = true;
      }, 1500);
    } catch (error) {
      showMessage(error.message, "error");
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Submit Review";
    }
  });
}
