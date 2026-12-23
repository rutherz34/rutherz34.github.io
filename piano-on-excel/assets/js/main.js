/* Piano on Excel website: header, menu, fade-in, download size and the demo keyboard. */
(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("js");

  // Pages in pages/ set data-base="../" on <body> so paths reach the assets.
  var base = document.body.getAttribute("data-base") || "";

  // Header turns translucent once the page scrolls.
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Menu button on small screens.
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Fade sections in as they come into view.
  var reveals = document.querySelectorAll(".reveal");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!("IntersectionObserver" in window) || reduce) {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  // Count clicks on Download and "Build it!" buttons in a Google Sheet (Apps
  // Script web app: apps-script/click-log.gs). Empty = logging is off.
  var CLICK_LOG_ENDPOINT = "https://script.google.com/macros/s/AKfycbyqzK0V6c5vilid0CYe23m5PJ6flzmVCx3mtkmPkqtfYyCcNY3B2qUWa6wsnrZmDGCafA/exec";

  function clickEvent(href) {
    if (/\.zip(\?|#|$)/i.test(href)) return "download_zip";
    if (/\.csv(\?|#|$)/i.test(href)) return "download_csv";
    if (/\.(pdf|txt)(\?|#|$)/i.test(href)) return "download_doc";
    if (/gumroad\.com/i.test(href)) return "build_it";
    return "";
  }

  document.addEventListener("click", function (e) {
    if (!CLICK_LOG_ENDPOINT || !window.fetch) return;
    try {
      var a = e.target.closest("a[href]");
      if (!a) return;
      var href = a.getAttribute("href");
      var event = clickEvent(href);
      if (!event) return;
      var place = a.closest("header") ? "header" : a.closest("footer") ? "footer" : "";
      if (!place) {
        var section = a.closest("section");
        place = (section && (section.id || section.className.split(" ")[0])) || "page";
      }
      var text = (a.textContent || "").replace(/\s+/g, " ").trim();
      fetch(CLICK_LOG_ENDPOINT, {
        method: "POST",
        mode: "no-cors",
        keepalive: true,
        body: JSON.stringify({
          clickedAt: new Date().toISOString(),
          event: event,
          label: text + " (" + place + ")",
          page: location.pathname,
          href: href
        })
      }).catch(function () {});
    } catch (err) {}
  });

  // Show the size of the download, written by sync_release.sh. From file:// the
  // request fails, and the buttons simply show no size.
  var metas = document.querySelectorAll("[data-download-size]");
  if (metas.length && window.fetch) {
    fetch(base + "assets/downloads/version.json")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (info) {
        if (!info || !info.size) return;
        metas.forEach(function (el) { el.textContent = info.size; });
      })
      .catch(function () {});
  }

  // The demo keyboard: one octave, C4 to C5.
  var keyboard = document.querySelector(".keyboard");
  if (!keyboard) return;

  var keys = keyboard.querySelectorAll(".key");
  var byLetter = {};

  keys.forEach(function (key) {
    var letter = (key.getAttribute("data-key") || "").toLowerCase();
    if (letter) byLetter[letter] = key;
  });

  function play(key) {
    var note = key.getAttribute("data-note");
    // A fresh Audio each time, so fast repeats and chords overlap like a piano.
    var audio = new Audio(base + "assets/audio/" + note + ".mp3");
    audio.play().catch(function () {});
    key.classList.add("is-down");
    clearTimeout(key._t);
    key._t = setTimeout(function () { key.classList.remove("is-down"); }, 220);
  }

  keyboard.addEventListener("pointerdown", function (e) {
    var key = e.target.closest(".key");
    if (key) { e.preventDefault(); play(key); }
  });
  // Enter or Space on a focused key (pointer clicks are handled above).
  keyboard.addEventListener("keydown", function (e) {
    var key = e.target.closest(".key");
    if (key && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); play(key); }
  });

  // Typing plays notes, as on the Piano sheet, unless the reader is in a form field.
  document.addEventListener("keydown", function (e) {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || e.target.isContentEditable) return;
    var key = byLetter[(e.key || "").toLowerCase()];
    if (key) play(key);
  });
})();
