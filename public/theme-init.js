/* Runs before first paint so the page never flashes the wrong theme.
   Light (warm white) is the brand default; a visitor's own choice wins. */
(function () {
  var t;
  try {
    t = localStorage.getItem("kapxha-theme");
  } catch (e) {}
  if (t !== "dark") t = "light";
  document.documentElement.setAttribute("data-theme", t);
  var m = document.querySelector('meta[name="theme-color"]');
  if (m) m.setAttribute("content", t === "light" ? "#f5f3ec" : "#070908");
})();
