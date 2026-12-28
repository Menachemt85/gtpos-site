/* Google Ads. Fill in the three values from the Google Ads account, then republish.
   While id is empty nothing is loaded from Google and no cookie is set. */
window.GT_ADS = { id: "", whatsapp: "", call: "" }; /* id: "AW-XXXXXXXXXX", whatsapp/call: conversion labels */
(function (c) {
  var on = /^AW-\d+$/.test(c.id);
  [].forEach.call(document.querySelectorAll("[data-ads]"), function (p) { p.hidden = p.getAttribute("data-ads") !== (on ? "on" : "off"); });
  if (!on) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  var s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=" + c.id;
  document.head.appendChild(s);
  gtag("js", new Date());
  gtag("config", c.id);
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a[href]") : null;
    if (!a || a.hasAttribute("data-service") || a.hasAttribute("data-hot")) return; /* support calls are not sales leads */
    var h = a.getAttribute("href"), label = h.indexOf("https://wa.me/") === 0 ? c.whatsapp : h.indexOf("tel:") === 0 ? c.call : "";
    if (label) gtag("event", "conversion", { send_to: c.id + "/" + label, transport_type: "beacon" });
  }, true);
})(window.GT_ADS);
