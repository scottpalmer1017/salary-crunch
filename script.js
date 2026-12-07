/**
 * Salary Crunch — Version 2
 * Modern classroom iteration: search, hourly wages, scrubber, compare-two.
 */

(function () {
  var HOURS_PER_YEAR = 40 * 52;
  var athletes = window.ATHLETES || [];
  var mode = "single";
  var payType = "annual";
  var currentId = athletes[0] ? athletes[0].id : null;
  var compareId = athletes[1] ? athletes[1].id : null;
  var pickTarget = "a";
  var filteredIds = athletes.map(function (a) {
    return a.id;
  });

  var panel = document.getElementById("panel");
  var photo = document.getElementById("player-photo");
  var photoB = document.getElementById("player-photo-b");
  var caption = document.getElementById("player-caption");
  var captionB = document.getElementById("player-caption-b");
  var photoBWrap = document.getElementById("photo-b-wrap");
  var photoStack = document.getElementById("photo-stack");
  var strip = document.getElementById("thumb-strip");
  var viewport = document.getElementById("thumb-viewport");
  var slider = document.getElementById("athlete-slider");
  var searchInput = document.getElementById("athlete-search");
  var pickerHint = document.getElementById("picker-hint");

  function findAthlete(id) {
    for (var i = 0; i < athletes.length; i++) {
      if (athletes[i].id === id) return athletes[i];
    }
    return athletes[0];
  }

  function formatMoney(n) {
    var whole = Math.round(Number(n));
    return "$" + String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function formatStat(value) {
    var rounded = Math.round(value * 100) / 100;
    var s = rounded.toFixed(2);
    if (rounded < 1 && rounded >= 0) s = s.replace(/^0/, "");
    return s;
  }

  function formatHours(value) {
    var rounded = Math.round(value * 100) / 100;
    return rounded.toFixed(2);
  }

  function formatYears(years) {
    if (!isFinite(years)) return "∞";
    if (Math.abs(years - Math.round(years)) < 0.005) return String(Math.round(years));
    return String(Math.round(years * 100) / 100);
  }

  function possessive(name) {
    return /s$/i.test(name) ? name + "'" : name + "'s";
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function parsePay(raw) {
    var label = payType === "hourly" ? "hourly wage" : "annual salary";
    if (raw == null) return { ok: false, reason: "Please enter your " + label + "." };
    var cleaned = String(raw).replace(/[$,\s]/g, "");
    if (cleaned === "") return { ok: false, reason: "Please enter your " + label + "." };
    if (!/^\d+(\.\d+)?$/.test(cleaned)) {
      return { ok: false, reason: "Please enter a valid number (for example: " + (payType === "hourly" ? "15.50" : "50000") + ")." };
    }
    var value = Number(cleaned);
    if (!isFinite(value) || value < 0) {
      return { ok: false, reason: "Please enter a valid amount." };
    }
    var annual = payType === "hourly" ? value * HOURS_PER_YEAR : value;
    return { ok: true, value: value, annual: annual };
  }

  function setPhoto(img, capEl, athlete, slotLabel) {
    img.src = athlete.photo;
    img.alt = athlete.name;
    img.onerror = function () {
      img.onerror = null;
      img.src =
        "data:image/svg+xml," +
        encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500"><rect width="100%" height="100%" fill="#2a3544"/><text x="50%" y="50%" fill="#a8b0bb" font-family="sans-serif" font-size="28" text-anchor="middle">' +
            athlete.name +
            "</text></svg>"
        );
    };
    capEl.textContent = (slotLabel ? slotLabel + " · " : "") + athlete.name + " · " + athlete.sport;
  }

  function updatePhotos() {
    var a = findAthlete(currentId);
    setPhoto(photo, caption, a, mode === "compare" ? "A" : "");
    if (mode === "compare") {
      photoStack.classList.add("is-compare");
      photoBWrap.classList.remove("is-hidden");
      setPhoto(photoB, captionB, findAthlete(compareId), "B");
    } else {
      photoStack.classList.remove("is-compare");
      photoBWrap.classList.add("is-hidden");
    }
  }

  function updatePickerHint() {
    if (mode === "compare") {
      pickerHint.textContent =
        pickTarget === "a"
          ? "Tap an athlete for slot A (then B)"
          : "Tap an athlete for slot B";
    } else {
      pickerHint.textContent = "Pick an athlete";
    }
  }

  function payTypeButtonsHtml() {
    return (
      '<div class="pay-type" role="group" aria-label="Pay type">' +
      '<button type="button" data-pay="annual"' +
      (payType === "annual" ? ' class="is-active"' : "") +
      ">Annual salary</button>" +
      '<button type="button" data-pay="hourly"' +
      (payType === "hourly" ? ' class="is-active"' : "") +
      ">Hourly wage</button>" +
      "</div>"
    );
  }

  function bindPayTypeButtons() {
    var buttons = panel.querySelectorAll("[data-pay]");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener("click", function (e) {
        payType = e.currentTarget.getAttribute("data-pay");
        showIntro();
      });
    }
  }

  function showIntro(errorText) {
    var errorHtml = errorText ? '<div class="error-msg">' + escapeHtml(errorText) + "</div>" : "";

    if (mode === "compare") {
      var a = findAthlete(currentId);
      var b = findAthlete(compareId);
      panel.innerHTML =
        "<h1>Who earns your wages faster — <strong>" +
        escapeHtml(a.name) +
        "</strong> or <strong>" +
        escapeHtml(b.name) +
        "</strong>?</h1>" +
        '<div class="sub-text">' +
        payTypeButtonsHtml() +
        "Enter your " +
        (payType === "hourly" ? "hourly wage" : "annual salary") +
        " to compare how long each athlete takes to earn it." +
        (payType === "hourly"
          ? " <em>(We convert hourly × 40 hrs × 52 weeks.)</em>"
          : "") +
        '<form id="salary-form">' +
        '<div class="field-row">' +
        '<input type="text" id="salary-input" name="salary" inputmode="decimal" autocomplete="off" placeholder="' +
        (payType === "hourly" ? "e.g. 15.00" : "e.g. 50000") +
        '">' +
        '<button type="submit" id="submit-btn">Compare</button>' +
        "</div>" +
        "</form>" +
        errorHtml +
        "</div>";
    } else {
      var athlete = findAthlete(currentId);
      panel.innerHTML =
        "<h1>" +
        escapeHtml(athlete.intro) +
        "</h1>" +
        '<div class="sub-text">' +
        payTypeButtonsHtml() +
        "To find out how long it takes " +
        escapeHtml(athlete.name) +
        " to earn your wages, enter your " +
        (payType === "hourly" ? "hourly wage" : "annual salary") +
        ":" +
        (payType === "hourly"
          ? " <em>(Converted as 40 hrs/week × 52 weeks.)</em>"
          : "") +
        '<form id="salary-form">' +
        '<div class="field-row">' +
        '<input type="text" id="salary-input" name="salary" inputmode="decimal" autocomplete="off" placeholder="' +
        (payType === "hourly" ? "e.g. 15.00" : "e.g. 50000") +
        '">' +
        '<button type="submit" id="submit-btn">Submit</button>' +
        "</div>" +
        "</form>" +
        errorHtml +
        "</div>";
    }

    document.getElementById("salary-form").addEventListener("submit", onSubmit);
    bindPayTypeButtons();
    var input = document.getElementById("salary-input");
    if (input) input.focus();
  }

  function buildStatCards(athlete, salary) {
    var fraction = salary / athlete.annual;
    var stats = athlete.stats || [];
    var html = '<div class="stats-grid">';
    for (var i = 0; i < stats.length; i++) {
      html +=
        '<div class="stat-card"><span class="result">' +
        formatStat(stats[i].season * fraction) +
        "</span>" +
        escapeHtml(stats[i].label) +
        "</div>";
    }
    html += "</div>";
    return html;
  }

  function yearsLine(athlete, salary) {
    if (salary === 0) {
      return (
        "Enter a salary greater than zero to compare how many years you would need to match " +
        possessive(athlete.name) +
        " annual salary."
      );
    }
    return (
      "You will need to work " +
      formatYears(athlete.annual / salary) +
      " years to make " +
      possessive(athlete.name) +
      " annual salary (" +
      formatMoney(athlete.annual) +
      ")."
    );
  }

  function showResults(salary, entered) {
    var athlete = findAthlete(currentId);
    var enteredNote =
      payType === "hourly"
        ? "Based on " + formatMoney(entered) + "/hr → " + formatMoney(salary) + "/year."
        : "";

    panel.innerHTML =
      "<h1><strong>" +
      escapeHtml(athlete.name) +
      " makes " +
      formatMoney(salary) +
      " after the following...</strong></h1>" +
      '<div class="sub-text">' +
      (enteredNote ? "<p>" + enteredNote + "</p>" : "") +
      buildStatCards(athlete, salary) +
      '<div class="year">' +
      yearsLine(athlete, salary) +
      "</div>" +
      '<div class="try-again"><a href="#" id="again">Enter another amount</a></div>' +
      "</div>";

    document.getElementById("again").addEventListener("click", function (e) {
      e.preventDefault();
      showIntro();
    });
  }

  function hoursToEarn(athlete, salary) {
    // Treat annual salary as earned over a full season of "work units"
    // Show how many years the user needs, and how quickly the athlete earns the user's pay.
    var athleteHourly = athlete.annual / HOURS_PER_YEAR;
    return salary / athleteHourly;
  }

  function showCompareResults(salary, entered) {
    var a = findAthlete(currentId);
    var b = findAthlete(compareId);
    var hoursA = hoursToEarn(a, salary);
    var hoursB = hoursToEarn(b, salary);
    var faster = hoursA === hoursB ? null : hoursA < hoursB ? a : b;
    var enteredNote =
      payType === "hourly"
        ? "Your wage: " + formatMoney(entered) + "/hr (" + formatMoney(salary) + "/year)."
        : "Your salary: " + formatMoney(salary) + "/year.";

    function card(athlete, hours) {
      return (
        '<div class="compare-card">' +
        "<h2>" +
        escapeHtml(athlete.name) +
        "</h2>" +
        '<span class="result">' +
        formatHours(hours) +
        " hrs</span>" +
        "to earn your annual pay at " +
        formatMoney(athlete.annual) +
        "/yr<br>" +
        "<strong>You need " +
        formatYears(athlete.annual / salary) +
        " years</strong> to match that salary." +
        "</div>"
      );
    }

    panel.innerHTML =
      "<h1>How long it takes each athlete to earn your wages</h1>" +
      '<div class="sub-text">' +
      "<p>" +
      enteredNote +
      "</p>" +
      '<div class="compare-grid">' +
      card(a, hoursA) +
      card(b, hoursB) +
      "</div>" +
      '<p class="compare-note">' +
      (faster
        ? "<strong>" +
          escapeHtml(faster.name) +
          "</strong> earns your wages faster."
        : "They earn your wages in the same amount of time.") +
      "</p>" +
      '<div class="try-again"><a href="#" id="again">Enter another amount</a></div>' +
      "</div>";

    document.getElementById("again").addEventListener("click", function (e) {
      e.preventDefault();
      showIntro();
    });
  }

  function onSubmit(e) {
    e.preventDefault();
    var parsed = parsePay(document.getElementById("salary-input").value);
    if (!parsed.ok) {
      showIntro(parsed.reason);
      return;
    }
    if (mode === "compare") {
      showCompareResults(parsed.annual, parsed.value);
    } else {
      showResults(parsed.annual, parsed.value);
    }
  }

  function highlightThumb() {
    var links = strip.querySelectorAll("a[data-id]");
    for (var i = 0; i < links.length; i++) {
      var id = links[i].getAttribute("data-id");
      links[i].classList.toggle("is-active", id === currentId);
      links[i].classList.toggle("is-slot-b", mode === "compare" && id === compareId);
    }
  }

  function visibleThumbs() {
    return Array.prototype.slice.call(strip.querySelectorAll("a.thumb:not(.is-hidden-match)"));
  }

  function syncSliderFromViewport() {
    var thumbs = visibleThumbs();
    if (!thumbs.length) {
      slider.max = 0;
      slider.value = 0;
      return;
    }
    slider.max = Math.max(thumbs.length - 1, 0);
    var best = 0;
    var bestDist = Infinity;
    for (var i = 0; i < thumbs.length; i++) {
      var dist = Math.abs(thumbs[i].offsetLeft - viewport.scrollLeft);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    }
    slider.value = best;
  }

  function scrollToThumbIndex(index) {
    var thumbs = visibleThumbs();
    if (!thumbs.length) return;
    var i = Math.max(0, Math.min(thumbs.length - 1, index));
    var thumb = thumbs[i];
    viewport.scrollTo({
      left: Math.max(0, thumb.offsetLeft - 8),
      behavior: "smooth"
    });
    slider.value = i;
  }

  function scrollAthleteIntoView(id) {
    var link = strip.querySelector('a[data-id="' + id + '"]');
    if (!link || link.classList.contains("is-hidden-match")) return;
    var thumbs = visibleThumbs();
    var index = thumbs.indexOf(link);
    if (index >= 0) scrollToThumbIndex(index);
  }

  function applySearchFilter() {
    var q = (searchInput.value || "").trim().toLowerCase();
    filteredIds = [];
    var links = strip.querySelectorAll("a[data-id]");
    for (var i = 0; i < links.length; i++) {
      var id = links[i].getAttribute("data-id");
      var athlete = findAthlete(id);
      var hay = (athlete.name + " " + athlete.sport).toLowerCase();
      var match = !q || hay.indexOf(q) !== -1;
      links[i].classList.toggle("is-hidden-match", !match);
      if (match) filteredIds.push(id);
    }
    syncSliderFromViewport();
  }

  function selectAthlete(id) {
    if (mode === "compare") {
      if (pickTarget === "a") {
        currentId = id;
        if (compareId === currentId) {
          // keep slots different when possible
          for (var i = 0; i < athletes.length; i++) {
            if (athletes[i].id !== currentId) {
              compareId = athletes[i].id;
              break;
            }
          }
        }
        pickTarget = "b";
      } else {
        if (id === currentId) return;
        compareId = id;
        pickTarget = "a";
      }
    } else {
      currentId = id;
    }

    updatePhotos();
    highlightThumb();
    updatePickerHint();
    showIntro();
    scrollAthleteIntoView(id);
  }

  function buildCarousel() {
    var html = "";
    for (var i = 0; i < athletes.length; i++) {
      var a = athletes[i];
      html +=
        '<a class="thumb" href="#" data-id="' +
        a.id +
        '" title="' +
        escapeHtml(a.name) +
        '">' +
        '<img src="' +
        a.thumb +
        '" width="80" height="80" alt="' +
        escapeHtml(a.name) +
        '" loading="lazy">' +
        "<p>" +
        escapeHtml(a.name) +
        "</p>" +
        "</a>";
    }
    strip.innerHTML = html;

    strip.addEventListener("click", function (e) {
      var link = e.target.closest("a[data-id]");
      if (!link) return;
      e.preventDefault();
      selectAthlete(link.getAttribute("data-id"));
    });

    slider.max = Math.max(athletes.length - 1, 0);
    slider.value = 0;
  }

  function setMode(next) {
    mode = next;
    pickTarget = "a";
    document.getElementById("mode-single").classList.toggle("is-active", mode === "single");
    document.getElementById("mode-compare").classList.toggle("is-active", mode === "compare");
    if (mode === "compare" && compareId === currentId) {
      for (var i = 0; i < athletes.length; i++) {
        if (athletes[i].id !== currentId) {
          compareId = athletes[i].id;
          break;
        }
      }
    }
    updatePhotos();
    highlightThumb();
    updatePickerHint();
    showIntro();
  }

  document.getElementById("mode-single").addEventListener("click", function () {
    setMode("single");
  });
  document.getElementById("mode-compare").addEventListener("click", function () {
    setMode("compare");
  });

  slider.addEventListener("input", function () {
    scrollToThumbIndex(Number(slider.value));
  });

  viewport.addEventListener("scroll", function () {
    window.clearTimeout(viewport._sliderSync);
    viewport._sliderSync = window.setTimeout(syncSliderFromViewport, 80);
  });

  searchInput.addEventListener("input", applySearchFilter);

  document.getElementById("send-friend").addEventListener("click", function (e) {
    e.preventDefault();
    if (navigator.clipboard && window.location.href) {
      navigator.clipboard.writeText(window.location.href).catch(function () {});
    }
  });

  buildCarousel();
  updatePhotos();
  highlightThumb();
  updatePickerHint();
  showIntro();
})();
