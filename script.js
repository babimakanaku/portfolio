(() => {
  "use strict";

  const hasGSAP = typeof window.gsap !== "undefined";
  const hasScrollTrigger = hasGSAP && typeof window.ScrollTrigger !== "undefined";
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (hasScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  /* ----------------------------------------
   * 1. Subtle Entrance & Scroll Reveal
   * ---------------------------------------- */
  function initEntrances() {
    if (!hasGSAP || prefersReducedMotion) return;

    // Single gentle entrance on load
    const heroItems = document.querySelectorAll(".reveal-hero");
    if (heroItems.length) {
      gsap.from(heroItems, {
        y: 10,
        opacity: 0,
        duration: 0.48,
        stagger: 0.06,
        ease: "power2.out",
        clearProps: "opacity,transform",
      });
    }

    // Quiet scroll reveals (once)
    if (!hasScrollTrigger) return;

    gsap.utils.toArray(".gs-reveal").forEach((el) => {
      gsap.from(el, {
        y: 10,
        opacity: 0,
        duration: 0.42,
        ease: "power2.out",
        clearProps: "opacity,transform",
        scrollTrigger: {
          trigger: el,
          start: "top 90%",
          once: true,
        },
      });
    });
  }

  /* ----------------------------------------
   * 2. Scroll Progress Hairline
   * ---------------------------------------- */
  function initScrollProgress() {
    const progressBar = document.querySelector(".scroll-progress");
    if (!progressBar) return;

    const update = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)) : 0;
      progressBar.style.width = `${pct}%`;
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
  }

  /* ----------------------------------------
   * 3. Mobile Menu Toggle
   * ---------------------------------------- */
  function initMobileMenu() {
    const toggle = document.querySelector(".menu-toggle");
    const navLinks = document.querySelector(".nav-links");
    if (!toggle || !navLinks) return;

    const setMenuState = (open) => {
      navLinks.classList.toggle("open", open);
      toggle.classList.toggle("active", open);
      toggle.setAttribute("aria-expanded", String(open));
    };

    toggle.addEventListener("click", () => {
      setMenuState(!navLinks.classList.contains("open"));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuState(false));
    });

    document.addEventListener("click", (e) => {
      if (
        navLinks.classList.contains("open") &&
        !navLinks.contains(e.target) &&
        !toggle.contains(e.target)
      ) {
        setMenuState(false);
      }
    });
  }

  /* ----------------------------------------
   * 4. Project Category Filter
   * ---------------------------------------- */
  function initProjectFilter() {
    const grid = document.querySelector(".projects-grid");
    const buttons = document.querySelectorAll(".filter-btn");
    const cards = Array.from(document.querySelectorAll(".project-card"));
    if (!buttons.length || !cards.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.filter || "all";

        buttons.forEach((b) => {
          const isActive = b === btn;
          b.classList.toggle("active", isActive);
          b.setAttribute("aria-selected", String(isActive));
        });

        if (grid) {
          grid.classList.toggle("is-filtered", filter !== "all");
        }

        const visibleCards = [];
        cards.forEach((card) => {
          const matches = filter === "all" || card.dataset.category === filter;
          card.style.display = matches ? "flex" : "none";
          if (matches) visibleCards.push(card);
        });

        if (hasGSAP && !prefersReducedMotion && visibleCards.length) {
          gsap.fromTo(
            visibleCards,
            { opacity: 0, y: 8 },
            {
              opacity: 1,
              y: 0,
              duration: 0.28,
              stagger: 0.04,
              ease: "power2.out",
              clearProps: "opacity,transform",
            }
          );
        }

        if (hasScrollTrigger) {
          ScrollTrigger.refresh();
        }
      });
    });
  }

  /* ----------------------------------------
   * 5. Project Case Study Modal & Gallery
   * ---------------------------------------- */
  const projectData = {
    ebay: {
      tag: "Data modeling & BI",
      title: "eBay Gaming Products Dashboard",
      meta: "Jun 2026 · Group project · Power Query, Power Pivot, DAX, Goal Seek",
      desc: "Transformed raw marketplace transaction data into a clean relational Star Schema model and interactive Excel dashboard for analyzing gaming product performance across categories, brands, and regions.",
      highlights: [
        "Cleaned and standardized 35,429 eBay gaming transactions totaling $2.76M in revenue using Power Query.",
        "Designed a 5-table Star Schema (fact & dimension tables) in Power Pivot for fast, reliable aggregations.",
        "Built custom DAX measures and dynamic PivotTables with slicers for sales trends, top brands, and pricing analysis.",
        "Applied Excel Goal Seek scenarios to evaluate revenue and margin targets.",
      ],
      images: [
        { src: "assets/ebay5.png", caption: "Interactive Excel dashboard — revenue, monthly trend, condition, and price vs. rating" },
        { src: "assets/ebay6.png", caption: "Analysis sheet — PivotTables, summary KPIs, and calculations" },
        { src: "assets/ebay1.png", caption: "Fact table (tbl_Sales) — cleaned transaction records and calculated columns" },
        { src: "assets/ebay2.png", caption: "Dimension table (tbl_Product) — normalized gaming product catalog" },
        { src: "assets/ebay3.png", caption: "Dimension table (tbl_Shipping) — shipping costs, tiers, and delivery estimates" },
        { src: "assets/ebay4.png", caption: "Dimension table (tbl_Category) — product categories and device types" },
      ],
    },
    periplus: {
      tag: "QA testing",
      title: "Periplus Manual Website Testing",
      meta: "Jan 2026 · Group project · Black-box testing, BVA, Google Sheets",
      desc: "Conducted end-to-end manual functional testing on the Periplus e-commerce website to validate core shopping flows, form validations, and edge-case inputs.",
      highlights: [
        "Authored and executed 20 structured positive and negative test cases covering search, product detail, cart, and checkout flows.",
        "Applied Boundary Value Analysis (BVA) to test input limits, quantities, and edge conditions.",
        "Identified and documented 10 functional and UI defects with clear reproduction steps, expected vs. actual results, and severity ratings.",
        "Maintained centralized test execution logs and defect reports in Google Sheets for regression tracking.",
      ],
      images: [
        { src: "assets/periplus3.png", caption: "Test evidence — manual account registration and confirmation screen (Pass)" },
        { src: "assets/periplus1.png", caption: "Test case spec — WEB-PERI-REG-01-001 (positive account registration)" },
        { src: "assets/periplus2.png", caption: "Execution log — input data, expected vs. actual result, and Pass status" },
        { src: "assets/periplus4.png", caption: "Test case spec — WEB-PERI-LOGIN-01-003 (negative Google login)" },
        { src: "assets/periplus5.png", caption: "Execution log — unregistered Google account test result (Fail)" },
        { src: "assets/periplus6.png", caption: "Test evidence — Periplus sign-in flow and Google account chooser" },
        { src: "assets/periplus7.png", caption: "Test evidence — redirect back to login screen after unregistered attempt" },
      ],
    },
    furniland: {
      tag: "Web development",
      title: "Furniland E-Commerce Website",
      meta: "Dec 2025 · Team project · PHP, MySQL, phpMyAdmin, HTML/CSS",
      desc: "Built a full-stack online furniture store featuring customer shopping flows and a role-based administrative panel backed by a relational MySQL database.",
      highlights: [
        "Implemented product catalog browsing, search/filter features, shopping cart, checkout flow, and order history.",
        "Developed a role-based admin dashboard for managing inventory, categories, users, and customer transactions.",
        "Modeled and managed relational database tables and queries via MySQL and phpMyAdmin.",
        "Structured straightforward navigation across customer and admin views.",
      ],
      images: [
        { src: "assets/furniland1.png", caption: "Customer home and catalog — featured furniture cards with pricing" },
        { src: "assets/furniland2.png", caption: "Admin dashboard — role-based access to products, vendors, users, and transactions" },
        { src: "assets/furniland4.png", caption: "Manage products — search, vendor filter, and CRUD actions" },
        { src: "assets/furniland3.png", caption: "Transaction history — order summary and purchased line items" },
      ],
    },
    stsport: {
      tag: "System analysis & design",
      title: "StSport Information System",
      meta: "Dec 2025 · System analysis · UML, DFD, Fishbone, State diagram",
      desc: "Produced system analysis and design blueprints for a sports field booking and equipment retail platform connecting customers, partners, and administrators.",
      highlights: [
        "Analyzed business pain points using Fishbone diagrams and mapped current vs. proposed workflows.",
        "Modeled system processes and data flows with Context Diagrams, DFDs, and process flowcharts.",
        "Created UML artifacts including Use Case, Sequence, Class, and State diagrams covering bookings, payments, partner confirmation, and reporting.",
        "Standardized requirements for periodic administrative reporting and inventory tracking.",
      ],
      images: [
        { src: "assets/stsport1.png", caption: "UML class diagram — domain entities, relationships, and methods" },
        { src: "assets/stsport2.png", caption: "UML use case diagram — customer, partner staff, and admin interactions" },
        { src: "assets/stsport3.png", caption: "Fishbone diagrams — root-cause analysis for availability and partner issues" },
      ],
    },
    socialdoor: {
      tag: "UI/UX & prototyping",
      title: "Social Door Mobile App",
      meta: "Dec 2024 · Prototype · Figma, UI/UX, User flow",
      desc: "Designed an interactive mobile app concept helping users discover nearby venues, book sports facilities, browse local events, and stay connected with their community.",
      highlights: [
        "Mapped end-to-end user flows from onboarding and location discovery to sports facility booking and event RSVP.",
        "Crafted cohesive mobile interface components, navigation patterns, and reusable elements in Figma.",
        "Built a clickable interactive prototype demonstrating key screens and flows for usability review.",
        "Structured visual hierarchy so users can reach nearby activities in minimal taps.",
      ],
      images: [
        { src: "assets/social-door1.png", caption: "Home screen — activity categories, nearby bookings, and recommendations" },
        { src: "assets/social-door2.png", caption: "Facility detail — court rules, operating hours, and booking CTA" },
        { src: "assets/social-door3.png", caption: "Events discovery — category tabs and curated local event feed" },
        { src: "assets/social-door4.png", caption: "Live traffic CCTV and community updates feed" },
      ],
    },
  };

  function initModal() {
    const modal = document.getElementById("projectModal");
    if (!modal) return;

    const modalCard = modal.querySelector(".modal-card");
    const closeBtn = modal.querySelector(".modal-close");
    const tagEl = document.getElementById("modalTag");
    const titleEl = document.getElementById("modalTitle");
    const metaEl = document.getElementById("modalMeta");
    const descEl = document.getElementById("modalDesc");
    const listEl = document.getElementById("modalList");
    const actionsEl = document.getElementById("modalActions");

    const galleryEl = document.getElementById("modalGallery");
    const galleryImg = document.getElementById("galleryImage");
    const galleryCaption = document.getElementById("galleryCaption");
    const galleryCounter = document.getElementById("galleryCounter");
    const galleryThumbs = document.getElementById("galleryThumbs");
    const prevBtn = modal.querySelector(".gallery-prev");
    const nextBtn = modal.querySelector(".gallery-next");
    const zoomBtn = document.getElementById("galleryZoom");

    const lightbox = document.getElementById("imageLightbox");
    const lightboxImg = document.getElementById("lightboxImage");
    const lightboxCaption = document.getElementById("lightboxCaption");
    const lightboxClose = lightbox ? lightbox.querySelector(".lightbox-close") : null;

    let isClosing = false;
    let activeImages = [];
    let currentIndex = 0;

    const renderSlide = (index) => {
      if (!activeImages.length || !galleryImg) return;
      currentIndex = (index + activeImages.length) % activeImages.length;
      const item = activeImages[currentIndex];

      galleryImg.style.opacity = "0.25";
      galleryImg.src = item.src;
      galleryImg.alt = item.caption;
      galleryImg.onload = () => {
        galleryImg.style.opacity = "1";
      };

      if (galleryCaption) galleryCaption.textContent = item.caption;
      if (galleryCounter) galleryCounter.textContent = `${currentIndex + 1} / ${activeImages.length}`;

      if (galleryThumbs) {
        galleryThumbs.querySelectorAll(".gallery-thumb").forEach((thumb, idx) => {
          thumb.classList.toggle("active", idx === currentIndex);
        });
      }
    };

    const buildGallery = (images) => {
      activeImages = Array.isArray(images) ? images : [];
      currentIndex = 0;

      if (!galleryEl) return;
      if (!activeImages.length) {
        galleryEl.style.display = "none";
        return;
      }

      galleryEl.style.display = "block";
      if (galleryThumbs) {
        galleryThumbs.innerHTML = activeImages
          .map(
            (img, idx) => `
              <button type="button" class="gallery-thumb${idx === 0 ? " active" : ""}" aria-label="View screenshot ${idx + 1}" data-index="${idx}">
                <img src="${img.src}" alt="${img.caption}" />
              </button>
            `
          )
          .join("");

        galleryThumbs.querySelectorAll(".gallery-thumb").forEach((thumb) => {
          thumb.addEventListener("click", () => {
            renderSlide(parseInt(thumb.dataset.index || "0", 10));
          });
        });
      }

      renderSlide(0);
    };

    const openLightbox = () => {
      if (!lightbox || !lightboxImg || !activeImages.length) return;
      const item = activeImages[currentIndex];
      lightboxImg.src = item.src;
      lightboxImg.alt = item.caption;
      if (lightboxCaption) lightboxCaption.textContent = item.caption;
      lightbox.classList.add("open");
      lightbox.setAttribute("aria-hidden", "false");
    };

    const closeLightbox = () => {
      if (!lightbox) return;
      lightbox.classList.remove("open");
      lightbox.setAttribute("aria-hidden", "true");
    };

    const openModal = (key) => {
      const data = projectData[key];
      if (!data) return;

      isClosing = false;
      tagEl.textContent = data.tag;
      titleEl.textContent = data.title;
      metaEl.textContent = data.meta;
      descEl.textContent = data.desc;

      buildGallery(data.images);

      listEl.innerHTML = data.highlights.map((item) => `<li>${item}</li>`).join("");

      actionsEl.innerHTML = `
        <a href="#contact" class="btn btn-primary modal-contact-btn">Discuss this project</a>
        <button type="button" class="btn btn-secondary modal-close-secondary">Close</button>
      `;

      actionsEl.querySelector(".modal-close-secondary").addEventListener("click", closeModal);
      actionsEl.querySelector(".modal-contact-btn").addEventListener("click", closeModal);

      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";

      if (hasGSAP && !prefersReducedMotion && modalCard) {
        gsap.killTweensOf([modal, modalCard]);
        gsap.fromTo(modal, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "power2.out" });
        gsap.fromTo(
          modalCard,
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.26, ease: "power2.out" }
        );
      }

      if (closeBtn) closeBtn.focus();
    };

    const closeModal = () => {
      if (!modal.classList.contains("open") || isClosing) return;
      closeLightbox();
      isClosing = true;

      const finishClose = () => {
        modal.classList.remove("open");
        modal.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
        isClosing = false;
        if (hasGSAP) {
          gsap.set([modal, modalCard], { clearProps: "opacity,transform" });
        }
      };

      if (hasGSAP && !prefersReducedMotion && modalCard) {
        gsap.to(modalCard, { y: 8, opacity: 0, duration: 0.16, ease: "power2.in" });
        gsap.to(modal, { opacity: 0, duration: 0.18, ease: "power2.in", onComplete: finishClose });
      } else {
        finishClose();
      }
    };

    document.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-open]");
      if (trigger) {
        e.preventDefault();
        openModal(trigger.dataset.open);
        return;
      }

      const media = e.target.closest(".project-card .project-media");
      if (media) {
        const card = media.closest(".project-card");
        if (card && card.dataset.project) {
          openModal(card.dataset.project);
        }
      }
    });

    if (prevBtn) prevBtn.addEventListener("click", () => renderSlide(currentIndex - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => renderSlide(currentIndex + 1));
    if (zoomBtn) zoomBtn.addEventListener("click", openLightbox);
    if (galleryImg) galleryImg.addEventListener("click", openLightbox);

    if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
    if (lightbox) {
      lightbox.addEventListener("click", (e) => {
        if (e.target === lightbox) closeLightbox();
      });
    }

    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });

    document.addEventListener("keydown", (e) => {
      if (lightbox && lightbox.classList.contains("open")) {
        if (e.key === "Escape") closeLightbox();
        return;
      }
      if (!modal.classList.contains("open")) return;
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowLeft") renderSlide(currentIndex - 1);
      if (e.key === "ArrowRight") renderSlide(currentIndex + 1);
    });
  }

  /* ----------------------------------------
   * Init on DOM Ready
   * ---------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    initScrollProgress();
    initEntrances();
    initMobileMenu();
    initProjectFilter();
    initModal();
  });
})();
