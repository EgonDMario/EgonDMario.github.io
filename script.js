(function () {
  "use strict";

  var root = document.documentElement;
  var header = document.getElementById("site-header");
  var progressBar = document.getElementById("scroll-progress");
  var themeToggle = document.getElementById("theme-toggle");
  var menuToggle = document.getElementById("menu-toggle");
  var mobileDrawer = document.getElementById("mobile-drawer");
  var yearEl = document.getElementById("current-year");

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ---------- Theme Toggle ---------- */
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var isDark = root.getAttribute("data-theme") === "dark";
      var next = isDark ? "light" : "dark";
      if (next === "dark") {
        root.setAttribute("data-theme", "dark");
      } else {
        root.removeAttribute("data-theme");
      }
      try {
        localStorage.setItem("egon-theme", next);
      } catch (e) {}
    });
  }

  /* ---------- Mobile Menu ---------- */
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", function () {
      var open = mobileDrawer.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    });

    mobileDrawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        mobileDrawer.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation menu");
      });
    });
  }

  /* ---------- Scroll Header & Progress Line ---------- */
  function updateScroll() {
    var scrollY = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle("is-scrolled", scrollY > 12);
    }
    if (progressBar) {
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var pct = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;
      progressBar.style.width = pct.toFixed(2) + "%";
    }
  }
  window.addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();

  /* ---------- Active Nav Highlight ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-links a[href^='#']"));
  var sections = navLinks
    .map(function (a) {
      return document.querySelector(a.getAttribute("href"));
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var id = "#" + entry.target.id;
            navLinks.forEach(function (a) {
              a.classList.toggle("is-active", a.getAttribute("href") === id);
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach(function (sec) {
      navObserver.observe(sec);
    });
  }

  /* ---------- Scroll Reveal ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var revealObserver = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------- Stellar Enclosure Domain Tabs (with Keyboard Arrows) ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".domain-tab"));
  var panels = Array.prototype.slice.call(document.querySelectorAll(".domain-panel"));

  function activateTab(targetTab) {
    var targetId = targetTab.getAttribute("aria-controls");
    tabs.forEach(function (tab) {
      var active = tab === targetTab;
      tab.setAttribute("aria-selected", String(active));
      tab.setAttribute("tabindex", active ? "0" : "-1");
    });
    panels.forEach(function (panel) {
      panel.hidden = panel.id !== targetId;
    });
  }

  tabs.forEach(function (tab, index) {
    tab.setAttribute("tabindex", tab.getAttribute("aria-selected") === "true" ? "0" : "-1");
    tab.addEventListener("click", function () {
      activateTab(tab);
    });
    tab.addEventListener("keydown", function (e) {
      var nextIndex = null;
      if (e.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
      if (e.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
      if (e.key === "Home") nextIndex = 0;
      if (e.key === "End") nextIndex = tabs.length - 1;
      if (nextIndex !== null) {
        e.preventDefault();
        tabs[nextIndex].focus();
        activateTab(tabs[nextIndex]);
      }
    });
  });

  /* ---------- Experience Accordion ---------- */
  var expTriggers = document.querySelectorAll(".exp-trigger");
  expTriggers.forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute("aria-controls"));
    var label = btn.querySelector(".exp-toggle-label");
    function syncLabel(expanded) {
      if (!label) return;
      var textNode = label.firstChild;
      if (textNode && textNode.nodeType === Node.TEXT_NODE) {
        textNode.nodeValue = expanded ? "Hide details " : "View details ";
      }
    }
    syncLabel(btn.getAttribute("aria-expanded") === "true");

    btn.addEventListener("click", function () {
      var expanded = btn.getAttribute("aria-expanded") === "true";
      var next = !expanded;
      btn.setAttribute("aria-expanded", String(next));
      if (panel) panel.hidden = !next;
      syncLabel(next);
    });
  });

  /* ---------- Tech Stack Filter ---------- */
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll(".filter-btn"));
  var stackGroups = Array.prototype.slice.call(document.querySelectorAll(".stack-group"));

  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var filter = btn.getAttribute("data-filter");
      filterBtns.forEach(function (b) {
        b.setAttribute("aria-pressed", String(b === btn));
      });
      stackGroups.forEach(function (group) {
        var match = filter === "all" || group.getAttribute("data-category") === filter;
        group.hidden = !match;
      });
    });
  });

  /* ---------- Copy GitHub Handle ---------- */
  var copyBtn = document.getElementById("copy-handle-btn");
  if (copyBtn) {
    var resetTimer;
    copyBtn.addEventListener("click", function () {
      var text = "EgonDMario";
      function markCopied() {
        copyBtn.textContent = "Copied";
        copyBtn.classList.add("is-copied");
        clearTimeout(resetTimer);
        resetTimer = setTimeout(function () {
          copyBtn.textContent = "Copy handle";
          copyBtn.classList.remove("is-copied");
        }, 2000);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(markCopied).catch(function () {
          fallbackCopy(text, markCopied);
        });
      } else {
        fallbackCopy(text, markCopied);
      }
    });
  }

  function fallbackCopy(text, cb) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      cb();
    } catch (e) {}
    document.body.removeChild(ta);
  }
})();
