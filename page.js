/* the short quote form on the search pages: it only builds a WhatsApp message */
(function () {
  var form = document.getElementById("q"), send = document.getElementById("q-send");
  if (!form || !send) return;
  function val(id) { return document.getElementById(id).value.trim(); }
  function update() {
    var lines = ["בקשת הצעת מחיר ל־GT Marketing", "שם: " + (val("q-name") || "—"), "טלפון: " + (val("q-phone") || "—"), "עסק: " + val("q-biz")];
    if (form.getAttribute("data-need")) lines.push("מה צריך: " + form.getAttribute("data-need"));
    lines.push("הגעתי דרך: " + form.getAttribute("data-from"));
    send.href = send.getAttribute("data-base") + "?text=" + encodeURIComponent(lines.join("\n"));
  }
  form.addEventListener("input", update);
  form.addEventListener("change", update);
  update();
})();
