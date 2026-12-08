/* =========================================================
   Bespoke Touring Club (BTC) - Client-Side JavaScript
   Handles: Mobile navigation, Trip Budget Estimator, Solo/Group
   toggle, and Membership Form Validation + Bespoke Guide.
   ========================================================= */

/**
 * Toggles the navigation menu visibility on mobile screens (<= 768px).
 */
function toggleMobileMenu() {
  var navList = document.getElementById("primaryNavMenu");
  var toggleBtn = document.getElementById("mobileMenuBtn");

  if (!navList || !toggleBtn) {
    return;
  }

  if (navList.className.indexOf("menu-open") === -1) {
    navList.className += " menu-open";
    toggleBtn.setAttribute("aria-expanded", "true");
  } else {
    navList.className = navList.className.replace(" menu-open", "");
    toggleBtn.setAttribute("aria-expanded", "false");
  }
}

/**
 * Calculates estimated club trip budget on the Home page.
 */
function calculateTripBudget() {
  var destField = document.getElementById("calcDestination");
  var daysField = document.getElementById("calcDays");
  var travelersField = document.getElementById("calcTravelers");
  var tierField = document.getElementById("calcTier");
  var ticketsCheckbox = document.getElementById("calcIncludeTickets");
  var amountOutput = document.getElementById("budgetOutputAmount");
  var breakdownText = document.getElementById("budgetBreakdownText");

  if (!destField || !amountOutput) {
    return;
  }

  var baseRates = {
    beijing: 720,
    shanghai: 780,
    sichuan: 660,
    shaanxi: 600,
    xinjiang: 850,
    guangxi: 560,
    other: 650
  };

  var ticketBundles = {
    beijing: 180,
    shanghai: 140,
    sichuan: 360,
    shaanxi: 240,
    xinjiang: 320,
    guangxi: 260,
    other: 220
  };

  var tierMultipliers = {
    budget: 1.0,
    standard: 1.35,
    comfort: 1.75
  };

  var selectedProvince = destField.value;
  var days = parseInt(daysField.value, 10);
  var travelers = parseInt(travelersField.value, 10);

  if (isNaN(days) || days < 1) { days = 1; }
  if (days > 14) { days = 14; }
  if (isNaN(travelers) || travelers < 1) { travelers = 1; }
  if (travelers > 20) { travelers = 20; }

  var dailyCost = baseRates[selectedProvince] || 650;
  var multiplier = tierMultipliers[tierField.value] || 1.35;
  var ticketCost = (ticketsCheckbox && ticketsCheckbox.checked) ? (ticketBundles[selectedProvince] || 220) : 0;

  var discountFactor = travelers >= 3 ? 0.90 : 1.0;
  var rawTotal = ((dailyCost * days * multiplier) + ticketCost) * travelers * discountFactor;
  var finalTotal = Math.round(rawTotal);
  var perPerson = Math.round(finalTotal / travelers);

  amountOutput.value = "HK$ " + finalTotal.toLocaleString();
  amountOutput.textContent = "HK$ " + finalTotal.toLocaleString();

  var discountNote = travelers >= 3
    ? "Includes 10% club group discount!"
    : "Tip: Add 3+ travelers to unlock 10% club discount.";

  var ticketNote = (ticketsCheckbox && ticketsCheckbox.checked)
    ? "Includes paid attraction tickets."
    : "Free-entry sightseeing focus (paid tickets excluded).";

  breakdownText.textContent =
    "Estimated HK$ " + perPerson.toLocaleString() + " per person for " +
    days + " day(s) (" + travelers + " traveler(s)). " + ticketNote + " " + discountNote;
}

/**
 * Shows or hides the extra Group Travelers & Per-Person Budget fields
 * depending on whether Solo or Group travel mode is selected.
 */
function toggleGroupFields() {
  var form = document.forms["membershipForm"];
  var groupBox = document.getElementById("groupDetailsBox");
  var soloBudgetGroup = document.getElementById("soloBudgetGroup");

  if (!form || !groupBox || !soloBudgetGroup) {
    return;
  }

  var modeRadios = form.elements["travelMode"];
  var isGroup = false;
  for (var i = 0; i < modeRadios.length; i++) {
    if (modeRadios[i].checked && modeRadios[i].value === "Group") {
      isGroup = true;
      break;
    }
  }

  if (isGroup) {
    groupBox.style.display = "block";
    soloBudgetGroup.style.display = "none";
  } else {
    groupBox.style.display = "none";
    soloBudgetGroup.style.display = "block";
  }
}

/**
 * Shows or hides the optional 'Other' preference text input when Other is checked.
 */
function toggleOtherInterest() {
  var otherCheck = document.getElementById("otherInterestCheck");
  var otherWrap = document.getElementById("otherInterestWrap");
  if (!otherCheck || !otherWrap) { return; }
  otherWrap.style.display = otherCheck.checked ? "block" : "none";
}

