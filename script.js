/**
 * Salary Crunch — Version 1
 * Behavior matched to ESPN's CC Sabathia Salary Crunch page:
 *   - Scale 2008 season stats by (yourSalary / $23,000,000)
 *   - Show "years you need to work" = athleteAnnual / yourSalary
 *
 * Verified against live results for $50,000:
 *   .55 Strikeouts, .08 Games, .04 Wins, .55 Innings Pitched, 460 years
 */

(function () {
  var ATHLETE = "CC Sabathia";
  var CONTRACT = 161000000;
  var ANNUAL = 23000000;

  // 2008 combined season (CLE + MIL) — used by the original page's '08 breakdown
  var STATS_2008 = {
    strikeouts: 251,
    games: 35,
    wins: 17,
    innings: 253
  };

  var THUMBS = [
    { name: "Albert Pujols", img: "images/thumb_pujols.jpg" },
    { name: "Tom Brady", img: "images/thumb_brady.jpg" },
    { name: "Derek Jeter", img: "images/thumb_jeter.jpg" },
    { name: "LeBron James", img: "images/thumb_lebron.jpg" },
    { name: "Dwyane Wade", img: "images/thumb_wade.jpg" },
    { name: "Peyton Manning", img: "images/thumb_manning.jpg" },
    { name: "Kevin Durant", img: "images/thumb_durant.jpg" },
    { name: "Mariano Rivera", img: "images/thumb_rivera.jpg" }
  ];

  var panel = document.getElementById("panel");
  var thumbStrip = document.getElementById("thumb-strip");

  function formatMoney(n) {
    var whole = Math.round(n);
    return "$" + String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function formatStat(value) {
    // ESPN shows two decimals with a leading dot when < 1 (e.g. ".55")
    var rounded = Math.round(value * 100) / 100;
    var s = rounded.toFixed(2);
    if (rounded < 1 && rounded >= 0) {
      s = s.replace(/^0/, "");
    }
    return s;
  }

  function parseSalary(raw) {
    if (raw == null) {
      return { ok: false, reason: "Please enter your annual salary." };
    }
    var cleaned = String(raw).replace(/[$,\s]/g, "");
    if (cleaned === "") {
      return { ok: false, reason: "Please enter your annual salary." };
    }
    if (!/^\d+(\.\d+)?$/.test(cleaned)) {
      return { ok: false, reason: "Please enter a valid number (for example: 50000)." };
    }
    var value = Number(cleaned);
    if (!isFinite(value) || value < 0) {
      return { ok: false, reason: "Please enter a valid salary amount." };
    }
    return { ok: true, value: value };
  }

  function showIntro(errorText) {
    var errorHtml = errorText
      ? '<div class="error-msg">' + errorText + "</div>"
      : "";

    panel.innerHTML =
      "<h1>" +
      ATHLETE +
      " agreed to a $161 million deal with the Yankees. We broke down his '08 stats to translate his annual salary ($23 million).</h1>" +
      '<div class="sub-text">' +
      "To find out how long it takes " +
      ATHLETE +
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
    document.getElementById("salary-input").focus();
  }

  function showResults(salary) {
    var fraction = salary / ANNUAL;
    var so = formatStat(STATS_2008.strikeouts * fraction);
    var g = formatStat(STATS_2008.games * fraction);
    var w = formatStat(STATS_2008.wins * fraction);
    var ip = formatStat(STATS_2008.innings * fraction);

    var years;
    if (salary === 0) {
      years = "∞";
    } else {
      years = String(Math.round(ANNUAL / salary));
    }

    var yearLine =
      salary === 0
        ? "Enter a salary greater than zero to compare how many years you would need to match " +
          ATHLETE +
          "'s annual salary."
        : "You will need to work " +
          years +
          " years in order to make " +
          ATHLETE +
          "'s annual salary.";

    panel.innerHTML =
      "<h1><strong>" +
      ATHLETE +
      " will make " +
      formatMoney(salary) +
      " after the following...</strong></h1>" +
      '<div class="sub-text">' +
      '<table cellpadding="0" cellspacing="0">' +
      '<tr valign="top">' +
      '<td width="150"><span class="result">' +
      so +
      "</span> Strikeouts</td>" +
      '<td width="150"><span class="result">' +
      g +
      "</span> Games </td>" +
      "</tr>" +
      '<tr valign="top">' +
      '<td width="150"><span class="result">' +
      w +
      "</span> Wins</td>" +
      '<td width="150"><span class="result">' +
      ip +
      "</span> Innings Pitched </td>" +
      "</tr>" +
      "</table>" +
      '<div class="year">' +
      yearLine +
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
    var input = document.getElementById("salary-input");
    var parsed = parseSalary(input.value);
    if (!parsed.ok) {
      showIntro(parsed.reason);
      return;
    }
    showResults(parsed.value);
  }

  function buildCarousel() {
    var html = "";
    for (var i = 0; i < THUMBS.length; i++) {
      var t = THUMBS[i];
      html +=
        '<span class="thumb">' +
        '<a href="#" title="Other athletes coming in a later version">' +
        '<img src="' +
        t.img +
        '" width="80" height="80" alt="' +
        t.name +
        '">' +
        "<p>" +
        t.name +
        "</p>" +
        "</a></span>";
    }
    thumbStrip.innerHTML = html;

    thumbStrip.addEventListener("click", function (e) {
      var link = e.target.closest("a");
      if (link) e.preventDefault();
    });
  }

  document.getElementById("send-friend").addEventListener("click", function (e) {
    e.preventDefault();
  });
  document.getElementById("close-window").addEventListener("click", function (e) {
    e.preventDefault();
  });

  buildCarousel();
  showIntro();
})();
