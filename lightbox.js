(function () {
  "use strict";

  var items = [];
  var index = 0;
  var overlay = null;
  var imgEl = null;
  var closeBtn = null;
  var prevBtn = null;
  var nextBtn = null;
  var lastFocus = null;

  function collect() {
    items = [];
    var buttons = document.querySelectorAll(".photo-btn[data-full]:not([data-lightbox=\"off\"])");
    for (var i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      var img = btn.querySelector("img");
      items.push({
        btn: btn,
        full: btn.getAttribute("data-full"),
        alt: btn.getAttribute("data-alt") || (img && img.alt) || "",
      });
      btn.addEventListener("click", onThumbClick);
    }
  }

  function onThumbClick(e) {
    e.preventDefault();
    var btn = e.currentTarget;
    for (var i = 0; i < items.length; i++) {
      if (items[i].btn === btn) {
        open(i);
        return;
      }
    }
  }

  function ensureOverlay() {
    if (overlay) return;
    overlay = document.createElement("div");
    overlay.className = "lightbox";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("hidden", "");

    closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "lightbox-close";
    closeBtn.setAttribute("aria-label", "Close");
    closeBtn.textContent = "Close";
    closeBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      close();
    });

    prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "lightbox-nav lightbox-prev";
    prevBtn.setAttribute("aria-label", "Previous photo");
    prevBtn.textContent = "‹";
    prevBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      step(-1);
    });

    nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "lightbox-nav lightbox-next";
    nextBtn.setAttribute("aria-label", "Next photo");
    nextBtn.textContent = "›";
    nextBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      step(1);
    });

    var stage = document.createElement("div");
    stage.className = "lightbox-stage";
    stage.addEventListener("click", function (e) {
      e.stopPropagation();
    });

    imgEl = document.createElement("img");
    imgEl.alt = "";
    stage.appendChild(imgEl);

    overlay.appendChild(closeBtn);
    overlay.appendChild(prevBtn);
    overlay.appendChild(nextBtn);
    overlay.appendChild(stage);
    overlay.addEventListener("click", close);
    document.body.appendChild(overlay);
  }

  function open(i) {
    ensureOverlay();
    index = i;
    lastFocus = document.activeElement;
    show();
    overlay.removeAttribute("hidden");
    document.body.style.overflow = "hidden";
    closeBtn.focus();
    document.addEventListener("keydown", onKey);
  }

  function show() {
    var item = items[index];
    imgEl.src = item.full;
    imgEl.alt = item.alt;
    overlay.setAttribute("aria-label", item.alt || "Full-size photo");
    var many = items.length > 1;
    prevBtn.hidden = !many;
    nextBtn.hidden = !many;
  }

  function step(delta) {
    if (items.length < 2) return;
    index = (index + delta + items.length) % items.length;
    show();
  }

  function close() {
    if (!overlay || overlay.hasAttribute("hidden")) return;
    overlay.setAttribute("hidden", "");
    imgEl.removeAttribute("src");
    document.body.style.overflow = "";
    document.removeEventListener("keydown", onKey);
    if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus();
    }
  }

  function onKey(e) {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", collect);
  } else {
    collect();
  }
})();
