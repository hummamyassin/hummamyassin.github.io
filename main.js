(function () {
  var root = document.documentElement;
  var btn = document.getElementById("langBtn");

  function setLang(lang) {
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    localStorage.setItem("lang", lang);
    document.title = lang === "ar" ? "هُمام ياسين · Hummam Yassin" : "Hummam Yassin · هُمام ياسين";
  }
  setLang(root.lang === "ar" ? "ar" : "en");
  btn.addEventListener("click", function () { setLang(root.lang === "ar" ? "en" : "ar"); });

  var top = document.querySelector(".top");
  function onScroll() { top.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  requestAnimationFrame(function () { document.body.classList.add("ready"); });

  if ("IntersectionObserver" in window) {
    var items = document.querySelectorAll(".proj, .more, .about-grid, .timeline, .channels");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("shown"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -10% 0px" });
    items.forEach(function (el) { el.classList.add("in-view"); io.observe(el); });
  }
})();
