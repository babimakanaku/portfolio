(() => {
  "use strict";

  const hasGSAP = typeof window.gsap !== "undefined";
  const hasScrollTrigger = hasGSAP && typeof window.ScrollTrigger !== "undefined";
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (hasScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  /* ----------------------------------------
   * 1. Bidirectional Crisp Scroll & Hero Reveals
   * ---------------------------------------- */
  function initEntrances() {
    if (!hasGSAP || prefersReducedMotion) return;

    const heroSection = document.getElementById("home");
    const heroItems = document.querySelectorAll(".reveal-hero");
    if (heroItems.length) {
      gsap.fromTo(
        heroItems,
        { y: 16, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.54,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform",
        }
      );

      if (hasScrollTrigger && heroSection) {
        ScrollTrigger.create({
          trigger: heroSection,
          start: "top 85%",
          end: "bottom 15%",
          onLeave: () => {
            gsap.to(heroItems, {
              y: -12,
              opacity: 0,
              duration: 0.24,
              ease: "power2.in",
              overwrite: "auto",
            });
          },
          onEnterBack: () => {
            gsap.fromTo(
              heroItems,
              { y: -18, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.52,
                stagger: 0.06,
                ease: "power3.out",
                overwrite: "auto",
                clearProps: "transform",
              }
            );
          },
        });
      }
    }

    if (!hasScrollTrigger) return;

    // Bidirectional reveal for all sections & content blocks (scroll down & scroll up)
    gsap.utils.toArray(".gs-reveal").forEach((el) => {
      gsap.set(el, { opacity: 0, y: 18 });

      ScrollTrigger.create({
        trigger: el,
        start: "top 92%",
        end: "bottom 8%",
        onEnter: () => {
          gsap.fromTo(
            el,
            { y: 18, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.5,
              ease: "power3.out",
              overwrite: "auto",
              clearProps: "transform",
            }
          );
        },
        onLeave: () => {
          gsap.to(el, {
            y: -12,
            opacity: 0,
            duration: 0.24,
            ease: "power2.in",
            overwrite: "auto",
          });
        },
        onEnterBack: () => {
          gsap.fromTo(
            el,
            { y: -18, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.5,
              ease: "power3.out",
              overwrite: "auto",
              clearProps: "transform",
            }
          );
        },
        onLeaveBack: () => {
          gsap.to(el, {
            y: 14,
            opacity: 0,
            duration: 0.24,
            ease: "power2.in",
            overwrite: "auto",
          });
        },
      });
    });

    // Bidirectional horizontal stagger entrance for visible project cards
    const allCards = gsap.utils.toArray(".gs-card");
    const viewport = document.getElementById("projectsViewport");
    if (allCards.length && viewport) {
      const getVisible = () => allCards.filter((c) => c.style.display !== "none");
      gsap.set(allCards, { opacity: 0, y: 12 });

      ScrollTrigger.create({
        trigger: viewport,
        start: "top 90%",
        end: "bottom 10%",
        onEnter: () => {
          const visible = getVisible();
          if (!visible.length) return;
          gsap.fromTo(
            visible,
            { x: 24, y: 12, opacity: 0 },
            {
              x: 0,
              y: 0,
              opacity: 1,
              duration: 0.52,
              stagger: 0.07,
              ease: "power3.out",
              overwrite: "auto",
              clearProps: "transform",
            }
          );
        },
        onLeave: () => {
          const visible = getVisible();
          if (!visible.length) return;
          gsap.to(visible, {
            y: -12,
            opacity: 0,
            duration: 0.22,
            stagger: 0.03,
            ease: "power2.in",
            overwrite: "auto",
          });
        },
        onEnterBack: () => {
          const visible = getVisible();
          if (!visible.length) return;
          gsap.fromTo(
            visible,
            { x: -24, y: -12, opacity: 0 },
            {
              x: 0,
              y: 0,
              opacity: 1,
              duration: 0.52,
              stagger: 0.07,
              ease: "power3.out",
              overwrite: "auto",
              clearProps: "transform",
            }
          );
        },
        onLeaveBack: () => {
          const visible = getVisible();
          if (!visible.length) return;
          gsap.to(visible, {
            y: 14,
            opacity: 0,
            duration: 0.22,
            stagger: 0.03,
            ease: "power2.in",
            overwrite: "auto",
          });
        },
      });
    }
  }

  /* ----------------------------------------
   * 2. Scroll Progress Hairline & Active Nav
   * ---------------------------------------- */
  function initScrollTracking() {
    const progressBar = document.querySelector(".scroll-progress");
    const navLinks = Array.from(document.querySelectorAll(".nav-links a[href^='#']"));
    const sections = navLinks
      .map((a) => document.querySelector(a.getAttribute("href")))
      .filter(Boolean);

    const update = () => {
      if (progressBar) {
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)) : 0;
        progressBar.style.width = `${pct}%`;
      }

      if (sections.length) {
        const offset = window.scrollY + 140;
        let currentId = "";
        sections.forEach((sec) => {
          if (sec.offsetTop <= offset) currentId = sec.id;
        });
        navLinks.forEach((link) => {
          const isMatch = link.getAttribute("href") === `#${currentId}`;
          link.classList.toggle("active", isMatch);
        });
      }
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

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navLinks.classList.contains("open")) {
        setMenuState(false);
      }
    });
  }

  /* ----------------------------------------
   * 4. Horizontal Projects Track, Drag & Filter
   * ---------------------------------------- */
  let wasDraggingTrack = false;

  function initProjectsTrack() {
    const viewport = document.getElementById("projectsViewport");
    const track = document.getElementById("projectsTrack");
    const prevBtn = document.getElementById("trackPrev");
    const nextBtn = document.getElementById("trackNext");
    const counterEl = document.getElementById("trackCounter");
    const progressEl = document.getElementById("trackProgress");
    const filterButtons = document.querySelectorAll(".filter-btn");
    const allCards = Array.from(document.querySelectorAll(".project-card"));

    if (!viewport || !track || !allCards.length) return;

    const getVisibleCards = () => allCards.filter((c) => c.style.display !== "none");

    const getStepWidth = () => {
      const visible = getVisibleCards();
      if (!visible.length) return 440;
      const gap = parseFloat(getComputedStyle(track).gap || "20");
      return visible[0].getBoundingClientRect().width + gap;
    };

    const pad2 = (n) => String(n).padStart(2, "0");

    const updateTrackUI = () => {
      const visible = getVisibleCards();
      const total = visible.length;
      const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
      const currentScroll = viewport.scrollLeft;

      viewport.classList.toggle("is-static", maxScroll <= 4);
      if (prevBtn) prevBtn.disabled = currentScroll <= 4;
      if (nextBtn) nextBtn.disabled = maxScroll <= 4 || currentScroll >= maxScroll - 4;

      const step = getStepWidth();
      const activeIdx = maxScroll <= 4
        ? Math.min(total, 1)
        : Math.min(total, Math.max(1, Math.round(currentScroll / step) + 1));

      if (counterEl) {
        counterEl.textContent = `${pad2(activeIdx)} / ${pad2(total)}`;
      }

      if (progressEl) {
        const ratio = maxScroll <= 4
          ? 1
          : Math.max(1 / Math.max(1, total), (currentScroll + viewport.clientWidth) / viewport.scrollWidth);
        progressEl.style.width = `${Math.min(100, Math.round(ratio * 100))}%`;
      }
    };

    const scrollByStep = (direction) => {
      const step = getStepWidth();
      viewport.scrollBy({
        left: direction * step,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    };

    if (prevBtn) prevBtn.addEventListener("click", () => scrollByStep(-1));
    if (nextBtn) nextBtn.addEventListener("click", () => scrollByStep(1));

    viewport.addEventListener("scroll", updateTrackUI, { passive: true });
    window.addEventListener("resize", updateTrackUI, { passive: true });

    // Drag-to-scroll with mouse (click-safe threshold)
    let isPointerDown = false;
    let startX = 0;
    let startScrollLeft = 0;

    viewport.addEventListener("mousedown", (e) => {
      if (e.button !== 0 || e.target.closest("button, a") || viewport.classList.contains("is-static")) return;
      isPointerDown = true;
      wasDraggingTrack = false;
      startX = e.pageX;
      startScrollLeft = viewport.scrollLeft;
      viewport.classList.add("is-dragging");
    });

    window.addEventListener("mousemove", (e) => {
      if (!isPointerDown) return;
      const dx = e.pageX - startX;
      if (Math.abs(dx) > 6) {
        wasDraggingTrack = true;
      }
      if (wasDraggingTrack) {
        viewport.scrollLeft = startScrollLeft - dx * 1.15;
      }
    });

    window.addEventListener("mouseup", () => {
      if (!isPointerDown) return;
      isPointerDown = false;
      viewport.classList.remove("is-dragging");
      if (wasDraggingTrack) {
        setTimeout(() => {
          wasDraggingTrack = false;
        }, 50);
      }
    });

    // Subtle cursor sheen on hover
    allCards.forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--my", `${e.clientY - rect.top}px`);
      }, { passive: true });
    });

    // Filter tabs integrated with horizontal track
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.filter || "all";

        filterButtons.forEach((b) => {
          const isActive = b === btn;
          b.classList.toggle("active", isActive);
          b.setAttribute("aria-selected", String(isActive));
        });

        const isFiltered = filter !== "all";
        track.classList.toggle("is-filtered", isFiltered);

        const visibleCards = [];
        allCards.forEach((card) => {
          const matches = !isFiltered || card.dataset.category === filter;
          card.style.display = matches ? "flex" : "none";
          if (matches) visibleCards.push(card);
        });

        if (isFiltered) {
          track.dataset.visibleCount = String(visibleCards.length);
        } else {
          delete track.dataset.visibleCount;
        }

        viewport.scrollTo({ left: 0, behavior: "auto" });

        if (hasGSAP && !prefersReducedMotion && visibleCards.length) {
          gsap.killTweensOf(visibleCards);
          gsap.fromTo(
            visibleCards,
            { opacity: 0, y: 12, scale: 0.98 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.38,
              stagger: 0.06,
              ease: "power3.out",
              overwrite: "auto",
              clearProps: "transform",
            }
          );
        } else {
          visibleCards.forEach((c) => {
            c.style.opacity = "1";
          });
        }

        requestAnimationFrame(updateTrackUI);
        if (hasScrollTrigger) ScrollTrigger.refresh();
      });
    });

    updateTrackUI();
  }

  /* ----------------------------------------
   * 5. Project Case Study Modal & Full Asset Galleries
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
      link: {
        href: "https://1drv.ms/x/c/6208953a3b414165/IQDH8ezmxoiGTLpL0dMVIZ4uARTggpuIaDCZVNIFu__ks4E?e=zo5qFt",
        label: "Open Excel workbook",
      },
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
      link: {
        href: "https://docs.google.com/spreadsheets/d/1FDJgPaxLaDwgcFNQqFMXTS8hG-IZRH9cTCRVMqC02GU/edit?usp=sharing",
        label: "Open Google Sheet",
      },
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
      desc: "Built a full-stack online furniture store featuring customer catalog browsing, vendor & sort filters, product details, authentication, transaction history, and a role-based admin panel backed by MySQL.",
      highlights: [
        "Implemented product catalog browsing with vendor filters, sorting (A–Z / Z–A), search, product detail view, cart, and order history.",
        "Built role-based authentication and an admin dashboard for managing products, vendors, users, and viewing all transactions.",
        "Modeled relational MySQL tables (products, transactions, users, vendors) and managed queries via phpMyAdmin.",
        "Structured consistent dark-theme UI across both customer storefront and administrative workflows.",
      ],
      link: {
        href: "https://github.com/nicolamarvels/furniland",
        label: "Open GitHub repo",
      },
      images: [
        { src: "assets/furniland/extra-6.jpg", caption: "Product catalog — vendor filter, sorting, and product search bar" },
        { src: "assets/furniland/extra-7.jpg", caption: "Filtered catalog — Rustika vendor sorted by Name Z–A" },
        { src: "assets/furniland1.png", caption: "Customer home — featured furniture recommendations with pricing" },
        { src: "assets/furniland/extra-2.jpg", caption: "Product detail — description, vendor location, quantity selector, and cart CTA" },
        { src: "assets/furniland/extra-3.jpg", caption: "Sign in — customer & admin authentication screen" },
        { src: "assets/furniland3.png", caption: "Customer transaction history — order summary and line items" },
        { src: "assets/furniland2.png", caption: "Admin dashboard — role-based entry to products, vendors, users, and transactions" },
        { src: "assets/furniland4.png", caption: "Admin manage products — search, vendor filter, and Edit/Delete CRUD actions" },
        { src: "assets/furniland/extra-1.png", caption: "Admin all transactions — chronological table of completed customer orders" },
        { src: "assets/furniland/extra-4.jpg", caption: "Database (phpMyAdmin) — products table schema and live records" },
        { src: "assets/furniland/extra-5.jpg", caption: "Database (phpMyAdmin) — transactions table records and totals" },
      ],
    },
    stsport: {
      tag: "System analysis & design",
      title: "StSport Information System",
      meta: "Dec 2025 · System analysis · UML, DFD, Fishbone, State, Activity, Sequence",
      desc: "Produced complete system analysis and design blueprints in Draw.io (7 diagram sheets) for a sports field booking and equipment retail platform connecting customers, partner staff, and administrators.",
      highlights: [
        "Analyzed root causes of booking discrepancies and partner onboarding friction using Fishbone diagrams.",
        "Modeled end-to-end processes and data flows with Data Flow Diagrams (DFD) and Activity Diagrams.",
        "Designed full UML suite: Use Case, Class, Sequence, and State Transition Diagrams covering bookings, payments, cancellations, and reporting.",
        "Packaged all 7 editable diagram sheets in a single Draw.io source file available for download below.",
      ],
      link: {
        href: "https://drive.google.com/file/d/1f_QghtO-7ePCTMBTXagIx0U95N5nbMsI/view?usp=sharing",
        label: "Open in Google Drive",
      },
      download: {
        href: "assets/stsport-analysis-design.drawio",
        label: "Download .drawio (7 diagrams)",
      },
      images: [
        { src: "assets/stsport1.png", caption: "UML class diagram — domain entities, relationships, and methods" },
        { src: "assets/stsport2.png", caption: "UML use case diagram — customer, partner staff, and admin interactions" },
        { src: "assets/stsport3.png", caption: "Fishbone diagrams — root-cause analysis for availability and partner issues" },
      ],
    },
    socialdoor: {
      tag: "UI/UX & prototyping",
      title: "Social Door Mobile App",
      meta: "Dec 2024 · Prototype · Figma, UI/UX, User flow · 13 screens",
      desc: "Designed an interactive mobile app concept helping users discover nearby venues, book sports facilities, browse local events, join community forums, and check live traffic CCTV updates.",
      highlights: [
        "Mapped end-to-end flows from splash & onboarding through sports booking, food & beverage discovery, events, and community forum.",
        "Crafted cohesive mobile interface components, navigation patterns, and reusable elements in Figma.",
        "Built clickable screens for facility detail, event feeds, notifications, and live CCTV traffic updates.",
        "Structured clear visual hierarchy so users can reach nearby activities in minimal taps.",
      ],
      link: {
        href: "https://www.figma.com/design/eLelUW3UvtuomoaAzJWu9e/Social-Door-UI?node-id=222-22929&t=4Ty62vPOWwrmWO4w-1",
        label: "Open Figma file",
      },
      images: [
        { src: "assets/social-door1.png", caption: "Activities screen (mockup) — sports categories, bookings, and recommendations" },
        { src: "assets/social-door2.png", caption: "Facility detail (mockup) — court rules, hours, and booking CTA" },
        { src: "assets/social-door3.png", caption: "Events discovery (mockup) — category tabs and curated local event feed" },
        { src: "assets/social-door4.png", caption: "Live traffic CCTV & community updates (mockup)" },
        { src: "assets/social-door/splashscreen.png", caption: "Splashscreen — Social Door brand introduction" },
        { src: "assets/social-door/onboarding-1.png", caption: "Onboarding 1 — discover places and activities nearby" },
        { src: "assets/social-door/onboarding-2.png", caption: "Onboarding 2 — connect with local events and communities" },
        { src: "assets/social-door/home.png", caption: "Home screen — quick navigation hub and personalized highlights" },
        { src: "assets/social-door/jelajah.png", caption: "Explore (Jelajah) — browse nearby hangouts, dining, and venues" },
        { src: "assets/social-door/jelajah-fnb.png", caption: "Food & Beverages detail — venue info and user recommendations" },
        { src: "assets/social-door/forum.png", caption: "Community forum — recommended local discussions and threads" },
        { src: "assets/social-door/notification.png", caption: "Notifications — booking confirmations and community alerts" },
        { src: "assets/social-door/cctv-list.png", caption: "Traffic CCTV list — live road condition checkpoints" },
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
                <img src="${img.src}" alt="${img.caption}" loading="lazy" />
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

      const externalLinkHtml = data.link
        ? `<a href="${data.link.href}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">${data.link.label}</a>`
        : "";

      const downloadBtnHtml = data.download
        ? `<a href="${data.download.href}" download class="btn btn-secondary">${data.download.label}</a>`
        : "";

      actionsEl.innerHTML = `
        ${externalLinkHtml}
        ${downloadBtnHtml}
        <a href="#contact" class="btn btn-secondary modal-contact-btn">Discuss this project</a>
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
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.28, ease: "power3.out" }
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

      if (wasDraggingTrack) return;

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
    initScrollTracking();
    initEntrances();
    initMobileMenu();
    initProjectsTrack();
    initModal();
  });
})();
