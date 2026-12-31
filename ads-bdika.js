/* Google Ads and Google Analytics. The ids and the two conversion labels come from the Google accounts; republish after a change.
   While id is empty nothing is loaded from Google and no cookie is set.
   number = the sales number as in contact.js, in international form. ga = the Analytics measurement id. */
window.GT_ADS = { id: "AW-18664265670", whatsapp: "", call: "", number: "972524015940", ga: "G-TQ1RZCNBL2" };
(function (c) {
  var on = /^AW-\d+$/.test(c.id), ga = /^G-\w+$/.test(c.ga) ? c.ga : "", me = document.currentScript, top = window;
  /* the demo screens report a fixed name and address, because their titles can hold what a visitor typed */
  var fixed = me && me.getAttribute("data-page"), last = "";
  [].forEach.call(document.querySelectorAll("[data-ads]"), function (p) { p.hidden = p.getAttribute("data-ads") !== (on ? "on" : "off"); });
  if (!on) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  function page() { return { page_title: fixed || document.title, page_location: fixed ? location.href.split("#")[0] : location.href }; }
  function count(name, more) { /* Analytics only */
    if (!ga) return;
    var p = page(); p.send_to = ga;
    for (var k in more) p[k] = more[k];
    top.gtag("event", name, p);
  }
  function view() { count("page_view", last ? { page_referrer: last } : {}); last = page().page_location; }
  gtag("js", new Date());
  gtag("config", c.id, fixed ? page() : {});
  if (ga) {
    /* a demo that opens inside the site is counted by the page around it, as part of the same visit */
    try { if (window.parent !== window && window.parent.gtag) top = window.parent; } catch (x) {}
    if (top === window) { var first = fixed ? page() : {}; first.send_page_view = false; first.debug_mode = true; gtag("config", ga, first); }
    view();
    if (document.querySelector("[data-view]")) window.addEventListener("hashchange", view); /* the home page switches views without loading */
  }
  function load() { var s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + c.id; document.head.appendChild(s); }
  if (document.readyState === "complete") load(); else window.addEventListener("load", load, { once: true });
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a[href]") : null;
    if (!a || a.hasAttribute("data-service") || a.hasAttribute("data-hot")) return; /* support calls are not sales leads */
    var h = a.getAttribute("href"), wa = h.indexOf("https://wa.me/" + c.number) === 0, tel = h.indexOf("tel:+" + c.number) === 0, label = wa ? c.whatsapp : tel ? c.call : "";
    if (label) gtag("event", "conversion", { send_to: c.id + "/" + label, transport_type: "beacon" });
    if (wa || tel) count(wa ? "whatsapp_click" : "phone_click", { transport_type: "beacon" }); /* the link itself is never sent: it holds the visitor's name and phone */
  }, true);
})(window.GT_ADS);