/**
 * Syncs the range slider and numeric budget input on join.html.
 */
function syncBudgetValue(source) {
  var budgetInput = document.getElementById("memberBudget");
  var budgetSlider = document.getElementById("budgetRange");
  var budgetDisplay = document.getElementById("budgetRangeOutput");

  if (!budgetInput || !budgetSlider || !budgetDisplay) {
    return;
  }

  if (source === "range") {
    budgetInput.value = budgetSlider.value;
  } else {
    var val = parseInt(budgetInput.value, 10);
    if (!isNaN(val)) {
      budgetSlider.value = Math.min(Math.max(val, 1500), 25000);
    }
  }
  budgetDisplay.value = "HK$ " + parseInt(budgetInput.value || 0, 10).toLocaleString();
}

/**
 * Clears all inline error messages and resets dynamic panels on form reset.
 */
function resetMembershipForm() {
  var errorIds = [
    "errorName", "errorEmail", "errorPhone", "errorDate",
    "errorDays", "errorGroup", "errorProvinces", "errorInterests", "errorTerms"
  ];
  for (var i = 0; i < errorIds.length; i++) {
    var el = document.getElementById(errorIds[i]);
    if (el) { el.textContent = ""; }
  }
  var summary = document.getElementById("registrationSummary");
  if (summary) { summary.style.display = "none"; }

  var groupBox = document.getElementById("groupDetailsBox");
  var soloBudgetGroup = document.getElementById("soloBudgetGroup");
  var otherWrap = document.getElementById("otherInterestWrap");
  if (groupBox) { groupBox.style.display = "none"; }
  if (soloBudgetGroup) { soloBudgetGroup.style.display = "block"; }
  if (otherWrap) { otherWrap.style.display = "none"; }
}

/**
 * Validates the Membership & Custom Guide Form on join.html.
 * Runs after HTML5 constraint validation and generates a tailored route summary.
 */
