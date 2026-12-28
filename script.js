(function () {
  const html = document.documentElement;

  // Footer year
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Theme toggle
  const themeToggle = document.getElementById("theme-toggle");
  const savedTheme = localStorage.getItem("portfolio-theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

  const setTheme = (theme) => {
    html.setAttribute("data-theme", theme);
    localStorage.setItem("portfolio-theme", theme);
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      );
    }
  };

  setTheme(savedTheme || (prefersDark ? "dark" : "light"));

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
      setTheme(next);
    });
  }

  // Mobile menu
  const menuBtn = document.getElementById("mobile-menu-btn");
  const navLinks = document.getElementById("nav-links");

  const closeMenu = () => {
    if (!navLinks || !menuBtn) return;
    navLinks.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  };

  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
  }

  // Scroll progress bar & active nav link
  const scrollProgress = document.getElementById("scroll-progress");
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const navAnchors = navLinks
    ? Array.from(navLinks.querySelectorAll('a[href^="#"]'))
    : [];

  const updateScrollUI = () => {
    const scrollTop = window.scrollY;
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProgress) {
      const progress = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      scrollProgress.style.width = `${progress}%`;
    }

    let currentId = "";
    const offset = scrollTop + 140;
    sections.forEach((sec) => {
      if (sec.offsetTop <= offset) {
        currentId = sec.id;
      }
    });

    navAnchors.forEach((anchor) => {
      const href = anchor.getAttribute("href");
      anchor.classList.toggle("active", href === `#${currentId}`);
    });
  };

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  // Reveal on scroll
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
    );

    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // Project detail modal
  const projects = {
    datascape: {
      org: "Datacom · Oct 2021 – Present",
      title: "Datascape Council Cloud Service",
      summary:
        "A cloud platform widely used by city councils across New Zealand. As a core Developer, I delivered scalable C#/.NET Core microservices and Azure cloud solutions focused on uptime, performance, and maintainability.",
      bullets: [
        "Migrated key city council services to Azure, improving overall uptime and scalability.",
        "Built and deployed .NET Core microservices and REST APIs supported by Azure Functions, Azure SQL Database, and Azure Storage.",
        "Improved application performance, reducing response times by up to 30%.",
        "Mentored junior developers and collaborated with cross-functional Agile teams to ship features ahead of deadlines.",
        "Recognized as a Top Performer for consistent, high-impact delivery."
      ],
      tags: ["C#", ".NET Core", "Azure Functions", "Azure SQL", "Azure Storage", "Azure DevOps", "REST APIs"]
    },
    billing: {
      org: "CCS Technologies · Jan 2017 – Dec 2019",
      title: "Automated Bill Application",
      summary:
        "An end-to-end full-stack billing automation system built to streamline updates across multiple customer databases while keeping latency low and integrations clearly documented.",
      bullets: [
        "Developed full-stack application components spanning both back-end processing and front-end workflows.",
        "Automated billing updates across multiple customer databases to reduce manual effort and errors.",
        "Tested and optimized queries and application code to reduce latency.",
        "Validated APIs using POSTMAN and maintained interactive documentation with Swagger.",
        "Provided technical analysis and rapid hotfix support for critical client deployments."
      ],
      tags: ["ASP.NET MVC", "C#", "SQL", "JavaScript", "REST APIs", "POSTMAN", "Swagger"]
    }
  };

  const modal = document.getElementById("project-modal");
  const modalOrg = document.getElementById("modal-org");
  const modalTitle = document.getElementById("modal-title");
  const modalSummary = document.getElementById("modal-summary");
  const modalBullets = document.getElementById("modal-bullets");
  const modalTags = document.getElementById("modal-tags");
  const modalClose = document.getElementById("modal-close");

  const closeModal = () => {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  };

  const openModal = (key) => {
    const data = projects[key];
    if (!data || !modal) return;

    modalOrg.textContent = data.org;
    modalTitle.textContent = data.title;
    modalSummary.textContent = data.summary;

    modalBullets.innerHTML = "";
    data.bullets.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      modalBullets.appendChild(li);
    });

    modalTags.innerHTML = "";
    data.tags.forEach((tag) => {
      const span = document.createElement("span");
      span.textContent = tag;
      modalTags.appendChild(span);
    });

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    modalClose?.focus();
  };

  document.querySelectorAll(".project-detail-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      openModal(btn.dataset.project);
    });
  });

  modalClose?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal && !modal.hidden) closeModal();
  });

  // Copy buttons
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy;
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
      } catch {
        const temp = document.createElement("textarea");
        temp.value = value;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
      }
      const original = btn.textContent;
      btn.textContent = "Copied!";
      btn.classList.add("copied");
      setTimeout(() => {
        btn.textContent = original;
        btn.classList.remove("copied");
      }, 1800);
    });
  });

  // Contact form -> mailto composer
  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");

  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = document.getElementById("sender-name").value.trim();
      const email = document.getElementById("sender-email").value.trim();
      const message = document.getElementById("sender-message").value.trim();

      const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
      const body = encodeURIComponent(
        `Hi Nithin,\n\n${message}\n\nBest regards,\n${name}\n${email}`
      );
      window.location.href = `mailto:nithinjoy2020@gmail.com?subject=${subject}&body=${body}`;

      if (formStatus) {
        formStatus.textContent = "Opening your email client with a pre-filled message.";
      }
      contactForm.reset();
    });
  }
})();
