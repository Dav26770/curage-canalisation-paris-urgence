/* ============================================================
   CURAGE CANALISATION PARIS URGENCE — main.js (vanilla)
   Industriel kinétique : reveal, parallax, compteurs,
   marquee, hazard, contrastes brutaux, micro-interactions.
   ============================================================ */
(function () {
  "use strict";

  var prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ---------- MENU MOBILE ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var navLinks = document.getElementById("nav-links");
  if (toggle && navLinks) {
    toggle.addEventListener("click", function () {
      var open = navLinks.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    });
    navLinks.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        navLinks.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navLinks.classList.contains("open")) {
        navLinks.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
        toggle.focus();
      }
    });
  }

  /* ---------- HEADER SCROLLED + STICKY CALL BAR ---------- */
  var header = document.querySelector(".site-header");
  var callbar = document.querySelector(".callbar");
  var lastY = 0;
  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if (header) header.classList.toggle("scrolled", y > 12);
    if (callbar) callbar.classList.toggle("show", y > 480);
    lastY = y;
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Early-return on heavy animations when reduced motion */
  if (prefersReduced) {
    document
      .querySelectorAll(".reveal, .reveal-stagger, .slide-title, .flip-in")
      .forEach(function (el) {
        el.classList.add("in-view");
      });
    document.querySelectorAll("[data-count]").forEach(function (el) {
      el.textContent = el.getAttribute("data-count");
    });
    return;
  }

  /* ---------- SCROLL REVEAL (IntersectionObserver) ---------- */
  var revealEls = document.querySelectorAll(
    ".reveal, .reveal-stagger, .slide-title, .flip-in"
  );
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.12 }
    );
    revealEls.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("in-view");
    });
  }

  /* ---------- ANIMATED COUNTERS ---------- */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var decimals = (el.getAttribute("data-count").split(".")[1] || "").length;
    var dur = 1600;
    var start = null;
    function ease(t) {
      return 1 - Math.pow(1 - t, 3);
    }
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var val = target * ease(p);
      el.textContent = decimals
        ? val.toFixed(decimals)
        : Math.round(val).toLocaleString("fr-FR");
      if (p < 1) requestAnimationFrame(step);
      else
        el.textContent = decimals
          ? target.toFixed(decimals)
          : target.toLocaleString("fr-FR");
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window && counters.length) {
    var cio = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            cio.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach(function (c) {
      cio.observe(c);
    });
  }

  /* ---------- HERO PARALLAX (rAF) ---------- */
  var heroImg = document.querySelector(".hero__media img");
  var grid = document.querySelector(".hero__grid");
  var ticking = false;
  function parallax() {
    var y = window.pageYOffset || 0;
    if (y < 900) {
      if (heroImg) heroImg.style.transform = "translate3d(0," + y * 0.18 + "px,0) scale(1.04)";
      if (grid) grid.style.transform = "translate3d(0," + y * 0.32 + "px,0)";
    }
    ticking = false;
  }
  if (heroImg) {
    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          requestAnimationFrame(parallax);
          ticking = true;
        }
      },
      { passive: true }
    );
    parallax();
  }

  /* ---------- MARQUEE : duplicate items for seamless loop ---------- */
  document.querySelectorAll(".marquee__track").forEach(function (track) {
    track.innerHTML += track.innerHTML;
  });

  /* ---------- HAZARD STRIPE animation toggle (signature) ---------- */
  document.querySelectorAll(".hazard").forEach(function (h) {
    h.classList.add("hazard-anim");
  });

  /* ---------- MICRO-INTERACTION : magnetic tilt on cards ---------- */
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (fine) {
    document.querySelectorAll("[data-tilt]").forEach(function (el) {
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        var rx = ((e.clientY - r.top) / r.height - 0.5) * -5;
        var ry = ((e.clientX - r.left) / r.width - 0.5) * 5;
        el.style.transform =
          "perspective(700px) rotateX(" + rx + "deg) rotateY(" + ry + "deg) translateY(-6px)";
      });
      el.addEventListener("mouseleave", function () {
        el.style.transform = "";
      });
    });
  }

  /* ---------- SIGNATURE : brutal contrast flicker on primary words ---------- */
  /* subtle one-shot highlight sweep on .hl when entering view */
  var hlEls = document.querySelectorAll(".section-title .hl");
  if ("IntersectionObserver" in window && hlEls.length) {
    var hio = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var el = entry.target;
            el.style.transition = "color .35s steps(2)";
            el.style.color = "var(--c-dark-800)";
            setTimeout(function () {
              el.style.color = "";
            }, 220);
            hio.unobserve(el);
          }
        });
      },
      { threshold: 0.8 }
    );
    hlEls.forEach(function (el) {
      hio.observe(el);
    });
  }

  /* ---------- FOOTER YEAR safety ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = "2026";
  });
})();
