const slider = document.querySelector("[data-testimonials-slider]");

if (slider) {
  const track = slider.querySelector("[data-testimonials-track]");
  const controls = slider.querySelector("[data-testimonials-controls]");

  let currentIndex = 0;
  let autoPlay;

  // Create a testimonial card
  function createReviewCard(review) {
    const card = document.createElement("article");
    card.classList.add("testimonial-card");

    const header = document.createElement("div");
    header.classList.add("testimonial-header");

    const avatar = document.createElement("img");
    avatar.classList.add("testimonial-avatar");
    avatar.src = review.photo.startsWith("/")
      ? review.photo
      : `/img/users/${review.photo}`;
    avatar.alt = `${review.name}'s profile photo`;
    avatar.loading = "lazy";

    const client = document.createElement("div");
    client.classList.add("testimonial-client");

    const name = document.createElement("h3");
    name.textContent = review.name;

    const label = document.createElement("p");
    label.textContent = "Elite Motors Client";

    const quote = document.createElement("p");
    quote.classList.add("testimonial-quote");
    quote.textContent = review.review;

    client.append(name, label);
    header.append(avatar, client);
    card.append(header, quote);

    return card;
  }

  // Display the selected review
  function goToSlide(index, cards, dots) {
    currentIndex = index;

    track.style.transform = `translateX(-${index * 100}%)`;

    dots.forEach((dot, dotIndex) => {
      dot.classList.toggle(
        "testimonial-dot--active",
        dotIndex === currentIndex,
      );
    });
  }

  // Start the automatic slider
  function startAutoPlay(nextSlide, cards) {
    clearInterval(autoPlay);

    if (cards.length > 1 && !document.hidden) {
      autoPlay = setInterval(nextSlide, 3000);
    }
  }

  // Load reviews from the API
  async function loadReviews() {
    try {
      clearInterval(autoPlay);

      const response = await fetch("/api/v1/reviews");

      if (!response.ok) {
        throw new Error("Failed to load customer reviews.");
      }

      const data = await response.json();
      const reviews = data.data.reviews;

      track.innerHTML = "";
      controls.innerHTML = "";
      currentIndex = 0;

      if (reviews.length === 0) {
        track.textContent = "No customer reviews available yet.";
        return;
      }

      // Create and append review cards
      reviews.forEach((review) => {
        track.appendChild(createReviewCard(review));
      });

      const cards = Array.from(track.children);

      // Create navigation dots
      cards.forEach((_, index) => {
        const dot = document.createElement("button");

        dot.classList.add("testimonial-dot");
        dot.setAttribute("aria-label", `Go to review ${index + 1}`);

        dot.addEventListener("click", () => {
          goToSlide(index, cards, dots);
          startAutoPlay(nextSlide, cards);
        });

        controls.appendChild(dot);
      });

      const dots = Array.from(controls.children);

      // Move to the next review
      function nextSlide() {
        const nextIndex = (currentIndex + 1) % cards.length;
        goToSlide(nextIndex, cards, dots);
      }

      // Initialize slider
      goToSlide(0, cards, dots);
      startAutoPlay(nextSlide, cards);
    } catch (error) {
      console.error("Testimonials error:", error);
      track.textContent = "Unable to load customer reviews.";
    }
  }

  // Pause and resume autoplay when tab visibility changes
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      clearInterval(autoPlay);
    } else {
      loadReviews();
    }
  });

  // Make the function available to other scripts
  window.loadTestimonials = loadReviews;

  loadReviews();
}
