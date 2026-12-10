/* Time for Important — progressive enhancement. The site works without JS:
   every category is visible, and search falls back to the library. */
(function () {
  "use strict";

  // Keep old directory anchors useful when the secondary directory is closed.
  function revealDirectoryAnchor() {
    var id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { return; }
    if (!id) return;
    var target = document.getElementById(id);
    if (!target) return;
    var details = target.closest("details");
    if (details) { details.open = true; target.scrollIntoView(); }
  }
  revealDirectoryAnchor();
  window.addEventListener("hashchange", revealDirectoryAnchor);

  var reduceMotion = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

  /* ------------------------------------------------------------ hero rotor
     "time for important ..." — the ellipsis blinks, becomes a word, returns.
     The visible rotation is aria-hidden; the h1 carries a stable label. */
  function initRotor() {
    var rotor = document.querySelector("[data-rotor]");
    if (!rotor) return;
    var slot = rotor.querySelector(".rotor-current");
    var words;
    try { words = JSON.parse(rotor.getAttribute("data-words")); } catch (e) { return; }
    var DOTS_MS = 1000, WORD_MS = 2200, FADE_MS = 280;
    var timer = null, i = 0, running = false;

    function later(fn, ms) { timer = window.setTimeout(fn, ms); }

    function showDots() {
      if (!running) return;
      slot.classList.remove("is-out", "is-word");
      slot.textContent = "...";
      slot.classList.toggle("is-dots", !(reduceMotion && reduceMotion.matches));
      later(toWord, DOTS_MS);
    }
    function toWord() {
      if (!running) return;
      function reveal() {
        slot.classList.remove("is-dots", "is-out");
        slot.textContent = words[i % words.length];
        slot.classList.add("is-word");
        i += 1;
        later(toDots, WORD_MS);
      }
      // Reduced motion removes visual effects, not the changing words.
      if (reduceMotion && reduceMotion.matches) reveal();
      else {
        slot.classList.add("is-out");
        later(reveal, FADE_MS);
      }
    }
    function toDots() {
      if (!running) return;
      if (reduceMotion && reduceMotion.matches) showDots();
      else {
        slot.classList.add("is-out");
        later(showDots, FADE_MS);
      }
    }
    function start() {
      if (running) return;
      running = true;
      showDots();
    }
    function apply() {
      running = false;
      window.clearTimeout(timer);
      slot.classList.remove("is-dots", "is-out");
      start();
    }
    apply();
    if (reduceMotion) {
      if (reduceMotion.addEventListener) reduceMotion.addEventListener("change", apply);
      else if (reduceMotion.addListener) reduceMotion.addListener(apply);
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { running = false; window.clearTimeout(timer); }
      else apply();
    });
  }

  /* ------------------------------------------------------------ tabs
     WAI-ARIA tabs with automatic activation. Hash (#by-business etc.)
     selects a tab, so routes can be shared and Back restores the choice. */
  function initTabs() {
    var root = document.querySelector("[data-tabs]");
    if (!root) return;
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });

    function select(idx, focus, updateHash) {
      tabs.forEach(function (t, j) {
        var on = j === idx;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        panels[j].hidden = !on;
      });
      if (focus) tabs[idx].focus();
      if (updateHash && window.history && history.replaceState) {
        history.replaceState(null, "", "#" + panels[idx].id);
      }
    }
    function fromHash() {
      var id = (location.hash || "").slice(1);
      for (var j = 0; j < panels.length; j++) {
        if (panels[j].id === id) {
          select(j, false, false);
          return true;
        }
      }
      return false;
    }

    tabs.forEach(function (t, j) {
      t.addEventListener("click", function () { select(j, false, true); });
      t.addEventListener("keydown", function (ev) {
        var k = ev.key, n = tabs.length, target = null;
        if (k === "ArrowRight") target = (j + 1) % n;
        else if (k === "ArrowLeft") target = (j - 1 + n) % n;
        else if (k === "Home") target = 0;
        else if (k === "End") target = n - 1;
        if (target !== null) { ev.preventDefault(); select(target, true, true); }
      });
    });
    if (!fromHash()) select(0, false, false);
    if (fromHash()) {
      var lib = document.getElementById("library");
      if (lib) lib.scrollIntoView();
    }
    window.addEventListener("hashchange", fromHash);
  }

  /* ------------------------------------------------------------ search */
  function norm(s) {
    return (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/&/g, " and ");
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function initSearch() {
    var data = document.getElementById("search-index");
    var list = document.getElementById("search-results");
    if (!data || !list) return;
    var index = JSON.parse(data.textContent);
    var input = document.getElementById("search-q");
    var status = document.getElementById("search-status");
    var empty = document.getElementById("search-empty");
    index.forEach(function (it) {
      it._name = norm(it.name);
      it._summary = norm(it.summary + " " + (it.aliases || []).join(" "));
      it._cats = norm(it.categories.join(" ") + " " + it.groups.join(" "));
    });

    function score(it, terms) {
      var total = 0;
      for (var i = 0; i < terms.length; i++) {
        var t = terms[i], s = 0;
        var stem = t.length > 4 ? t.replace(/(ies|es|s)$/, "") : t;
        if (it._name.indexOf(stem) !== -1) s = it._name.indexOf(t) === 0 ? 12 : 8;
        else if (it._cats.indexOf(stem) !== -1) s = 5;
        else if (it._summary.indexOf(stem) !== -1) s = 3;
        if (!s) return 0;
        total += s;
      }
      if (it.type === "category") total -= 1;
      return total;
    }

    function render(q) {
      var terms = norm(q).split(/[^a-z0-9]+/).filter(function (t) { return t.length > 1 || /\d/.test(t); });
      list.innerHTML = "";
      empty.hidden = true;
      if (!terms.length) {
        status.textContent = q.trim() ? "Type at least two letters to search." : "Type a task, a tool or a kind of business.";
        return;
      }
      var hits = index.map(function (it) { return { it: it, s: score(it, terms) }; })
        .filter(function (h) { return h.s > 0; })
        .sort(function (a, b) { return b.s - a.s || a.it.name.localeCompare(b.it.name); });
      var agents = hits.filter(function (h) { return h.it.type !== "category"; }).length;
      var cats = hits.length - agents;
      if (!hits.length) {
        status.textContent = "No results for “" + q.trim() + "”.";
        empty.hidden = false;
        return;
      }
      var parts = [];
      if (agents) parts.push(agents + (agents === 1 ? " agent" : " agents"));
      if (cats) parts.push(cats + (cats === 1 ? " category" : " categories"));
      status.textContent = parts.join(" and ") + " for “" + q.trim() + "”.";
      list.innerHTML = hits.map(function (h) {
        var it = h.it;
        var isCat = it.type === "category";
        var meta = isCat ? "Category · " + esc(it.groups.join(", ")) : esc(it.categories.join(", "));
        return '<li class="agent-row">' +
          '<img class="agent-icon" src="' + esc(it.icon) + '" width="56" height="56" alt="" loading="lazy">' +
          '<div class="agent-row-body"><h2 class="agent-row-title"><a href="' + esc(it.url) + '">' + esc(it.name) + "</a></h2>" +
          "<p>" + esc(it.summary) + '</p><p class="result-cats">' + meta + "</p></div>" +
          (isCat ? "" : '<span class="status">' + esc(it.status) + "</span>") + "</li>";
      }).join("");
    }

    var params = new URLSearchParams(location.search);
    var q0 = params.get("q") || "";
    input.value = q0;
    render(q0);
    var t = null;
    input.addEventListener("input", function () {
      window.clearTimeout(t);
      t = window.setTimeout(function () {
        render(input.value);
        var url = input.value.trim() ? "?q=" + encodeURIComponent(input.value.trim()) : location.pathname;
        if (history.replaceState) history.replaceState(null, "", url);
      }, 120);
    });
    input.form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      render(input.value);
      if (history.replaceState) history.replaceState(null, "", "?q=" + encodeURIComponent(input.value.trim()));
    });
  }

  /* ------------------------------------------------------------ copy button
     Only rendered when a real package with a launch instruction exists. */
  function initCopy() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-copy]"), function (btn) {
      btn.addEventListener("click", function () {
        var src = document.querySelector(btn.getAttribute("data-copy"));
        var out = btn.parentNode.querySelector(".copy-status");
        if (!src || !navigator.clipboard) { if (out) out.textContent = "Select the text above and copy it."; return; }
        navigator.clipboard.writeText(src.textContent).then(function () {
          if (out) out.textContent = "Copied.";
        }, function () {
          if (out) out.textContent = "Could not copy. Select the text above and copy it.";
        });
      });
    });
  }

  function ready(fn) {
    if (document.readyState !== "loading") fn(); else document.addEventListener("DOMContentLoaded", fn);
  }
  function initWorkflowDiagram() {
    document.querySelectorAll('[data-workflow-feature]').forEach(function (feature) {
      var viewport = feature.querySelector('[data-workflow-canvas]');
      var image = feature.querySelector('[data-workflow-image]');
      function fitDiagram() {
        image.style.width = '100%';
        image.style.height = document.fullscreenElement === feature ? '100%' : 'auto';
        feature.classList.remove('is-zoomed');
        viewport.scrollLeft = 0; viewport.scrollTop = 0;
      }
      feature.querySelectorAll('[data-workflow-zoom]').forEach(function (button) {
        button.addEventListener('click', function () {
          var mode = button.getAttribute('data-workflow-zoom');
          if (mode === 'fit') { fitDiagram(); return; }
          var previous = image.getBoundingClientRect().width;
          var centre = (viewport.scrollLeft + viewport.clientWidth / 2) / previous;
          var width = Math.max(320, Math.min(4000, previous * (mode === 'in' ? 1.25 : 0.8)));
          image.style.width = width + 'px'; image.style.height = 'auto'; feature.classList.add('is-zoomed');
          viewport.scrollLeft = Math.max(0, centre * width - viewport.clientWidth / 2);
        });
      });
      var full = feature.querySelector('[data-workflow-fullscreen]');
      if (!feature.requestFullscreen) full.hidden = true;
      full.addEventListener('click', function () {
        var request = document.fullscreenElement ? document.exitFullscreen() : feature.requestFullscreen();
        if (request && request.catch) request.catch(function () { full.textContent = 'Open full size above'; });
      });
      document.addEventListener('fullscreenchange', function () { full.textContent = document.fullscreenElement === feature ? 'Exit full screen' : 'Full screen'; fitDiagram(); });
    });
  }
  ready(function () { initRotor(); initTabs(); initSearch(); initCopy(); initWorkflowDiagram(); });
})();
