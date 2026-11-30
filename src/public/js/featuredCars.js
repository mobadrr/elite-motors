const featuredCarsContainer = document.querySelector("[data-featured-cars]");

if (featuredCarsContainer) {
  const createCarCard = (car) => {
    const card = document.createElement("article");
    card.classList.add("vehicle-card");
    card.style.cursor = "pointer";

    card.addEventListener("click", () => {
      window.location.href = `/cars/${car._id}`;
    });

    const imageLink = document.createElement("div");
    imageLink.classList.add("vehicle-image-link");

    const image = document.createElement("img");
    image.classList.add("vehicle-image");
    image.src =
      car.images?.[0] ||
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80";
    image.alt = car.name || "Featured car";
    image.loading = "lazy";

    image.addEventListener(
      "error",
      () => {
        image.src =
          "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80";
      },
      { once: true },
    );

    imageLink.appendChild(image);

    const meta = document.createElement("div");
    meta.classList.add("vehicle-meta");

    const details = document.createElement("div");

    const type = document.createElement("p");
    type.classList.add("vehicle-type");
    type.textContent = `${car.condition || "PRE-OWNED"}${car.year ? ` · ${car.year}` : ""}`;

    const name = document.createElement("h3");
    name.textContent = car.name || "Unnamed car";

    details.append(type, name);
    meta.appendChild(details);
    card.append(imageLink, meta);

    return card;
  };

  const loadFeaturedCars = async () => {
    try {
      const response = await fetch("/api/v1/cars");

      if (!response.ok) {
        throw new Error("Failed to load cars");
      }

      const data = await response.json();

      const cars = data.data.cars;

      const latestCars = cars
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 3);

      featuredCarsContainer.innerHTML = "";

      if (latestCars.length === 0) {
        featuredCarsContainer.textContent = "No cars available at the moment.";
        return;
      }

      latestCars.forEach((car) => {
        featuredCarsContainer.appendChild(createCarCard(car));
      });
    } catch (error) {
      console.error("Featured cars error:", error);

      featuredCarsContainer.innerHTML = "";

      const message = document.createElement("p");
      message.textContent = "Unable to load our latest cars.";

      featuredCarsContainer.appendChild(message);
    }
  };

  loadFeaturedCars();
}
