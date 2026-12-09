(function () {
  "use strict";

  var ACTIVE_CLASS = "is-section-active";
  var POPPED_CLASS = "is-popped";

  function initAccessibilityEnhancements() {
    initAccessibleNav();
    initAccessibleFaqs();
    markActiveNavLink();
    initHeaderScrollProgress();
    initInteractiveSections();
    initScrollReveals();
  }

  function initAccessibleNav() {
    var menuBtn = document.querySelector(".header-menu-button");
    var navDrawer = document.querySelector(".header-navigation-wrapper.middle");
    if (!menuBtn || !navDrawer) return;

    menuBtn.setAttribute("role", "button");
    menuBtn.setAttribute("tabindex", "0");
    menuBtn.setAttribute("aria-label", "Toggle navigation menu");
    menuBtn.setAttribute("aria-expanded", "false");

    function setOpen(open) {
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      navDrawer.classList.toggle("is-mobile-open", open);
    }

    menuBtn.addEventListener("click", function (e) {
      e.preventDefault();
      var isOpen = navDrawer.classList.contains("is-mobile-open");
      setOpen(!isOpen);
    });

    menuBtn.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        var isOpen = navDrawer.classList.contains("is-mobile-open");
        setOpen(!isOpen);
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navDrawer.classList.contains("is-mobile-open")) {
        setOpen(false);
        menuBtn.focus();
      }
    });

    navDrawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        if (navDrawer.classList.contains("is-mobile-open")) {
          setOpen(false);
        }
      });
    });
  }

  function initAccessibleFaqs() {
    var faqItems = document.querySelectorAll(".faq-question");
    faqItems.forEach(function (item, idx) {
      var trigger = item.querySelector(".faq-question-upper");
      var panel = item.querySelector(".faq-question-lower");
      var inner = item.querySelector(".faq-question-lower-inner");
      if (!trigger || !panel) return;

      var panelId = panel.id || "faq-panel-" + (idx + 1);
      panel.id = panelId;
      if (trigger.tagName !== "BUTTON") {
        trigger.setAttribute("role", "button");
        trigger.setAttribute("tabindex", "0");
      }
      trigger.setAttribute("aria-controls", panelId);

      function isExpanded() {
        return (
          trigger.getAttribute("aria-expanded") === "true" ||
          (panel.style.height && panel.style.height !== "0px" && panel.style.height !== "0")
        );
      }

      function setExpanded(expand) {
        trigger.setAttribute("aria-expanded", expand ? "true" : "false");
        item.classList.toggle(ACTIVE_CLASS, expand);
        panel.style.transition = "height 0.28s ease";
        panel.style.overflow = "hidden";
        if (expand) {
          panel.style.height = "auto";
          var targetHeight = panel.scrollHeight + "px";
          panel.style.height = targetHeight;
          if (inner) {
            inner.style.transition = "opacity 0.25s ease";
            inner.style.opacity = "1";
          }
        } else {
          panel.style.height = "0px";
          if (inner) inner.style.opacity = "0";
        }
      }

      var initial = isExpanded();
      trigger.setAttribute("aria-expanded", initial ? "true" : "false");
      item.classList.toggle(ACTIVE_CLASS, initial);

      trigger.addEventListener("click", function () {
        var next = !isExpanded();
        window.requestAnimationFrame(function () {
          setExpanded(next);
        });
      });

      if (trigger.tagName !== "BUTTON") {
        trigger.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setExpanded(!isExpanded());
          }
        });
      }
    });
  }

  function markActiveNavLink() {
    var current = window.location.pathname.replace(/\/+$/, "") || "/";
    var navLinks = document.querySelectorAll(".header-nav-link");
    navLinks.forEach(function (link) {
      var listItem = link.closest(".header-nav-list-item");
      var isMobileOnly = listItem && listItem.classList.contains("mobile-only");
      if (!isMobileOnly && !link.getAttribute("data-nav-label")) {
        var labelText = (link.textContent || "").trim();
        if (labelText) link.setAttribute("data-nav-label", labelText);
      }

      try {
        var href = new URL(link.href, window.location.origin).pathname.replace(/\/+$/, "") || "/";
        var isProjectSub = href === "/portfolio" && current.indexOf("/projects/") === 0;
        if (href === current || (href !== "/" && current.indexOf(href + "/") === 0) || isProjectSub) {
          link.setAttribute("aria-current", "page");
        } else {
          link.removeAttribute("aria-current");
        }
      } catch (_) {}

      link.addEventListener("click", function () {
        navLinks.forEach(function (other) {
          other.classList.remove(POPPED_CLASS);
        });
        link.classList.add(POPPED_CLASS);
      });
    });
  }

  function initHeaderScrollProgress() {
    var container = document.querySelector(".header-container");
    if (!container) return;

    var bar = container.querySelector(".header-scroll-progress");
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "header-scroll-progress";
      bar.setAttribute("aria-hidden", "true");
      container.appendChild(bar);
    }

    var ticking = false;
    function updateProgress() {
      ticking = false;
      var scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      var maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;
      container.style.setProperty("--scroll-progress", ratio.toFixed(4));
    }

    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(updateProgress);
        }
      },
      { passive: true }
    );
    updateProgress();
  }

  function clearGroupActive(elements, except) {
    elements.forEach(function (el) {
      if (el !== except) {
        el.classList.remove(ACTIVE_CLASS);
        if (el.hasAttribute("aria-pressed")) {
          el.setAttribute("aria-pressed", "false");
        }
      }
    });
  }

  function bindButtonLikeCards(selector, onActivate) {
    var cards = Array.prototype.slice.call(document.querySelectorAll(selector));
    if (!cards.length) return;

    cards.forEach(function (card, index) {
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.setAttribute("aria-pressed", "false");

      function toggle() {
        var next = !card.classList.contains(ACTIVE_CLASS);
        clearGroupActive(cards, card);
        card.classList.toggle(ACTIVE_CLASS, next);
        card.setAttribute("aria-pressed", next ? "true" : "false");
        if (onActivate) onActivate(card, index, next);
      }

      card.addEventListener("click", function (e) {
        if (e.target.closest("a, button, input, select, textarea")) return;
        toggle();
      });

      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      });
    });
  }

  function initInteractiveSections() {
    // 1. Pure non-link interactive cards: Home Approach Pillars & About Process Steps
    bindButtonLikeCards(".text-layout-two-main-content");

    bindButtonLikeCards(
      ".text-layout-four-main-content.sequential-process .text-layout-four-content-wrapper",
      function (_card, idx, active) {
        var line = document.querySelector(".text-layout-four-divider-line-highlight");
        if (line) {
          line.style.width = active ? ((idx + 1) * 25) + "%" : "100%";
        }
      }
    );

    // 2. General clickable section panels (which may hold links or form fields)
    var panelSelector = [
      ".text-layout-one-subtitle-wrapper",
      ".text-layout-one-main-content-wrapper",
      ".text-layout-three-main-content",
      ".hero-layout-two-lower",
      ".hero-layout-four-lower-left-content",
      ".hero-layout-four-lower-right-content",
      ".portfolio-layout-two-collection-item",
      ".aeo-question-card",
      ".aeo-bullets",
      ".aeo-quote"
    ].join(", ");

    var panels = Array.prototype.slice.call(document.querySelectorAll(panelSelector));
    panels.forEach(function (panel) {
      panel.addEventListener("click", function (e) {
        var hitInteractive = e.target.closest("a, button, input, select, textarea, label");
        if (hitInteractive) {
          clearGroupActive(panels, panel);
          panel.classList.add(ACTIVE_CLASS);
          return;
        }
        var next = !panel.classList.contains(ACTIVE_CLASS);
        clearGroupActive(panels, panel);
        panel.classList.toggle(ACTIVE_CLASS, next);
      });

      panel.addEventListener("focusin", function () {
        clearGroupActive(panels, panel);
        panel.classList.add(ACTIVE_CLASS);
      });
    });

    // 3. Immediate popped highlight when clicking showcase media links
    var mediaLinks = document.querySelectorAll(
      ".navigation-layout-one-collection-link, .portfolio-layout-one-collection-link, .services-layout-one-link-wrapper, .hero-layout-one-link-wrapper"
    );
    mediaLinks.forEach(function (link) {
      link.addEventListener("pointerdown", function () {
        link.classList.add(ACTIVE_CLASS);
      });
      link.addEventListener("click", function () {
        link.classList.add(ACTIVE_CLASS);
      });
    });
  }

  function initScrollReveals() {
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var targets = document.querySelectorAll(
      ".text-layout-two-main-content, .text-layout-four-content-wrapper, .portfolio-layout-two-collection-item, .aeo-question-card"
    );
    if (!targets.length) return;

    var belowFold = [];
    var thresholdY = window.innerHeight * 0.95;
    targets.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top > thresholdY) {
        el.setAttribute("data-reveal-ready", "true");
        belowFold.push(el);
      }
    });

    if (!belowFold.length) return;

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var el = entry.target;
            el.classList.add("is-inview");
            io.unobserve(el);
            window.setTimeout(function () {
              el.removeAttribute("data-reveal-ready");
              el.classList.remove("is-inview");
            }, 520);
          }
        });
      },
      { threshold: 0.06, rootMargin: "0px 0px -30px 0px" }
    );

    belowFold.forEach(function (el) {
      io.observe(el);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAccessibilityEnhancements);
  } else {
    initAccessibilityEnhancements();
  }
})();
