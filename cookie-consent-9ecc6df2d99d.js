(function () {
  "use strict";

  const measurementId = "G-QS53JJHV3J";
  // business-events.js reads the same saved choice: { choice, expires }.
  const storageKey = "darjaPrivacyChoice";
  const rememberFor = 182 * 24 * 60 * 60 * 1000; // About six months.
  let analyticsLoaded = false;

  window["ga-disable-" + measurementId] = true;

  function loadAnalytics() {
    window["ga-disable-" + measurementId] = false;
    if (typeof window.gtag === "function") {
      window.gtag("consent", "update", { analytics_storage: "granted" });
    }
    if (analyticsLoaded) return;
    analyticsLoaded = true;

    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () {
      window.dataLayer.push(arguments);
    };

    window.gtag("js", new Date());
    window.gtag("config", measurementId, { anonymize_ip: true });

    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(measurementId);
    document.head.appendChild(script);
  }

  function disableAnalytics() {
    window["ga-disable-" + measurementId] = true;
    if (typeof window.gtag === "function") {
      window.gtag("consent", "update", { analytics_storage: "denied" });
    }
  }

  function readConsent() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (!saved || !(Number(saved.expires) > Date.now())) return null;
      return saved.choice === "accepted" || saved.choice === "rejected" ? saved.choice : null;
    } catch (error) {
      return null;
    }
  }

  function saveConsent(choice) {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ choice: choice, expires: Date.now() + rememberFor }));
    } catch (error) {
      // The choice still applies for the current page if storage is unavailable.
    }
  }

  function createControls() {
    const banner = document.createElement("dialog");
    banner.className = "cookie-consent";
    banner.id = "cookieConsent";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-labelledby", "cookieConsentTitle");
    banner.hidden = true;
    banner.innerHTML =
      '<h2 id="cookieConsentTitle">Your privacy choices</h2>' +
      '<p>We use optional Google Analytics cookies to understand visits, lesson views and downloads, so we can improve Darja with Mongia. You can accept or reject analytics. The website works either way.</p>' +
      '<div class="cookie-consent__actions">' +
      '<button type="button" class="cookie-consent__accept" data-cookie-choice="accepted">Accept analytics</button>' +
      '<button type="button" class="cookie-consent__reject" data-cookie-choice="rejected">Reject analytics</button>' +
      '</div>';

    const settingsButton = document.createElement("button");
    settingsButton.type = "button";
    settingsButton.className = "cookie-settings-button";
    settingsButton.textContent = "Privacy & cookies";
    settingsButton.setAttribute("aria-controls", "cookieConsent");
    settingsButton.hidden = true;

    document.body.prepend(banner); // First, so keyboard users reach it straight away.
    const privacyBar = document.createElement("div");
    privacyBar.className = "cookie-privacy-bar";
    privacyBar.appendChild(settingsButton);
    const footers = document.querySelectorAll("footer");
    let footer = footers[footers.length - 1];
    if (!footer) {
      footer = document.createElement("footer");
      footer.className = "darja-privacy-footer";
      document.body.appendChild(footer);
    }
    footer.appendChild(privacyBar);

    let openedFromSettings = false;

    // The box stays at the bottom and never blocks the page. Setting `open`
    // instead of calling show() keeps the keyboard focus where it is on arrival.
    function showBanner() {
      banner.hidden = false;
      banner.setAttribute("open", "");
      settingsButton.hidden = true;
    }

    function hideBanner() {
      banner.close();
      banner.hidden = true;
      settingsButton.hidden = false;
    }

    banner.addEventListener("click", function (event) {
      const button = event.target.closest("[data-cookie-choice]");
      if (!button) return;

      const choice = button.dataset.cookieChoice;
      saveConsent(choice);
      if (choice === "accepted") {
        loadAnalytics();
      } else {
        disableAnalytics();
      }
      hideBanner();
      if (openedFromSettings) settingsButton.focus({ preventScroll: true });
      openedFromSettings = false;
    });

    settingsButton.addEventListener("click", function () {
      openedFromSettings = true;
      showBanner();
      banner.querySelector("button").focus({ preventScroll: true });
    });
    // A choice made in another tab, or on a later page before going back, counts here too.
    function applySavedChoice() {
      const choice = readConsent();
      if (choice === "accepted") loadAnalytics();
      else disableAnalytics();
      if (choice && banner.open) hideBanner();
    }
    window.addEventListener("storage", function (event) {
      if (event.storageArea !== localStorage || (event.key !== storageKey && event.key !== null)) return;
      applySavedChoice();
    });
    window.addEventListener("pageshow", function (event) {
      if (event.persisted) applySavedChoice();
    });

    const consent = readConsent();
    const url = new URL(window.location.href);
    const openPrivacy = url.searchParams.get("privacy") === "open";
    if (openPrivacy) {
      url.searchParams.delete("privacy");
      history.replaceState(history.state, "", url);
    }
    if (consent === "accepted") {
      loadAnalytics();
      settingsButton.hidden = false;
    } else if (consent === "rejected") {
      settingsButton.hidden = false;
    } else {
      showBanner();
    }
    if (openPrivacy) showBanner();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", createControls);
  } else {
    createControls();
  }
})();
