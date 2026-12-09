(function () {
  function applyAlts() {
    var ar = document.documentElement.lang === "ar";
    document.querySelectorAll("[data-alt-en]").forEach(function (img) {
      img.alt = img.getAttribute(ar ? "data-alt-ar" : "data-alt-en") || "";
    });
  }

  function setLang(lang) {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    try { localStorage.setItem("qianli-lang", lang); } catch (e) {}
    applyAlts();
  }

  applyAlts();

  document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      setLang(btn.getAttribute("data-set-lang"));
    });
  });

  var burger = document.querySelector(".burger");
  var drawer = document.querySelector(".drawer");
  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove("open");
    document.body.classList.remove("nav-open");
    if (burger) burger.setAttribute("aria-expanded", "false");
  }
  if (burger && drawer) {
    burger.addEventListener("click", function () {
      var open = drawer.classList.toggle("open");
      document.body.classList.toggle("nav-open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    drawer.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeDrawer);
    });
  }

  function applyFilter(cat) {
    document.querySelectorAll(".filters [data-filter]").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-filter") === cat);
    });
    document.querySelectorAll(".cat-block").forEach(function (block) {
      var show = cat === "all" || block.getAttribute("data-cat") === cat;
      block.hidden = !show;
    });
  }

  document.querySelectorAll("[data-filter]").forEach(function (b) {
    b.addEventListener("click", function (e) {
      var cat = b.getAttribute("data-filter");
      if (!cat) return;
      applyFilter(cat);
      var jump = b.getAttribute("data-jump");
      if (jump) {
        var el = document.querySelector(jump);
        if (el) {
          e.preventDefault();
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    });
  });

  var hash = (location.hash || "").replace("#", "");
  if (hash && document.querySelector('.cat-block[data-cat="' + hash + '"]')) {
    applyFilter(hash);
  }

  document.querySelectorAll("[data-gallery]").forEach(function (g) {
    var main = g.querySelector(".g-main img");
    var count = g.querySelector(".g-count");
    var thumbs = Array.prototype.slice.call(g.querySelectorAll(".g-thumbs .t[data-src]"));
    function select(i) {
      var t = thumbs[i];
      if (!t || !main) return;
      main.src = t.getAttribute("data-src");
      var ar = document.documentElement.lang === "ar";
      main.alt = t.getAttribute(ar ? "data-alt-ar" : "data-alt-en") || t.getAttribute("data-alt") || "";
      thumbs.forEach(function (x) { x.classList.toggle("on", x === t); });
      if (count) count.textContent = (i + 1) + " / " + thumbs.length;
    }
    thumbs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(i); });
    });
  });

  var lb = document.getElementById("lightbox");
  if (lb) {
    var lbImg = lb.querySelector("img");
    document.querySelectorAll("[data-zoom]").forEach(function (img) {
      img.addEventListener("click", function () {
        lbImg.src = img.currentSrc || img.src;
        lbImg.alt = img.alt || "";
        lb.hidden = false;
      });
    });
    function closeLb() { lb.hidden = true; lbImg.src = ""; }
    lb.addEventListener("click", function (e) {
      if (e.target === lb || e.target.id === "lightbox-close") closeLb();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { closeLb(); closeDrawer(); }
    });
  }
})();
