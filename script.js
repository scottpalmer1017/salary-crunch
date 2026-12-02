/**
 * Salary Crunch — Version 1
 * Multi-athlete recreation matched to ESPN's Salary Crunch athlete list.
 * Photos for carousel athletes load from ESPN's public image URLs (same as the reference page).
 * Sabathia hero uses a local copy of ESPN's cutout so the face always shows.
 */

(function () {
  var athletes = window.ATHLETES || [];
  var currentId = "3708887";
  var panel = document.getElementById("panel");
  var photo = document.getElementById("player-photo");
  var strip = document.getElementById("thumb-strip");
  var viewport = document.getElementById("thumb-viewport");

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

  function formatYears(years) {
    if (!isFinite(years)) return "∞";
    if (Math.abs(years - Math.round(years)) < 0.005) return String(Math.round(years));
    return String(Math.round(years * 100) / 100);
  }

  function parseSalary(raw) {
    if (raw == null) return { ok: false, reason: "Please enter your annual salary." };
    var cleaned = String(raw).replace(/[$,\s]/g, "");
    if (cleaned === "") return { ok: false, reason: "Please enter your annual salary." };
    if (!/^\d+(\.\d+)?$/.test(cleaned)) {
      return { ok: false, reason: "Please enter a valid number (for example: 50000)." };
    }
    var value = Number(cleaned);
    if (!isFinite(value) || value < 0) {
      return { ok: false, reason: "Please enter a valid salary amount." };
    }
    return { ok: true, value: value };
  }

  function possessive(name) {
    return /s$/i.test(name) ? name + "'" : name + "'s";
  }

  function showIntro(errorText) {
    var a = findAthlete(currentId);
    var errorHtml = errorText ? '<div class="error-msg">' + errorText + "</div>" : "";

    panel.innerHTML =
      "<h1>" +
      a.intro +
      "</h1>" +
      '<div class="sub-text">' +
      "To find out how long it takes " +
      a.name +
      " to earn your wages, <br><strong>enter your annual salary here:</strong>" +
      "<br>" +
      '<form id="salary-form">' +
      '<span class="field"><input type="text" id="salary-input" name="salary" size="20" autocomplete="off"></span>' +
      '<button type="submit" id="submit-btn">Submit</button>' +
      '<div class="clear"></div>' +
      "</form>" +
      errorHtml +
      "</div>";

    document.getElementById("salary-form").addEventListener("submit", onSubmit);
    var input = document.getElementById("salary-input");
    if (input) input.focus();
  }

  function showResults(salary) {
    var a = findAthlete(currentId);
    var fraction = salary / a.annual;
    var rows = "";
    var stats = a.stats || [];
    for (var i = 0; i < stats.length; i += 2) {
      rows += "<tr valign='top'>";
      for (var j = i; j < i + 2 && j < stats.length; j++) {
        rows +=
          "<td width='150'><span class='result'>" +
          formatStat(stats[j].season * fraction) +
          "</span> " +
          stats[j].label +
          "</td>";
      }
      rows += "</tr>";
    }

    var yearsLine =
      salary === 0
        ? "Enter a salary greater than zero to compare how many years you would need to match " +
          possessive(a.name) +
          " annual salary."
        : "You will need to work " +
          formatYears(a.annual / salary) +
          " years in order to make " +
          possessive(a.name) +
          " annual salary.";

    panel.innerHTML =
      "<h1><strong>" +
      a.name +
      (a.name === "CC Sabathia" ? " will make " : " makes ") +
      formatMoney(salary) +
      " after the following...</strong></h1>" +
      '<div class="sub-text">' +
      '<table cellpadding="0" cellspacing="0">' +
      rows +
      "</table>" +
      '<div class="year">' +
      yearsLine +
      "</div>" +
      '<div class="try-again"><a href="#" id="again">Enter another salary</a></div>' +
      "</div>";

    document.getElementById("again").addEventListener("click", function (e) {
      e.preventDefault();
      showIntro();
    });
  }

  function onSubmit(e) {
    e.preventDefault();
    var parsed = parseSalary(document.getElementById("salary-input").value);
    if (!parsed.ok) {
      showIntro(parsed.reason);
      return;
    }
    showResults(parsed.value);
  }

  function setAthlete(id) {
    currentId = id;
    var a = findAthlete(id);
    photo.src = a.photo;
    photo.alt = a.name;
    photo.onerror = function () {
      // If a remote ESPN photo fails, keep layout stable
      photo.src = "images/player_cc.png";
    };
    highlightThumb();
    showIntro();
  }

  function highlightThumb() {
    var links = strip.querySelectorAll("a[data-id]");
    for (var i = 0; i < links.length; i++) {
      if (links[i].getAttribute("data-id") === currentId) {
        links[i].classList.add("is-active");
      } else {
        links[i].classList.remove("is-active");
      }
    }
  }

  function buildCarousel() {
    // Carousel shows ESPN's athlete strip (everyone except the current hero set is fine to include all)
    var html = "";
    for (var i = 0; i < athletes.length; i++) {
      var a = athletes[i];
      if (a.id === "3708887") continue; // Sabathia is the default hero; still selectable via... include him too for parity? ESPN strip doesn't include current? Looking at ESPN - Sabathia not in the 62 strip. Keep as ESPN: exclude Sabathia from strip.
      html +=
        '<a class="thumb" href="#" data-id="' +
        a.id +
        '" title="' +
        a.name +
        '">' +
        '<img src="' +
        a.thumb +
        '" width="80" height="80" alt="' +
        a.name +
        '" loading="lazy">' +
        "<p>" +
        a.name +
        "</p>" +
        "</a>";
    }
    strip.innerHTML = html;

    strip.addEventListener("click", function (e) {
      var link = e.target.closest("a[data-id]");
      if (!link) return;
      e.preventDefault();
      setAthlete(link.getAttribute("data-id"));
    });
  }

  document.getElementById("scroll-left").addEventListener("click", function () {
    viewport.scrollBy({ left: -320, behavior: "smooth" });
  });
  document.getElementById("scroll-right").addEventListener("click", function () {
    viewport.scrollBy({ left: 320, behavior: "smooth" });
  });

  document.getElementById("send-friend").addEventListener("click", function (e) {
    e.preventDefault();
  });
  document.getElementById("close-window").addEventListener("click", function (e) {
    e.preventDefault();
  });

  buildCarousel();
  setAthlete(currentId);
})();
