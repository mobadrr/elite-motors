(() => {
  const motionPreference = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;

  if (
    (motionPreference && motionPreference.matches) ||
    !("IntersectionObserver" in window) ||
    !window.CSS ||
    !window.CSS.supports ||
    !window.CSS.supports("translate", "0 1px")
  ) {
    return;
  }

  const targets = document.querySelectorAll("[data-scroll-reveal]");
  const staggerGroups = document.querySelectorAll(
    "[data-scroll-reveal-stagger]",
  );

  if (
    targets.length === 0 &&
    !Array.from(staggerGroups).some((group) => group.children.length > 0)
  ) {
    return;
  }

  const observedTargets = new WeakSet();
  const observer = new IntersectionObserver(
    (entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.setAttribute("data-scroll-reveal-visible", "");
        currentObserver.unobserve(entry.target);
      });
    },
    {
      threshold: 0.05,
      rootMargin: "0px 0px -24px 0px",
    },
  );

  const observeTarget = (target, delay = 0) => {
    if (observedTargets.has(target)) {
      return;
    }

    observedTargets.add(target);
    target.setAttribute("data-scroll-reveal", "");

    if (delay > 0) {
      target.style.setProperty("--scroll-reveal-delay", `${delay}ms`);
    }

    observer.observe(target);
  };

  targets.forEach((target) => observeTarget(target));

  staggerGroups.forEach((group) => {
    const observeChildren = () => {
      Array.from(group.children).forEach((child, index) => {
        observeTarget(child, Math.min(index * 80, 320));
      });
    };

    observeChildren();

    if ("MutationObserver" in window) {
      const mutations = new MutationObserver(observeChildren);
      mutations.observe(group, { childList: true });
    }
  });

  document.documentElement.classList.add("has-scroll-reveal");

  if (motionPreference && motionPreference.addEventListener) {
    motionPreference.addEventListener("change", (event) => {
      if (event.matches) {
        document.documentElement.classList.remove("has-scroll-reveal");
      }
    });
  }
})();
