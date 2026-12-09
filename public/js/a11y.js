(function () {
  "use strict";

  function initAccessibilityEnhancements() {
    initAccessibleNav();
    initAccessibleFaqs();
    markActiveNavLink();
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

      trigger.setAttribute("aria-expanded", isExpanded() ? "true" : "false");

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
    document.querySelectorAll(".header-nav-link").forEach(function (link) {
      try {
        var href = new URL(link.href, window.location.origin).pathname.replace(/\/+$/, "") || "/";
        var isProjectSub = href === "/portfolio" && current.indexOf("/projects/") === 0;
        if (href === current || (href !== "/" && current.indexOf(href + "/") === 0) || isProjectSub) {
          link.setAttribute("aria-current", "page");
        } else {
          link.removeAttribute("aria-current");
        }
      } catch (_) {}
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAccessibilityEnhancements);
  } else {
    initAccessibilityEnhancements();
  }
})();
