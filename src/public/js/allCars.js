const allCarsContainer = document.querySelector("[data-all-cars]");
const inventoryCount = document.querySelector("[data-inventory-count]");

if (allCarsContainer) {
  const createCarCard = (car) => {
    const card = document.createElement("article");
    card.classList.add("all-car-card");

    const imageLink = document.createElement("a");
    imageLink.classList.add("all-car-image");
    imageLink.href = `/cars/${car._id}`;

    const image = document.createElement("img");
    image.src =
      car.images?.[0] ||
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=85";
    image.alt = car.name || "Car";
    image.loading = "lazy";

    image.addEventListener(
      "error",
      () => {
        image.src =
          "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=85";
      },
      { once: true },
    );

    const category = document.createElement("span");
    category.classList.add("all-car-category");
    category.textContent = car.condition || "Pre-Owned";

    imageLink.append(image, category);

    const info = document.createElement("div");
    info.classList.add("all-car-info");

    const type = document.createElement("p");
    type.classList.add("all-car-type");
    type.textContent = `${car.brand || ""} ${car.model || ""}`.trim();

    const name = document.createElement("h3");
    name.textContent = car.name || "Unnamed Car";

    const specs = document.createElement("div");
    specs.classList.add("all-car-specs");

    const year = document.createElement("span");
    year.textContent = car.year || "—";

    const transmission = document.createElement("span");
    transmission.textContent = car.transmission || "—";

    const fuelType = document.createElement("span");
    fuelType.textContent = car.fuelType || "—";

    specs.append(year, transmission, fuelType);

    const footer = document.createElement("div");
    footer.classList.add("all-car-footer");

    const price = document.createElement("span");
    price.textContent = `${Number(car.price).toLocaleString("en-US")} EGP`;

    const detailsLink = document.createElement("a");
    detailsLink.href = `/cars/${car._id}`;
    detailsLink.textContent = "View Details ↗";

    footer.append(price, detailsLink);
    info.append(type, name, specs, footer);
    card.append(imageLink, info);

    return card;
  };

  const loadAllCars = async () => {
    try {
      const response = await fetch("/api/v1/cars");

      if (!response.ok) {
        throw new Error("Failed to load cars");
      }

      const data = await response.json();
      const cars = data.data.cars;

      allCarsContainer.innerHTML = "";

      if (inventoryCount) {
        inventoryCount.textContent = `${String(cars.length).padStart(2, "0")} VEHICLES`;
      }

      if (cars.length === 0) {
        allCarsContainer.textContent = "No vehicles available at the moment.";
        return;
      }

      cars.forEach((car) => {
        allCarsContainer.appendChild(createCarCard(car));
      });
    } catch (error) {
      console.error("All cars error:", error);

      allCarsContainer.innerHTML = "";

      const message = document.createElement("p");
      message.textContent = "Unable to load our collection.";

      allCarsContainer.appendChild(message);

      if (inventoryCount) {
        inventoryCount.textContent = "0 VEHICLES";
      }
    }
  };

  loadAllCars();
}
