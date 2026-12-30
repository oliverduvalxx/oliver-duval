(function () {
  "use strict";

  // Mobile nav toggle
  var toggle = document.getElementById("nav-toggle");
  var nav = document.getElementById("main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // Toast helper
  window.ODToast = function (msg) {
    var el = document.getElementById("od-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "od-toast";
      el.className = "toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("is-visible");
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove("is-visible"); }, 2600);
  };

  // Lightweight UTM Attribution (?src=yt|tt|fb|tg)
  var params = new URLSearchParams(window.location.search);
  var src = (params.get("src") || "").toLowerCase().replace(/[^a-z0-9_-]/g, "");
  var allowed = ["yt", "tt", "fb", "ig", "li", "x", "tg", "search", "direct"];
  if (src && allowed.indexOf(src) !== -1) {
    try { localStorage.setItem("od_hub_src", src); } catch (e) {}
  } else {
    try { src = localStorage.getItem("od_hub_src") || "direct"; } catch (e) { src = "direct"; }
  }

  document.querySelectorAll("a[data-track-offer]").forEach(function (link) {
    var href = link.getAttribute("href") || "";
    var offerId = link.getAttribute("data-track-offer") || "";
    // Preserve Telegram & Amazon links cleanly; append UTM to Gumroad / owned checkout URLs
    if (href.indexOf("gumroad.com") !== -1) {
      try {
        var u = new URL(href);
        u.searchParams.set("utm_source", src);
        u.searchParams.set("utm_medium", "editorial_hub");
        u.searchParams.set("utm_campaign", "oliver_duval_hub");
        if (offerId) u.searchParams.set("utm_content", offerId);
        link.setAttribute("href", u.toString());
      } catch (e) {}
    }
    link.addEventListener("click", function () {
      try {
        var key = "od_clicks_" + (offerId || "unknown");
        var n = parseInt(localStorage.getItem(key) || "0", 10) || 0;
        localStorage.setItem(key, String(n + 1));
      } catch (e) {}
    });
  });

  // Search & Category Filtering on Index/Dossier Lists
  var searchBox = document.getElementById("dossier-search");
  var filterBtns = document.querySelectorAll("[data-filter-cat]");
  var cards = document.querySelectorAll("[data-dossier-card]");
  var activeCat = "all";

  function applyFilter() {
    if (!cards.length) return;
    var q = (searchBox ? searchBox.value : "").trim().toLowerCase();
    var visible = 0;
    cards.forEach(function (card) {
      var cat = (card.getAttribute("data-category") || "").toLowerCase();
      var hay = (card.getAttribute("data-search") || "").toLowerCase();
      var catOk = activeCat === "all" || cat === activeCat;
      var qOk = !q || hay.indexOf(q) !== -1;
      var show = catOk && qOk;
      card.style.display = show ? "" : "none";
      if (show) visible++;
    });
    var empty = document.getElementById("dossier-empty");
    if (empty) empty.style.display = visible === 0 ? "block" : "none";
  }

  if (searchBox) searchBox.addEventListener("input", applyFilter);
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeCat = (btn.getAttribute("data-filter-cat") || "all").toLowerCase();
      filterBtns.forEach(function (b) { b.classList.remove("is-active"); });
      btn.classList.add("is-active");
      applyFilter();
    });
  });
})();
