/* the enquiry forms send by mail, through a Google Apps Script web app in the business's own account;
   the address it mails is fixed there and is not in the site.
   The same enquiry also goes to the GT register's server, which puts it into the customer system (Fireberry). One of the two is enough for "sent".
   WhatsApp never opens by itself: a button for it, and one to call, show only when the mail is not confirmed. */
(function () {
  var C = window.GT_CONTACT || {};
  var num = String(C.wa || "").replace(/\D/g, "").replace(/^0/, "972");
  var to = "https://script.google.com/macros/s/AKfycbw6cPB_oXMH3iLG4VzcI9gbSQyo1UgfAmyTc6u7Aj2pn2frZWpDrE6rbyxmeWHujWYnTg/exec";
  var crm = "https://kupa.kikopos.co.il/api/lead";
  /* only on the site's own addresses, so that copies of the site do not send */
  var live = /^(www\.kikopos\.co\.il|kikopos\.up\.railway\.app|localhost)$/.test(location.hostname);
  var last = "", sent = 0, traps = [];
  var WAIT = "שולחים את הפנייה...";
  var OK = "תודה, הפנייה נשלחה אלינו. נחזור אליכם.";
  var PHONE = "כדי שנוכל לחזור אליכם, צריך למלא מספר טלפון.";
  var FAIL = "לא קיבלנו אישור שהפנייה נשלחה. כדי שלא תלך לאיבוד, אפשר לשלוח אותה בוואטסאפ או להתקשר:";
  Array.prototype.forEach.call(document.querySelectorAll("#f-phone,#q-phone"), function () {
    var t = document.createElement("input");
    t.name = "company_url"; t.tabIndex = -1; t.autocomplete = "off"; t.setAttribute("aria-hidden", "true");
    t.style.cssText = "position:fixed;top:0;right:0;width:1px;height:1px;margin:0;padding:0;border:0;opacity:0;pointer-events:none";
    document.body.appendChild(t); traps.push(t);
  });
  function box(button) { /* the status line and the two fallback buttons, under the send button */
    var id = button.id + "-mail", b = document.getElementById(id);
    if (b) return b;
    b = document.createElement("div"); b.id = id;
    var p = document.createElement("p"), row = document.createElement("div"), wa = document.createElement("a"), call = document.createElement("a");
    p.className = "said"; p.setAttribute("role", "status"); row.className = "row";
    wa.className = "btn wa"; wa.target = "_blank"; wa.rel = "noopener"; wa.textContent = "וואטסאפ";
    call.className = "btn ghost"; call.href = "tel:+" + num; call.textContent = "חיוג";
    row.appendChild(wa); row.appendChild(call); b.appendChild(p); b.appendChild(row);
    button.parentNode.insertAdjacentElement("afterend", b);
    return b;
  }
  function show(button, message, text) {
    var b = box(button), row = b.lastChild;
    b.firstChild.textContent = message;
    row.style.display = text ? "" : "none";
    if (text) row.firstChild.href = "https://wa.me/" + num + "?text=" + encodeURIComponent(text);
    /* keep the answer in sight above the call bar and the cookie line */
    b.style.scrollMarginBottom = "140px"; b.scrollIntoView({ block: "nearest" });
  }
  window.GT_SEND = function (button, phone, text) {
    if (traps.some(function (t) { return t.value; })) return;
    if (phone.replace(/\D/g, "").length < 9) {
      var field = document.getElementById(button.id.replace("send", "phone"));
      show(button, PHONE); if (field) field.focus(); return;
    }
    if (!live || sent >= 3) return show(button, FAIL, text);
    if (text === last) return;
    last = text; sent++;
    button.disabled = true; show(button, WAIT);
    var slow = setTimeout(function () { button.disabled = false; show(button, FAIL, text); }, 20000);
    function end(status) {
      clearTimeout(slow); button.disabled = false;
      /* "duplicate": this phone number was mailed in the last ten minutes */
      if (status !== "sent" && status !== "duplicate") { last = ""; return show(button, FAIL, text); }
      show(button, OK); if (status === "sent" && window.GT_LEAD) window.GT_LEAD();
      thanks(text);
    }
    /* the thank-you page greets by the first name, which never leaves this tab. The short wait lets the count go out first */
    function thanks(text) {
      var m = /^שם: *([^\s—]{1,20})/m.exec(text);
      try { if (m) sessionStorage.setItem("gt.toda", m[1]); } catch (x) {}
      setTimeout(function () { location.assign(new URL("/toda/", location.href).href + (/[?&]bdika\b/.test(location.search) ? "?bdika" : "")); }, 700);
    }
    /* the second way. It answers true only when the enquiry is written down there */
    var also = fetch(crm, {
      method: "POST", keepalive: true,
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ text: text, phone: phone, page: location.pathname + location.hash })
    }).then(function (r) { return r.ok ? r.json() : {}; })
      .then(function (j) { return j.status === "sent" || j.status === "duplicate"; })
      .catch(function () { return false; });
    /* sent as plain text: the script cannot answer the browser's pre-check that a JSON type would start */
    fetch(to, {
      method: "POST", keepalive: true,
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ text: text, phone: phone })
    }).then(function (r) { return r.json(); })
      .then(function (j) { return j.status; })
      .catch(function () { return ""; })
      .then(function (status) {
        if (status === "sent" || status === "duplicate") return end(status);
        return also.then(function (yes) { end(yes ? "sent" : status); });
      });
  };
})();