function validateMembershipForm() {
  var form = document.forms["membershipForm"];
  if (!form) { return false; }

  var errorIds = [
    "errorName", "errorEmail", "errorPhone", "errorDate",
    "errorDays", "errorGroup", "errorProvinces", "errorInterests", "errorTerms"
  ];
  for (var e = 0; e < errorIds.length; e++) {
    var errEl = document.getElementById(errorIds[e]);
    if (errEl) { errEl.textContent = ""; }
  }

  var isValid = true;
  var fullName = document.getElementById("memberName").value.trim();
  var email = document.getElementById("memberEmail").value.trim();
  var phone = document.getElementById("memberPhone").value.trim();
  var departDate = document.getElementById("departureDate").value;
  var tripDays = parseInt(document.getElementById("tripDays").value, 10);
  var notes = document.getElementById("memberNotes").value.trim();
  var agreeTerms = document.getElementById("agreeTerms").checked;

  // 1. Name, Email, Phone checks
  if (!/^[A-Z][a-zA-Z\s]{1,39}$/.test(fullName)) {
    document.getElementById("errorName").textContent = "Enter an English name starting with a capital letter (min 2 chars).";
    isValid = false;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    document.getElementById("errorEmail").textContent = "Please enter a valid email address.";
    isValid = false;
  }

  if (!/^[0-9]{8}$/.test(phone)) {
    document.getElementById("errorPhone").textContent = "Please enter an 8-digit Hong Kong phone number.";
    isValid = false;
  }

  // 2. Departure date check (cannot be in the past)
  if (!departDate) {
    document.getElementById("errorDate").textContent = "Please choose a departure date.";
    isValid = false;
  } else {
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    if (new Date(departDate) < today) {
      document.getElementById("errorDate").textContent = "Departure date cannot be in the past.";
      isValid = false;
    }
  }

  // 3. Trip duration check
  if (isNaN(tripDays) || tripDays < 1 || tripDays > 30) {
    document.getElementById("errorDays").textContent = "Trip duration must be between 1 and 30 days.";
    isValid = false;
  }

  // 4. Solo vs. Group mode & budget check
  var modeRadios = form.elements["travelMode"];
  var selectedMode = "Solo";
  for (var m = 0; m < modeRadios.length; m++) {
    if (modeRadios[m].checked) {
      selectedMode = modeRadios[m].value;
      break;
    }
  }

  var travelersCount = 1;
  var perPersonBudget = parseInt(document.getElementById("memberBudget").value, 10) || 5000;

  if (selectedMode === "Group") {
    travelersCount = parseInt(document.getElementById("groupSize").value, 10);
    perPersonBudget = parseInt(document.getElementById("perPersonBudget").value, 10);
    if (isNaN(travelersCount) || travelersCount < 2 || travelersCount > 30) {
      document.getElementById("errorGroup").textContent = "Group size must be between 2 and 30 travelers.";
      isValid = false;
    } else if (isNaN(perPersonBudget) || perPersonBudget < 800) {
      document.getElementById("errorGroup").textContent = "Please enter a valid budget per person (at least HK$ 800).";
      isValid = false;
    }
  }

  // 5. Multi-select Provinces check
  var provinceBoxes = form.elements["provinces"];
  var selectedProvinces = [];
  for (var i = 0; i < provinceBoxes.length; i++) {
    if (provinceBoxes[i].checked) {
      selectedProvinces.push(provinceBoxes[i].value);
    }
  }
  if (selectedProvinces.length === 0) {
    document.getElementById("errorProvinces").textContent = "Please select at least one province or region.";
    isValid = false;
  }

  // 6. Travel interests check (including Other)
  var interestBoxes = form.elements["interests"];
  var selectedInterests = [];
  for (var j = 0; j < interestBoxes.length; j++) {
    if (interestBoxes[j].checked) {
      if (interestBoxes[j].value === "Other") {
        var customOther = document.getElementById("otherInterestText").value.trim();
        selectedInterests.push(customOther ? "Other (" + customOther + ")" : "Other");
      } else {
        selectedInterests.push(interestBoxes[j].value);
      }
    }
  }
  if (selectedInterests.length === 0) {
    document.getElementById("errorInterests").textContent = "Please select at least one travel preference.";
    isValid = false;
  }

  // 7. Terms agreement check
  if (!agreeTerms) {
    document.getElementById("errorTerms").textContent = "You must agree to the club guidelines before submitting.";
    isValid = false;
  }

  if (!isValid) {
    return false;
  }

  var accomRadios = form.elements["accommodation"];
  var selectedAccom = "Standard Hotel";
  for (var k = 0; k < accomRadios.length; k++) {
    if (accomRadios[k].checked) {
      selectedAccom = accomRadios[k].value;
      break;
    }
  }

  var routeTips = {
    "Beijing": "Forbidden City, Mutianyu Great Wall, and free Hutong food walk (Peking Roast Duck).",
    "Shanghai": "Free Bund sunset walk, Yu Garden, and Former French Concession cafes (Xiaolongbao).",
    "Sichuan": "Chengdu Panda Base, Jiuzhaigou Valley, and free Jinli Street (Sichuan Hotpot).",
    "Shaanxi": "Terracotta Warriors, Xi'an City Wall, and free Muslim Quarter (Roujiamo).",
    "Xinjiang": "Kanas Lake, Sayram Lake, and free Grand Bazaar (Lamb Skewers).",
    "Guangxi": "Free Elephant Trunk Hill & West Street, plus Li River cruise (Guilin Rice Noodles)."
  };

  var totalGroupBudget = perPersonBudget * travelersCount;
  var minRecommendedPerPerson = tripDays * 650;
  var budgetNote = perPersonBudget < minRecommendedPerPerson
    ? "Per-person budget (HK$ " + perPersonBudget.toLocaleString() + ") is tight for " + tripDays + " days — we recommend free-entry landmarks and hostels."
    : "Per-person budget (HK$ " + perPersonBudget.toLocaleString() + ") comfortably covers " + tripDays + " days including paid landmarks.";

  var modeSummary = selectedMode === "Group"
    ? "Group (" + travelersCount + " travelers | Est. Group Total: HK$ " + totalGroupBudget.toLocaleString() + ")"
    : "Solo Traveler";

  var memberId = "BTC-" + Math.floor(1000 + Math.random() * 9000);
  var listEl = document.getElementById("summaryDetailsList");

  var provinceTipsHtml = "";
  for (var p = 0; p < selectedProvinces.length; p++) {
    var provName = selectedProvinces[p];
    var tip = routeTips[provName] || ("Bespoke " + provName + " plan focusing on " + selectedInterests.join(", ") + " with rail/flight transit & local food stops.");
    provinceTipsHtml += "<li><strong>" + provName + ":</strong> " + tip + "</li>";
  }

  listEl.innerHTML =
    "<li><strong>Member ID:</strong> " + memberId + " (" + fullName + ")</li>" +
    "<li><strong>Contact:</strong> " + email + " | " + phone + "</li>" +
    "<li><strong>Travel Mode:</strong> " + modeSummary + "</li>" +
    "<li><strong>Departure &amp; Duration:</strong> " + departDate + " (" + tripDays + " day(s)) | <strong>Stay:</strong> " + selectedAccom + "</li>" +
    "<li><strong>Travel Preferences:</strong> " + selectedInterests.join(", ") + "</li>" +
    "<li><strong>Budget Assessment:</strong> " + budgetNote + "</li>" +
    provinceTipsHtml +
    (notes ? "<li><strong>Special Requests:</strong> " + notes + "</li>" : "");

  var summaryCard = document.getElementById("registrationSummary");
  summaryCard.style.display = "block";
  summaryCard.scrollIntoView({ behavior: "smooth" });
  return false;
}
