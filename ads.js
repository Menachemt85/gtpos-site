/* Google Ads. The id and the two conversion labels come from the Google Ads account; republish after a change.
   While id is empty nothing is loaded from Google and no cookie is set.
   number = the sales number as in contact.js, in international form. */
window.GT_ADS = { id: "AW-18664265670", whatsapp: "xGBlCJnY4tcdEMav6MNF", call: "guEaCJzY4tcdEMav6MNF", number: "972524015940" };
(function (c) {
  var on = /^AW-\d+$/.test(c.id);
  [].forEach.call(document.querySelectorAll("[data-ads]"), function (p) { p.hidden = p.getAttribute("data-ads") !== (on ? "on" : "off"); });
  if (!on) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag("js", new Date());
  gtag("config", c.id);
  /* the tag is fetched after the page has loaded, so it does not slow the first view; clicks made before that wait in dataLayer */
  function load() {
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + c.id;
    document.head.appendChild(s);
  }
  if (document.readyState === "complete") load(); else window.addEventListener("load", load);
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a[href]") : null;
    if (!a || a.hasAttribute("data-service") || a.hasAttribute("data-hot")) return; /* support calls are not sales leads */
    /* only links to the sales number: the demo's links to its own customers do not count */
    var h = a.getAttribute("href"), label = h.indexOf("https://wa.me/" + c.number) === 0 ? c.whatsapp : h.indexOf("tel:+" + c.number) === 0 ? c.call : "";
    if (label) gtag("event", "conversion", { send_to: c.id + "/" + label, transport_type: "beacon" });
  }, true);
})(window.GT_ADS);
