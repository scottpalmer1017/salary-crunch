/**
 * Salary Crunch — Version 1
 * Compares a visitor's annual salary to CC Sabathia's $23,000,000 annual salary
 * using even accumulation over a 365-day year.
 */

(function () {
  var ATHLETE_NAME = "CC Sabathia";
  var ATHLETE_ANNUAL = 23000000;
  var DAYS_PER_YEAR = 365;
  var SECONDS_PER_DAY = 24 * 60 * 60;
  var SECONDS_PER_YEAR = DAYS_PER_YEAR * SECONDS_PER_DAY;

  var form = document.getElementById("salary-form");
  var input = document.getElementById("salary-input");
  var resultBox = document.getElementById("result");
  var errorBox = document.getElementById("error");
  var errorMessage = document.getElementById("error-message");
  var resultSummary = document.getElementById("result-summary");
  var resultSalary = document.getElementById("result-salary");
  var resultTime = document.getElementById("result-time");

  function parseSalary(raw) {
    if (raw == null) {
      return { ok: false, reason: "Please enter your annual salary." };
    }

    var cleaned = String(raw).replace(/[$,\s]/g, "");

    if (cleaned === "") {
      return { ok: false, reason: "Please enter your annual salary." };
    }

    if (!/^\d+(\.\d+)?$/.test(cleaned)) {
      return {
        ok: false,
        reason: "Please enter a valid number (for example: 50000 or 50,000).",
      };
    }

    var value = Number(cleaned);

    if (!isFinite(value)) {
      return { ok: false, reason: "Please enter a valid number." };
    }

    if (value < 0) {
      return { ok: false, reason: "Salary cannot be negative." };
    }

    return { ok: true, value: value };
  }

  function formatMoney(amount) {
    var parts = amount.toFixed(2).split(".");
    var whole = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    if (parts[1] === "00") {
      return "$" + whole;
    }
    return "$" + whole + "." + parts[1];
  }

  /**
   * Seconds required for ATHLETE_ANNUAL to accumulate `userSalary`
   * at a constant rate over SECONDS_PER_YEAR.
   */
  function secondsToEarn(userSalary) {
    return (userSalary / ATHLETE_ANNUAL) * SECONDS_PER_YEAR;
  }

  function formatDuration(totalSeconds) {
    if (totalSeconds === 0) {
      return "0 seconds";
    }

    var secondsLeft = totalSeconds;

    var days = Math.floor(secondsLeft / SECONDS_PER_DAY);
    secondsLeft -= days * SECONDS_PER_DAY;

    var hours = Math.floor(secondsLeft / 3600);
    secondsLeft -= hours * 3600;

    var minutes = Math.floor(secondsLeft / 60);
    var seconds = Math.round(secondsLeft - minutes * 60);

    // Handle rounding that pushes seconds to 60
    if (seconds === 60) {
      seconds = 0;
      minutes += 1;
    }
    if (minutes === 60) {
      minutes = 0;
      hours += 1;
    }
    if (hours === 24) {
      hours = 0;
      days += 1;
    }

    var parts = [];
    if (days > 0) {
      parts.push(days + (days === 1 ? " day" : " days"));
    }
    if (hours > 0) {
      parts.push(hours + (hours === 1 ? " hour" : " hours"));
    }
    if (minutes > 0) {
      parts.push(minutes + (minutes === 1 ? " minute" : " minutes"));
    }
    // Show seconds when the total is under a day, or when nothing else remains
    if (seconds > 0 && (days === 0 || parts.length === 0)) {
      parts.push(seconds + (seconds === 1 ? " second" : " seconds"));
    }

    if (parts.length === 0) {
      return "less than 1 second";
    }

    if (parts.length === 1) {
      return parts[0];
    }

    if (parts.length === 2) {
      return parts[0] + " and " + parts[1];
    }

    return parts.slice(0, -1).join(", ") + ", and " + parts[parts.length - 1];
  }

  function showError(message) {
    resultBox.hidden = true;
    errorBox.hidden = false;
    errorMessage.textContent = message;
  }

  function showResult(userSalary) {
    var secs = secondsToEarn(userSalary);
    var duration = formatDuration(secs);

    errorBox.hidden = true;
    resultBox.hidden = false;

    resultSalary.textContent = formatMoney(userSalary);
    resultTime.textContent = duration;
    resultSummary.textContent =
      ATHLETE_NAME +
      " would earn your annual salary of " +
      formatMoney(userSalary) +
      " in " +
      duration +
      ".";
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var parsed = parseSalary(input.value);

    if (!parsed.ok) {
      showError(parsed.reason);
      return;
    }

    showResult(parsed.value);
  });
})();
