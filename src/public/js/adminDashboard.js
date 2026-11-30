const adminPage = document.querySelector(".admin-page");

if (adminPage) {
  const totalCarsElement = document.querySelector("[data-total-cars]");
  const totalReviewsElement = document.querySelector("[data-total-reviews]");
  const totalUsersElement = document.querySelector("[data-total-users]");

  const loadDashboardStats = async () => {
    try {
      const response = await fetch("/api/v1/admin/stats");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load dashboard statistics.");
      }

      const stats = data.data.stats;

      totalCarsElement.textContent = stats.totalCars;
      totalReviewsElement.textContent = stats.totalReviews;
      totalUsersElement.textContent = stats.totalUsers;
    } catch (error) {
      console.error("Error loading dashboard statistics:", error);

      totalCarsElement.textContent = "—";
      totalReviewsElement.textContent = "—";
      totalUsersElement.textContent = "—";
    }
  };

  loadDashboardStats();
}
