const adminCarsPage = document.querySelector(".admin-cars-grid");

if (adminCarsPage) {
  const carsList = document.querySelector("[data-cars-list]");
  const carsCount = document.querySelector("[data-cars-count]");
  const carsWrapper = document.querySelector(".admin-cars-grid-wrapper");

  const imagesModal = document.querySelector("[data-images-modal]");
  const currentImagesContainer = document.querySelector(
    "[data-current-images]",
  );
  const closeImagesButtons = document.querySelectorAll("[data-close-images]");
  const addCarImagesForm = document.querySelector("#addCarImagesForm");
  const newCarImagesInput = document.querySelector("#newCarImages");

  // Add Car Elements
  const addCarModal = document.querySelector("[data-add-car-modal]");
  const addCarButton = document.querySelector("[data-add-car]");
  const closeAddCarButtons = document.querySelectorAll("[data-close-add-car]");
  const addCarForm = document.querySelector("#addCarForm");

  let allCars = [];
  let currentPage = 1;
  const carsPerPage = 3;
  let selectedCarId = null;

  const formatPrice = (price) => new Intl.NumberFormat("en-US").format(price);

  const formatMileage = (mileage) =>
    new Intl.NumberFormat("en-US").format(mileage);

  // Show Notification
  const showNotification = (message, type = "success") => {
    const notification = document.createElement("div");

    notification.className = `admin-notification admin-notification--${type}`;
    notification.textContent = message;

    addCarImagesForm.before(notification);

    requestAnimationFrame(() => {
      notification.classList.add("show");
    });

    setTimeout(() => {
      notification.classList.remove("show");

      setTimeout(() => {
        notification.remove();
      }, 300);
    }, 3000);
  };

  // Show Cars Page Notification
  const showCarsNotification = (message, type = "success") => {
    const notification = document.createElement("div");

    notification.className = `admin-notification admin-notification--${type}`;
    notification.textContent = message;

    document.querySelector(".admin-cars-toolbar").before(notification);

    requestAnimationFrame(() => {
      notification.classList.add("show");
    });

    setTimeout(() => {
      notification.classList.remove("show");

      setTimeout(() => {
        notification.remove();
      }, 300);
    }, 3000);
  };

  // Pagination
  const pagination = document.createElement("div");
  pagination.className = "admin-pagination";

  pagination.innerHTML = `
    <div class="admin-pagination-controls">
      <button type="button" data-prev-page>Previous</button>
      <div class="admin-pagination-numbers" data-page-numbers></div>
      <button type="button" data-next-page>Next</button>
    </div>
  `;

  carsWrapper.after(pagination);

  const previousButton = pagination.querySelector("[data-prev-page]");
  const nextButton = pagination.querySelector("[data-next-page]");
  const pageNumbers = pagination.querySelector("[data-page-numbers]");

  // Render Cars
  const renderCars = () => {
    carsCount.textContent = allCars.length;

    if (!allCars.length) {
      carsList.innerHTML = `
        <p class="admin-cars-loading">
          No cars found.
        </p>
      `;

      pagination.hidden = true;
      return;
    }

    pagination.hidden = false;

    const totalPages = Math.ceil(allCars.length / carsPerPage);

    if (currentPage > totalPages) {
      currentPage = totalPages;
    }

    const startIndex = (currentPage - 1) * carsPerPage;
    const currentCars = allCars.slice(startIndex, startIndex + carsPerPage);

    carsList.innerHTML = "";

    currentCars.forEach((car) => {
      const card = document.createElement("article");
      card.className = "admin-car-card";

      const image = car.images?.[0] || "/img/cars/default.jpg";

      card.innerHTML = `
        <div class="admin-car-card-image">
          <img
            class="admin-car-image"
            src="${image}"
            alt="${car.name}"
          >
        </div>

        <div class="admin-car-card-content">
          <div class="admin-car-card-heading">
            <div>
              <p class="admin-car-card-brand">${car.brand || ""}</p>
              <h3 class="admin-car-name">${car.name}</h3>
              <p class="admin-car-year">${car.year}</p>
            </div>
          </div>

          <div class="admin-car-edit-fields">
            <div class="admin-car-field">
              <label for="price-${car._id}">Price</label>
              <input
                id="price-${car._id}"
                class="admin-car-input"
                type="number"
                min="1"
                value="${car.price}"
                data-price="${car._id}"
                aria-label="Price"
              >
            </div>

            <div class="admin-car-field">
              <label for="mileage-${car._id}">Mileage</label>
              <input
                id="mileage-${car._id}"
                class="admin-car-input"
                type="number"
                min="0"
                value="${car.mileage}"
                data-mileage="${car._id}"
                aria-label="Mileage"
              >
            </div>

            <div class="admin-car-field">

              <select
                id="status-${car._id}"
                class="admin-car-input admin-car-status-select"
                data-status="${car._id}"
                aria-label="Availability"
              >
                <option value="Available" ${car.status === "Available" ? "selected" : ""}>
                  Available
                </option>
                <option value="Sold" ${car.status === "Sold" ? "selected" : ""}>
                  Sold
                </option>
              </select>
            </div>
          </div>

          <div class="admin-car-actions">
            <button
              type="button"
              class="admin-car-edit"
              data-save-car="${car._id}"
            >
              Save Changes
            </button>

            <button
              type="button"
              class="admin-car-cancel"
              data-cancel-car="${car._id}"
            >
              Cancel
            </button>

            <button
              type="button"
              class="admin-car-images"
              data-manage-images="${car._id}"
            >
              Manage Images
            </button>

            <button
              type="button"
              class="admin-car-delete"
              data-delete-car="${car._id}"
            >
              Delete
            </button>
          </div>
        </div>
      `;

      carsList.appendChild(card);
    });

    renderPagination();
  };

  // Render Pagination
  const renderPagination = () => {
    const totalPages = Math.ceil(allCars.length / carsPerPage);

    previousButton.disabled = currentPage === 1;
    nextButton.disabled = currentPage === totalPages;

    pageNumbers.innerHTML = "";

    for (let page = 1; page <= totalPages; page++) {
      const button = document.createElement("button");

      button.type = "button";
      button.textContent = page;
      button.className = page === currentPage ? "active" : "";

      button.addEventListener("click", () => {
        currentPage = page;
        renderCars();
      });

      pageNumbers.appendChild(button);
    }
  };

  previousButton.addEventListener("click", () => {
    if (currentPage > 1) {
      currentPage--;
      renderCars();
    }
  });

  nextButton.addEventListener("click", () => {
    const totalPages = Math.ceil(allCars.length / carsPerPage);

    if (currentPage < totalPages) {
      currentPage++;
      renderCars();
    }
  });

  // Cancel Inline Editing
  carsList.addEventListener("click", (e) => {
    const cancelButton = e.target.closest("[data-cancel-car]");

    if (!cancelButton) return;

    renderCars();
  });

  // Save Car Changes
  carsList.addEventListener("click", async (e) => {
    const saveButton = e.target.closest("[data-save-car]");

    if (!saveButton) return;

    const carId = saveButton.dataset.saveCar;

    const priceInput = carsList.querySelector(`[data-price="${carId}"]`);
    const mileageInput = carsList.querySelector(`[data-mileage="${carId}"]`);
    const statusInput = carsList.querySelector(`[data-status="${carId}"]`);

    const updatedData = {
      price: Number(priceInput.value),
      mileage: Number(mileageInput.value),
      status: statusInput.value,
    };

    if (
      !Number.isFinite(updatedData.price) ||
      updatedData.price <= 0 ||
      !Number.isFinite(updatedData.mileage) ||
      updatedData.mileage < 0
    ) {
      showNotification("Please enter valid price and mileage.", "error");
      return;
    }

    try {
      saveButton.disabled = true;
      saveButton.textContent = "Saving...";

      const response = await fetch(`/api/v1/cars/${carId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update car.");
      }

      const updatedCar = data.data.car;

      allCars = allCars.map((car) =>
        car._id === updatedCar._id ? updatedCar : car,
      );

      renderCars();

      showNotification("Car updated successfully.", "success");
    } catch (error) {
      console.error("Error updating car:", error);

      saveButton.disabled = false;
      saveButton.textContent = "Save Changes";

      showNotification(error.message, "error");
    }
  });

  // Delete Car
  carsList.addEventListener("click", async (e) => {
    const deleteButton = e.target.closest("[data-delete-car]");

    if (!deleteButton) return;

    const carId = deleteButton.dataset.deleteCar;

    const confirmed = confirm(
      "Are you sure you want to permanently delete this car?",
    );

    if (!confirmed) return;

    try {
      deleteButton.disabled = true;
      deleteButton.textContent = "Deleting...";

      const response = await fetch(`/api/v1/cars/${carId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorMessage = await response.text();
        throw new Error(errorMessage || "Unable to delete car.");
      }

      allCars = allCars.filter((car) => car._id !== carId);

      renderCars();
    } catch (error) {
      console.error("Error deleting car:", error);

      deleteButton.disabled = false;
      deleteButton.textContent = "Delete";

      alert(error.message);
    }
  });

  // Open Images Modal
  const openImagesModal = (car) => {
    selectedCarId = car._id;

    currentImagesContainer.innerHTML = "";

    (car.images || []).forEach((image, index) => {
      const imageItem = document.createElement("div");
      imageItem.className = "admin-edit-image-item";

      const img = document.createElement("img");
      img.src = image;
      img.alt = `${car.name} image ${index + 1}`;

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "admin-image-delete";
      deleteButton.textContent = "Delete";
      deleteButton.dataset.deleteImage = index;

      imageItem.append(img, deleteButton);
      currentImagesContainer.appendChild(imageItem);
    });

    imagesModal.hidden = false;
  };

  carsList.addEventListener("click", (e) => {
    const imagesButton = e.target.closest("[data-manage-images]");

    if (!imagesButton) return;

    const car = allCars.find(
      (item) => item._id === imagesButton.dataset.manageImages,
    );

    if (car) openImagesModal(car);
  });

  closeImagesButtons.forEach((button) => {
    button.addEventListener("click", () => {
      imagesModal.hidden = true;
      selectedCarId = null;
    });
  });

  // Delete Car Image
  currentImagesContainer.addEventListener("click", async (e) => {
    const deleteButton = e.target.closest("[data-delete-image]");

    if (!deleteButton || !selectedCarId) return;

    const imageIndex = deleteButton.dataset.deleteImage;
    const carId = selectedCarId;

    try {
      deleteButton.disabled = true;
      deleteButton.textContent = "Deleting...";

      const response = await fetch(
        `/api/v1/cars/${carId}/images/${imageIndex}`,
        {
          method: "DELETE",
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete image.");
      }

      const updatedCar = data.data.car;

      allCars = allCars.map((car) =>
        car._id === updatedCar._id ? updatedCar : car,
      );

      openImagesModal(updatedCar);

      showNotification("Image deleted successfully.", "success");
    } catch (error) {
      console.error("Error deleting image:", error);

      deleteButton.disabled = false;
      deleteButton.textContent = "Delete";

      showNotification(error.message, "error");
    }
  });

  // Open Add Car Modal
  addCarButton.addEventListener("click", () => {
    addCarModal.hidden = false;
  });

  // Close Add Car Modal
  closeAddCarButtons.forEach((button) => {
    button.addEventListener("click", () => {
      addCarModal.hidden = true;
    });
  });

  // Add New Car
  addCarForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const formData = new FormData(addCarForm);

    const submitButton = addCarForm.querySelector('button[type="submit"]');

    try {
      submitButton.disabled = true;
      submitButton.textContent = "Adding...";

      const response = await fetch("/api/v1/cars", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to add car.");
      }

      const newCar = data.data.car;

      allCars.unshift(newCar);
      currentPage = 1;

      renderCars();

      addCarForm.reset();
      addCarModal.hidden = true;

      showCarsNotification("Car added successfully.", "success");
    } catch (error) {
      console.error("Error adding car:", error);

      showCarsNotification(error.message, "error");
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Add Car";
    }
  });

  // Add New Car Images
  addCarImagesForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!selectedCarId) return;

    if (!newCarImagesInput.files.length) {
      showNotification("Please select at least one image.", "error");
      return;
    }

    const formData = new FormData(addCarImagesForm);
    const submitButton = addCarImagesForm.querySelector(
      'button[type="submit"]',
    );

    try {
      submitButton.disabled = true;
      submitButton.textContent = "Uploading...";

      const response = await fetch(`/api/v1/cars/${selectedCarId}`, {
        method: "PATCH",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to upload images.");
      }

      const updatedCar = data.data.car;

      allCars = allCars.map((car) =>
        car._id === updatedCar._id ? updatedCar : car,
      );

      addCarImagesForm.reset();
      openImagesModal(updatedCar);

      showNotification("Images uploaded successfully.", "success");
    } catch (error) {
      console.error("Error uploading images:", error);
      showNotification(error.message, "error");
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Save Images";
    }
  });

  // Load Cars
  const loadCars = async () => {
    try {
      const response = await fetch("/api/v1/cars");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load cars.");
      }

      allCars = data.data.cars;
      renderCars();
    } catch (error) {
      console.error("Error loading cars:", error);

      carsList.innerHTML = `
        <p class="admin-cars-loading">
          Unable to load cars. Please try again.
        </p>
      `;

      pagination.hidden = true;
    }
  };

  loadCars();
}
