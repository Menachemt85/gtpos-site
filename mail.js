/* a quote request also goes to the business by mail, once contact.js holds the address (stored reversed and encoded, not as text) */
(function () {
  var code = (window.GT_CONTACT || {}).mailCode;
  /* only on the site's own domain, which is the one the mail service was activated for */
  if (!code || !/^(www\.kikopos\.co\.il|localhost)$/.test(location.hostname)) return;
  var to = atob(code.split("").reverse().join(""));
  var last = "", sent = 0, traps = [];
  var OK = "הפרטים נשלחו אלינו גם במייל.";
  var FAIL = "לא קיבלנו אישור שהפרטים נשלחו במייל. כדי שהפנייה תגיע אלינו, ללחוץ \"שלח\" בהודעת הוואטסאפ שנפתחה.";
  Array.prototype.forEach.call(document.querySelectorAll("[data-mail]"), function (el) { el.hidden = el.getAttribute("data-mail") !== "on"; });
  Array.prototype.forEach.call(document.querySelectorAll("#f-phone,#q-phone"), function () {
    var t = document.createElement("input");
    t.name = "company_url"; t.tabIndex = -1; t.autocomplete = "off"; t.setAttribute("aria-hidden", "true");
    t.style.cssText = "position:fixed;top:0;right:0;width:1px;height:1px;margin:0;padding:0;border:0;opacity:0;pointer-events:none";
    document.body.appendChild(t); traps.push(t);
  });
  function show(button, text) {
    var id = button.id + "-mail", p = document.getElementById(id);
    if (!p) { p = document.createElement("p"); p.id = id; p.className = "said"; p.setAttribute("role", "status"); button.parentNode.insertAdjacentElement("afterend", p); }
    p.textContent = text;
  }
  window.GT_MAIL = function (button, phone, text) {
    if (traps.some(function (t) { return t.value; }) || phone.replace(/\D/g, "").length < 9) return show(button, "");
    if (text === last) return;
    if (sent >= 3) return show(button, FAIL);
    last = text; sent++;
    show(button, "");
    var slow = setTimeout(function () { show(button, FAIL); }, 15000);
    function end(ok) { clearTimeout(slow); if (!ok) last = ""; show(button, ok ? OK : FAIL); }
    fetch("https://formsubmit.co/ajax/" + to, {
      method: "POST", keepalive: true,
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({ _subject: "בקשת הצעת מחיר מהאתר", "פנייה": text })
    }).then(function (r) { return r.json(); })
      .then(function (j) { end(String(j.success) === "true"); })
      .catch(function () { end(false); });
  };
})();
