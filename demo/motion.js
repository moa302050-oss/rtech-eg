/* R-TECH demo — motion layer (see motion.css).
   Progressive: if this file fails the pages still work.
   Only transform/opacity are animated; no scroll handler reads layout in a loop. */
(function () {
  "use strict";
  var D = document;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. hero entrance ---------- */
  function hero() {
    var h = D.querySelector(".hero");
    if (!h) return;
    if (reduce) return;
    // start the animation on the next frame so the first paint is the "from" state
    requestAnimationFrame(function () { h.classList.add("mo-hero"); });
  }

  /* ---------- 2. scroll reveal, staggered ---------- */
  var SEL = ".card, .row, .ucard, .panel, .stat, .tile, .step, .cmp-col, .ops-card, .rrow";
  function reveal() {
    if (reduce || !("IntersectionObserver" in window)) return;
    var groups = new Map();
    [].forEach.call(D.querySelectorAll(SEL), function (el) {
      if (el.closest("#results")) return;          // results animate through flip()
      el.classList.add("mo-rv");
      var p = el.parentElement;
      var n = (groups.get(p) || 0) + 1;
      groups.set(p, n);
      var i = Math.min(n - 1, 6);
      el.style.transitionDelay = (i * 55) + "ms";
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("mo-in");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    [].forEach.call(D.querySelectorAll(".mo-rv"), function (el) { io.observe(el); });
    // safety: never leave content invisible if the observer never fires
    setTimeout(function () {
      [].forEach.call(D.querySelectorAll(".mo-rv:not(.mo-in)"), function (el) { el.classList.add("mo-in"); });
    }, 1600);
  }

  /* ---------- 3. results: FLIP on filter/sort changes ---------- */
  function flip() {
    var box = D.getElementById("results") || D.getElementById("grid");
    if (!box || reduce || box.dataset.moFlip) return;
    box.dataset.moFlip = "1";
    // first paint: the visible cards come in together
    requestAnimationFrame(function () {
      var first = [].slice.call(box.children, 0, 8);
      first.forEach(function (el, i) {
        el.classList.add("mo-enter");
        el.style.animationDelay = (i * 45) + "ms";
        setTimeout(function () { el.classList.remove("mo-enter"); el.style.animationDelay = ""; }, 760);
      });
    });
    var last = new Map();
    function measure() {
      [].forEach.call(box.children, function (el) {
        var k = el.getAttribute("data-card") || el.getAttribute("data-row");
        if (!k) return;
        var r = el.getBoundingClientRect();
        last.set(k, { x: r.left, y: r.top, w: r.width });
      });
    }
    measure();
    var pending = null;
    var mo = new MutationObserver(function () {
      if (pending) cancelAnimationFrame(pending);
      pending = requestAnimationFrame(function () {
        var fresh = [];
        [].forEach.call(box.children, function (el) {
          var k = el.getAttribute("data-card") || el.getAttribute("data-row");
          if (!k) return;
          var r = el.getBoundingClientRect();
          var old = last.get(k);
          if (old) {
            var dx = old.x - r.left, dy = old.y - r.top;
            if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
              el.classList.add("mo-flip");
              el.style.transform = "translate(" + dx + "px," + dy + "px)";
              requestAnimationFrame(function () {
                el.style.transform = "";
                setTimeout(function () { el.classList.remove("mo-flip"); el.style.willChange = ""; }, 420);
              });
            }
          } else {
            fresh.push(el);
          }
        });
        fresh.slice(0, 8).forEach(function (el, i) {
          el.classList.add("mo-enter");
          el.style.animationDelay = (i * 40) + "ms";
          setTimeout(function () { el.classList.remove("mo-enter"); el.style.animationDelay = ""; }, 700);
        });
        measure();
      });
    });
    mo.observe(box, { childList: true, subtree: false });
    window.addEventListener("resize", measure, { passive: true });
  }

  /* ---------- 4. gallery: crossfade + swipe ---------- */
  function gallery() {
    var main = D.getElementById("galMain");
    if (!main || main.dataset.moReady) return;
    main.dataset.moReady = "1";
    var host = main.closest(".gal .main") || main.parentElement;

    // crossfade whenever the image source changes (thumbs, arrows, swipe)
    var shown = main.getAttribute("src");
    new MutationObserver(function () {
      var now = main.getAttribute("src");
      if (now === shown) return;
      shown = now;
      if (reduce) return;
      if (main.animate) {
        main.animate(
          [{ opacity: 0.15, transform: "scale(1.035)" }, { opacity: 1, transform: "scale(1)" }],
          { duration: 320, easing: "cubic-bezier(.22,.61,.36,1)" }
        );
      }
    }).observe(main, { attributes: true, attributeFilter: ["src"] });

    // horizontal swipe: the image follows the finger, then snaps
    if (reduce || !host) return;
    var x0 = null, dx = 0, active = false;
    host.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1) return;
      x0 = e.touches[0].clientX; dx = 0; active = true;
      main.style.transition = "none";
    }, { passive: true });
    host.addEventListener("touchmove", function (e) {
      if (!active || x0 === null) return;
      dx = e.touches[0].clientX - x0;
      var damped = Math.max(-70, Math.min(70, dx * 0.35));
      main.style.transform = "translateX(" + damped + "px)";
    }, { passive: true });
    host.addEventListener("touchend", function () {
      if (!active) return;
      active = false;
      main.style.transition = "";
      main.style.transform = "";
      if (Math.abs(dx) > 48) {
        var btn = host.querySelector(dx < 0 ? "[data-gstep='1']" : "[data-gstep='-1']");
        if (btn) btn.click();
      }
      x0 = null; dx = 0;
    }, { passive: true });
  }

  /* ---------- 5. count up the result number ---------- */
  function counters() {
    if (reduce) return;
    var el = D.getElementById("rcount");
    if (!el) return;
    var target = parseInt((el.textContent || "").replace(/[^\d]/g, ""), 10);
    if (!target || target > 5000) return;
    var start = performance.now(), dur = 520;
    function tick(t) {
      var p = Math.min(1, (t - start) / dur);
      var v = Math.round(target * (1 - Math.pow(1 - p, 3)));
      el.textContent = String(v);
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = String(target);
    }
    el.textContent = "0";
    requestAnimationFrame(tick);
  }

  /* ---------- 6. hero parallax (cheap: one rAF per scroll burst) ---------- */
  function parallax() {
    if (reduce) return;
    var img = D.querySelector(".hero .hero-img");
    if (!img) return;
    var queued = false;
    function run() {
      queued = false;
      var y = window.pageYOffset || 0;
      if (y > 900) return;
      img.style.transform = "translate3d(0," + (y * 0.08).toFixed(1) + "px,0) scale(1.02)";
    }
    window.addEventListener("scroll", function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(run);
    }, { passive: true });
  }

  /* ---------- 7. shared element: card image -> unit hero ---------- */
  function sharedNames() {
    var hero = D.getElementById("galMain");
    if (hero) {
      var id = new URLSearchParams(location.search).get("id");
      if (id) hero.style.viewTransitionName = "u-" + id.replace(/[^A-Za-z0-9_-]/g, "");
      return;
    }
    [].forEach.call(D.querySelectorAll("#results [data-card] img"), function (img) {
      var card = img.closest("[data-card]");
      var code = card && card.getAttribute("data-card");
      if (code) img.style.viewTransitionName = "u-" + code.replace(/[^A-Za-z0-9_-]/g, "");
    });
  }

  var seen = {};
  function once(key, fn) { if (seen[key]) return; seen[key] = 1; fn(); }
  function boot() {
    once("hero", hero);
    once("reveal", reveal);
    once("flip", flip);
    once("gallery", gallery);
    once("counters", counters);
    once("parallax", parallax);
    once("shared", sharedNames);
  }
  // v10.js renders the gallery and the results on DOMContentLoaded, so boot
  // after that, then once more when everything (images included) has landed.
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", function () { setTimeout(boot, 0); });
  else setTimeout(boot, 0);
  window.addEventListener("load", function () { setTimeout(boot, 30); });
})();
