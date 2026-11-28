/* Runs before first paint so the page never flashes the wrong theme. */
(function () {
  var t;
  try {
    t = localStorage.getItem("nitimaan-theme");
  } catch (e) {}
  if (t !== "light" && t !== "dark") {
    t = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }
  document.documentElement.setAttribute("data-theme", t);
  var m = document.querySelector('meta[name="theme-color"]');
  if (m) m.setAttribute("content", t === "light" ? "#f4f3ee" : "#0a0b0c");
})();
