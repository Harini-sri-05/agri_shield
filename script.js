/* =====================================================================
   AgriShield — Onion Selling Decision Frontend
   Plain JavaScript (no external libraries required)
   ===================================================================== */

(() => {
  "use strict";

  /* -------------------------------------------------------------------
     1. ALL TAMIL & ENGLISH TEXT IN ONE OBJECT
     ------------------------------------------------------------------- */
  const TEXT = {
    en: {
      pageTitle: "AgriShield — Sell now or wait?",
      skipLink: "Skip to calculator",
      brandName: "AgriShield",
      tagline: "Sell now or wait?",
      bannerSubline: "Fresh produce price advisor for farmers",
      langSwitchLabel: "Language switch",
      showcaseKicker: "Smart harvest decisions",
      showcaseTitle: "Know the right day to sell your harvest.",
      showcasePoint1: "Compare Market 1 & Market 2 rates",
      showcasePoint2: "Include storage & 7-day spoilage",
      showcasePoint3: "Role-based access for Farmers, Officers & Admin",
      cropGridTitle: "Choose your crop",
      cropGridSubtitle: "Choose a category and select a crop with available sample data.",
      cropSelectedBadge: "Selected",
      cropComingSoon: "Coming soon",
      photoPlaceholder: "Photo placeholder",

      sampleBadge: "Sample data",
      previewDataLabel: "Preview data:",
      modeFresh: "Fresh sample",
      modeStale: "Old sample",
      modeMissing: "Missing forecast",
      updatedToday: "Sample data • Updated: {date}",
      updatedOld: "Sample data • Last updated: {date} (old)",
      updatedMissing: "Sample data • 7-day forecast missing",

      lowConfidenceTitle: "Low confidence",
      lowConfidenceOld:
        "This price data is {days} days old (last updated {date}). Check local mandi rates before deciding.",
      lowConfidenceMissing:
        "7-day price forecast is missing for one or both markets. Result uses only the available prices.",
      lowConfidenceBoth:
        "This price data is old ({date}) and 7-day forecast values are missing. Check local mandi rates before deciding.",

      formTitle: "Enter your harvest details",
      formSubtitle: "Compare selling today versus waiting 7 days.",
      labelQuantity: "Quantity (quintals)",
      hintQuantity: "1 quintal = 100 kg",
      labelStorageType: "Storage type",
      hintStorageType: "Typical values update automatically; you can edit them.",
      storageOpen: "Open shed / floor",
      storageVentilated: "Ventilated store (chawl)",
      storageCold: "Cold storage",
      labelStorageCost: "Storage cost (₹ / quintal / day)",
      hintStorageCost: "Rent, handling, or cooling per quintal per day.",
      labelSpoilage: "Spoilage for 7 days (%)",
      hintSpoilage: "Weight loss or rot expected in 7 days (0 to 100%).",
      labelTransportTemplate: "Transport to {market} (₹ / quintal)",
      hintTransport: "Loading, unloading, and vehicle fare per quintal.",
      checkButton: "Check",

      errorSummary: "Please fix {count} input issue(s) highlighted below.",
      errEmpty: "Please enter a value.",
      errInvalidNumber: "Please enter a valid number.",
      errNegative: "Value cannot be negative.",
      errQuantityZero: "Quantity must be greater than 0 quintals.",
      errSpoilageMax: "Spoilage cannot be more than 100%.",

      resultHeading: "Best option for you",
      optionSellToday: "Sell today at {market}",
      optionWait7: "Wait 7 days and sell at {market}",
      moneyInHandLabel: "Money in hand",
      subToday: "Estimated at today's sample price, after transport",
      subWaitRange: "Possible 7-day range: {low} to {high}",
      bestTag: "Best",

      riskGreen: "Waiting risk: Low",
      riskYellow: "Waiting risk: Medium",
      riskRed: "Waiting risk: High",

      reasonSellToday:
        "Selling today at {market} earns {bestAmount}. Waiting 7 days gives {diffText} after storage and spoilage, so selling now is safer.",
      reasonSellTodayMissing:
        "Forecast is missing, so selling today at {market} for {bestAmount} is the safest available option.",
      reasonSellTodayRiskyWait:
        "Selling today at {market} is estimated to give {bestAmount}. Waiting {days} days could earn {expectedAmount} on average, but risks dropping to {lowAmount} (less than today), so selling today is safer.",
      reasonWaitLowRisk:
        "Waiting 7 days for {market} gives about {gain} more than selling today. Even in the low price case ({lowAmount}), you still earn more.",
      reasonWaitMediumRisk:
        "Waiting 7 days for {market} is expected to earn {gain} more, but if price drops to the low estimate you get {lowAmount} (below today's {todayAmount}).",
      reasonWaitHighRisk:
        "Waiting 7 days shows {gain} more on average, but risk is high because of {riskCause}. Low estimate is {lowAmount}.",
      reasonWaitOldData:
        "Based on old data, {market} after 7 days looks {gain} higher, but confirm today's mandi rate first.",
      riskCauseSpoilage: "high spoilage ({spoilage}%)",
      riskCauseDrop: "a sharp possible price drop",
      riskCauseBoth: "high spoilage ({spoilage}%) and possible price drop",
      diffLess: "{amount} less",
      diffMore: "only {amount} more",
      diffSame: "about the same",

      metaSellableQty: "Sellable {crop} (after {spoilage}% loss): {qty} qtl",
      metaBreakEven:
        "{market}: waiting pays only if the price after {days} days is above {price}/qtl",
      metaStorageTotal: "7-day storage cost: {amount}",
      metaDataStatus: "Status: {status}",
      statusFresh: "Fresh sample",
      statusLowConf: "Low confidence",

      tableTitle: "Market comparison",
      tableSubtitle: "Net money in hand after transport, storage, and spoilage.",
      scrollHint: "Swipe sideways to view all columns →",
      colMarket: "Market",
      colToday: "Today",
      col7Low: "7 days: Low",
      col7Expected: "7 days: Expected",
      col7High: "7 days: High",
      pricePerQtl: "{price}/qtl",
      missingShort: "Missing",
      costNoteTemplate:
        "Calculation uses {qty} quintals, storage {storageCost}/qtl/day for 7 days ({storageTotal} total), and {spoilage}% spoilage ({sellable} qtl left to sell after 7 days).",

      chartTitle: "Price history & 7-day forecast",
      chartSubtitle: "{crop} mandi price (₹ per quintal). Dashed line shows sample forecast.",
      chartForecastLabel: "7-day forecast (dashed)",
      chartRangeLabel: "Low–High range",
      chartD21Label: "21d ago",
      chartD12Label: "12d ago",
      chartTodayLabel: "Today",
      chartPlus7Label: "+7d",
      chartYAxisTitle: "₹ / quintal",
      chartDesc: "Line chart comparing historical and forecasted {crop} prices per quintal for both markets.",
      chartNow: "Today: {price}",
      chartExpected: "Expected +7d: {price}",
      chartMissingForecast: "Forecast missing",

      market1Name: "Market 1 (Oddanchatram)",
      market2Name: "Market 2 (Koyambedu)",
      market1Short: "Market 1",
      market2Short: "Market 2",

      footerNote:
        "AgriShield uses sample data until live market prices are configured. Replace getForecast() in script.js to connect a Python backend.",

      /* --- Auth, Roles & Dashboards (EN) --- */
      loadingSession: "Checking your account...",
      authTitle: "Sign in to AgriShield",
      authSubtitle: "Log in with your email and password to open your dashboard.",
      authTabsLabel: "Account options",
      tabLogin: "Login",
      tabSignup: "Farmer Sign Up",
      tabReset: "Forgot Password",
      configMissingTitle: "Firebase setup needed",
      configMissingBody:
        "Replace the placeholders in firebase-config.js to enable login and saving. You can still test the forecast right now using \"Try without login\".",
      fileProtocolTitle: "Run from a local server for login",
      fileProtocolBody:
        "Firebase login needs http://localhost (for example VS Code Live Server or python -m http.server). You can still click \"Try without login\" to test the forecast.",
      labelEmail: "Email",
      labelPassword: "Password",
      labelConfirmPassword: "Confirm password",
      labelFullName: "Full name",
      hintPassword: "At least 6 characters.",
      showPassword: "Show",
      hidePassword: "Hide",
      loginBtn: "Login",
      forgotLink: "Forgot your password?",
      signupFarmerOnlyNote:
        "Public sign-up creates Farmer accounts only. Passwords are handled securely by Firebase Auth and never stored in Firestore.",
      signupBtn: "Create Farmer Account",
      resetHelpText: "Enter your account email. We will send a password reset link.",
      sendResetBtn: "Send reset link",
      orWord: "or",
      tryGuestBtn: "Try without login",
      tryGuestSub: "Open forecast now (nothing saved)",
      backToCalcBtn: "← Back",
      googleSignInBtn: "Sign in with Google",
      errAuthPopupClosed: "Google sign-in was cancelled. Please try again.",
      errAuthPopupBlocked: "Pop-up was blocked by the browser. Please allow pop-ups and try again.",
      errAuthAccountExistsDiff: "An account already exists with this email using a different sign-in method.",
      guestLoginBtn: "Login / Sign up",
      logoutBtn: "Logout",
      guestBannerTitle: "Guest preview mode",
      guestBannerBody:
        "You are using AgriShield without logging in. Results are not saved. Sign up or log in as a Farmer to save your past results.",
      guestBannerSlim: "Results are not saved — log in or sign up as a Farmer to save history.",
      heroBannerSub: "Compare today's mandi rate with 7-day storage and spoilage in seconds.",
      heroCheckCropBtn: "Check my crop",
      quickCardsHeading: "Quick overview",
      quickTodayPriceTitle: "Today's price",
      quickNearbyTitle: "Nearby market",
      quickWeatherTitle: "Weather",
      quickWeatherHint: "Select a district or use location below",
      notAvailable: "Not available",
      quickPriceBestAt: "{market} (best today)",
      quickPriceNoDistrict: "No data for this district",
      quickNearbySampleHint: "Sample mandi • Use location for nearest",
      quickWeatherRainSub: "Humidity {hum}% • Rain {rain} mm",

      roleFarmer: "Farmer",
      roleOfficer: "Field officer",
      roleAdmin: "Admin",
      roleGuest: "Guest",
      liveBadge: "Live market data",
      modeLive: "Live prices",
      updatedLive: "Live prices • Updated: {date}",
      updatedLiveOld: "Live prices • Last updated: {date} (old)",
      updatedLiveMissing: "Live prices • 7-day forecast missing",

      savedSuccess: "Saved to your past results.",
      saveFailed: "Could not save this result: {msg}",
      errAuthFields: "Please enter both email and password.",
      errAuthEmail: "Please enter a valid email address.",
      errAuthName: "Please enter your full name.",
      errAuthPasswordShort: "Password must be at least 6 characters.",
      errAuthPasswordMismatch: "Passwords do not match.",
      errAuthInvalidCred: "Wrong email or password. Please try again.",
      errAuthEmailInUse: "This email is already registered. Try logging in.",
      errAuthWeakPassword: "Password is too weak. Use at least 6 characters.",
      errAuthTooMany: "Too many attempts. Please wait a minute and try again.",
      errAuthNetwork: "Network error. Check your internet connection.",
      errAuthPermission: "You do not have permission for this action.",
      errAuthNotConfigured: "Firebase is not configured yet. Update firebase-config.js first.",
      errAuthProfileMissing:
        "Account profile not found in Firestore. Ask Admin to create your users/{uid} document.",
      errAuthGeneric: "Something went wrong. Please try again.",
      resetSentMsg: "Password reset link sent to {email}. Check your inbox.",
      signupSuccessMsg: "Farmer account created! Opening your dashboard...",

      refreshBtn: "Refresh",
      historyTitle: "My past results",
      historySubtitle: "Only you (and your assigned field officer) can view your saved crop records.",
      noHistoryYet: "No saved results yet. Click Check above to save your first result.",
      verifiedYes: "Verified by officer",
      verifiedNo: "Pending verification",
      officerNoteLabel: "Officer note:",
      deleteBtn: "Delete",
      deletedMsg: "Saved result deleted.",
      confirmDeleteRecord: "Delete this saved result?",
      labelStorageShort: "Storage",
      labelBestOption: "Best option",
      labelRisk: "Risk",
      labelDate: "Date",
      labelQuantityShort: "Quantity",
      labelSpoilageShort: "Spoilage",

      officerTitle: "Assigned farmers",
      officerSubtitle: "Review and verify crop and storage details submitted by your assigned farmers.",
      noAssignedFarmers: "No farmers are assigned to you yet. Ask Admin to assign farmers.",
      noFarmerRecords: "This farmer has not saved any crop records yet.",
      markVerifiedLabel: "Mark crop & storage details as verified",
      verificationNotePlaceholder: "Add a short verification note (optional)",
      saveVerificationBtn: "Save verification",
      verificationSavedMsg: "Verification saved for {name}.",
      farmerRecordsHeading: "Crop records for {name}",
      fieldSpoilagePct: "Spoilage (%)",
      fieldStorageCost: "Storage (₹/qtl/day)",

      updatePricesTitle: "Update market prices",
      updatePricesSubtitle: "Publish today's mandi rate and 7-day forecast for Market 1 and Market 2.",
      labelTodayPrice: "Today's price (₹/qtl)",
      labelLow7: "7-day Low (₹/qtl)",
      labelExpected7: "7-day Expected (₹/qtl)",
      labelHigh7: "7-day High (₹/qtl)",
      labelForecastMissingToggle: "7-day forecast missing / unavailable",
      saveMarketBtn: "Update prices",
      marketSavedMsg: "{market} prices updated.",
      errMarketNumbers: "Enter valid positive today price and non-negative forecast values.",
      errMarketOrder: "Forecast must follow: Low ≤ Expected ≤ High.",
      errLiveNotReady: "Firebase must be configured to update market prices.",

      adminUsersTitle: "Manage users & roles",
      adminUsersSubtitle: "Assign roles (Farmer, Field officer, Admin) and link farmers to a field officer.",
      adminSelfRoleNote:
        "For safety, you cannot change your own role here. Firestore rules also block self-role changes.",
      statTotalUsers: "Total users",
      statFarmers: "Farmers",
      statOfficers: "Field officers",
      statAdmins: "Admins",
      labelRole: "Role",
      labelAssignOfficer: "Assigned field officer",
      unassignedOption: "Not assigned",
      saveUserBtn: "Save",
      userUpdatedMsg: "Updated {name} successfully.",
      youTag: "(You)",
      noUsersFound: "No users found in Firestore yet.",

      /* --- Ask AgriShield Chat & Voice Assistant (EN) --- */
      askFabLabel: "Ask AgriShield",
      assistantTitle: "AgriShield Assistant",
      assistantSubtitle: "Ask by text or voice in English",
      assistantCloseLabel: "Close assistant",
      assistantInputLabel: "Ask a question",
      assistantPlaceholder: "Ask about selling your crop or filling the form...",
      assistantSendBtn: "Send",
      assistantGroundingNote: "Uses only your app numbers",
      micStartLabel: "Speak your question",
      micStopLabel: "Stop recording",
      micListening: "Listening... speak now, then tap mic again to send.",
      micProcessing: "Converting your voice to text...",
      micUnsupported: "Microphone recording is not supported in this browser. Please type your question.",
      micPermissionDenied: "Microphone permission was denied. You can still type your question.",
      listenBtn: "Listen",
      listenLoadingBtn: "Loading...",
      listenStopBtn: "Stop",
      assistantWelcome:
        "Hello! Ask me whether to sell today or wait, or tell me your crop quantity and storage details to fill the form.",
      sampleQ1: "Should I sell my crop today?",
      sampleQ2: "Explain my result",
      sampleQ3: "I have 40 quintals in cold storage",
      confirmTitle: "Confirm values to fill the form",
      confirmApplyBtn: "Apply to form",
      confirmCancelBtn: "Cancel",
      confirmAppliedMsg: "Updated the form with your confirmed values.",
      confirmAppliedLoginNote: "Values filled in the form. Log in or click \"Try without login\" to see the calculator.",
      confirmCanceledMsg: "No changes made to the form.",
      assistantThinking: "Checking your numbers...",
      assistantTooLong: "Please keep your message under 500 characters.",
      assistantRateWait: "Please wait a second before sending another question.",
      assistantOfflineFallback:
        "Assistant could not connect to the Python server. You can keep using the normal calculator form below.",
      assistantVoiceFallback:
        "Voice service is unavailable right now. You can continue typing or use the normal form.",

      /* --- Search, Voice Search, Image Search & Nearby Markets (EN) --- */
      searchTitle: "Search crops & markets",
      searchSubtitle: "Type, speak, or take a photo to find a crop or mandi in Tamil or English.",
      searchInputLabel: "Search crops and markets",
      searchPlaceholder: "Search crop or market (e.g. Onion, வெங்காயம், Koyambedu)...",
      searchClearLabel: "Clear search",
      voiceSearchLabel: "Voice search",
      voiceSearchBtn: "Voice",
      voiceSearchListening: "Speak the crop or market name now...",
      voiceHeardPrefix: "Heard:",
      voiceEditHint: "You can edit the search box above if needed.",
      voiceSearchError: "Could not hear clearly. Please try again or type your search.",
      voicePermissionError: "Microphone permission was denied. Please type in the search box.",
      imageSearchLabel: "Image search",
      imageSearchBtn: "Photo",
      imageScanning: "Checking photo with Teachable Machine model...",
      imageModelMissing:
        "Teachable Machine model not found in /model folder (add model.json, metadata.json, weights.bin). Please type the crop name in the search bar.",
      imageTfMissing: "Image model library did not load (check internet). You can still search by typing.",
      imageNotSure: "Not sure ({pct}% confidence). Try a clearer photo or search by name.",
      imageConfirmQuestion: "Looks like {crop} ({pct}%). Is this right?",
      imageConfirmYes: "Yes, confirm",
      imageConfirmNo: "No, try again",
      imageSelectedCrop: "{crop} selected! Scroll down or enter your harvest details.",
      imageComingSoonMsg: "{crop} — Data not available yet! Choose a ready crop or enter Your price.",
      searchResultsCrops: "Crops",
      searchResultsMarkets: "Markets (Sample data)",
      searchNoResults: "No matching crops or markets found.",
      cropReadyTag: "Active now",

      nearbyTitle: "Nearby markets",
      nearbySubtitle: "Find the 3 closest markets. Your location is never saved.",
      useLocationBtn: "Use my location",
      chooseDistrictLabel: "Or choose a district:",
      chooseDistrictPlaceholder: "Select district...",
      straightLineNote: "Sample data • Distances shown are straight-line distances (not road distance).",
      nearbyMapLabel: "Map of 3 nearest markets",
      nearbyLocating: "Checking your location (not saved)...",
      nearbyLocationReady: "Showing 3 nearest markets from your current location (not saved).",
      nearbyLocationDenied:
        "Location access was denied or unavailable. Choose your district below to see nearby markets.",
      nearbyLocationUnsupported:
        "Geolocation is not supported in this browser. Choose your district below.",
      nearbyDistrictSelected: "Showing 3 nearest markets near {district} (sample data).",
      nearbyNoDistrictData:
        "No local market data for {district} yet. Enter your own price in the calculator above.",
      nearbyLoadError: "Could not load markets.json. Run via http://localhost (e.g. python app.py or Live Server).",
      nearbyMapOffline: "Map tiles need an internet connection. Market details are shown beside this box.",
      distStraightLabel: "Straight-line distance",
      distKm: "{km} km away",
      trendUp: "▲ Up {diff} vs previous",
      trendDown: "▼ Down {diff} vs previous",
      trendSame: "• Same as previous",
      updatedOnLabel: "Updated: {date}",
      youAreHereLabel: "Your selected point (not saved)",

      /* --- Notifications (EN) --- */
      notifyBtnLabel: "Notifications",
      notifyBtnText: "Alerts",
      notifyPanelTitle: "Farmer & Market Alerts",
      notifyPanelSub: "Price updates, decision alerts, and verification status",
      notifyCloseLabel: "Close alerts",
      enableBrowserNotify: "Enable browser alerts",
      browserNotifyEnabledBtn: "Browser alerts enabled",
      markAllReadBtn: "Mark all read",
      notifyEmpty: "No alerts right now.",
      notifyBrowserUnsupported: "Browser desktop notifications are not supported here. All alerts still appear in this panel.",
      notifyBrowserDenied: "Browser notifications are blocked in settings. You can still check all alerts right here.",
      notifyBrowserGranted: "Browser alerts turned on! You will be notified for farmer updates and price changes.",
      notifyTagDecision: "Decision",
      notifyTagMarket: "Market",
      notifyTagFarmer: "Farmer",
      notifyTagData: "Warning",
      notifyTagOfficer: "Officer",
      notifyTagAdmin: "Admin",
      notifyDecisionTitle: "Recommendation ready",
      notifyDecisionBody: "{option} — Money in hand: {amount} ({risk}).",
      notifyOldDataTitle: "Low confidence warning",
      notifyOldDataBody: "Price data is old or missing a 7-day forecast. Verify local mandi rates before selling.",
      notifyMarketTrendTitle: "Price up in {market}",
      notifyMarketTrendBody: "Current price is {price}/qtl (▲ up {diff} vs previous, updated {date}).",
      notifyVerifiedTitle: "Crop record verified by officer",
      notifyVerifiedBody: "{count} saved crop record(s) verified by your field officer.",
      notifyVerifiedNoteSuffix: "Latest note: {note}",
      notifyPendingVerifyTitle: "Pending farmer verifications",
      notifyPendingVerifyBody: "You have {count} farmer crop record(s) waiting for verification.",
      notifyUnassignedTitle: "Unassigned farmers",
      notifyUnassignedBody: "{count} farmer account(s) have not been assigned to a field officer yet.",
      notifySavedRecordTitle: "Result saved to your history",
      notifySavedRecordBody: "Your latest harvest check ({amount}) is saved. Pending field officer verification.",
      notifyPricesPublishedTitle: "Market prices updated",
      notifyPricesPublishedBody: "Live prices for {market} have been published for farmers.",

      /* --- Regional Weather (Open-Meteo) (EN) --- */
      weatherTitle: "Regional weather",
      weatherSubtitle: "Live temperature, humidity, rain, and 7-day farm alerts for Tamil Nadu.",
      weatherOpenMeteoBadge: "Open-Meteo",
      weatherDistrictLabel: "Or choose a Tamil Nadu district:",
      weatherChooseDistrictOpt: "Select Tamil Nadu district...",
      weatherPrompt: "Click \"Use my location\" or choose a Tamil Nadu district to view live weather.",
      weatherLoading: "Loading live weather from Open-Meteo...",
      weatherUnavailable: "Weather unavailable",
      weatherUsingCurrentLoc: "your current location (not saved)",
      weatherShowingFor: "Showing live weather for {place}",
      weatherTempLabel: "Temperature",
      weatherHumidityLabel: "Humidity",
      weatherHumidityHint: "Relative humidity now",
      weatherRainNowLabel: "Rain now",
      weatherRainNowHint: "Current rainfall",
      weather7DayTitle: "7-day forecast",
      weatherTodayLabel: "Today",
      weatherRainChance: "Rain: {pct}%",
      weatherWarnRain: "Rain expected: protect stored {crop}",
      weatherWarnHumidity: "High humidity: spoilage risk may rise for {crop}",
      weatherWarnHeat: "High heat: keep {crop} storage well ventilated",
      weatherWarnClear: "Weather looks favorable for short-term {crop} storage",
      weatherSourceLine: "Data source: Open-Meteo Forecast API",
      weatherUpdatedLine: "Last updated: {time}",
      wmoClear: "Clear sky",
      wmoPartlyCloudy: "Partly cloudy",
      wmoCloudy: "Cloudy",
      wmoFog: "Fog / mist",
      wmoDrizzle: "Light drizzle",
      wmoRain: "Rain",
      wmoThunder: "Thunderstorm",
      labelDistrict: "District",
      hintDistrict: "Choose your district to load local markets and typical transport costs (sample data).",
      districtDefaultOpt: "Select Tamil Nadu district (or use default)...",
      districtNotAvailableYet:
        "Data not available yet for {district}. Please choose Virudhunagar, Madurai, or Chennai.",
      cropCategoriesLabel: "Crop categories",
      catVegetables: "Vegetables",
      catFruits: "Fruits",
      catMillets: "Millets",
      catGrains: "Grains",
      cropNotAvailableYet: "Data not available yet",
      cropUnavailableBanner:
        "Market data is not available yet for {crop}. Enter \"Your price\" below to calculate, or pick a ready crop.",
      yourPriceBadge: "Your price",
      yourPriceSubtitle: "Market data is missing. Enter your own prices per quintal to calculate.",
      manualTodayTemplate: "{market} today price (₹ / quintal)",
      manualFutureTemplate: "{market} price after {days} days (₹ / quintal)",
      errPricePositive: "Please enter a price greater than 0.",
      labelSpoilageDays: "Spoilage for {days} days (%)",
      hintSpoilageDays: "Weight loss or rot expected in {days} days (0 to 100%).",
      formSubtitleCrop: "Compare selling {crop} today versus waiting {days} days.",
      colDaysLow: "{days} days: Low",
      colDaysExpected: "{days} days: Expected",
      colDaysHigh: "{days} days: High",
      optionWaitDays: "Wait {days} days and sell at {market}",
      subWaitRangeDays: "Possible {days}-day range: {low} to {high}",
      chartExpectedDays: "Expected +{days}d: {price}",
      chartPlusDaysLabel: "+{days}d",
      costNoteCropDays:
        "Calculation for {crop}: {qty} quintals, storage {storageCost}/qtl/day for {days} days ({storageTotal} total), and {spoilage}% spoilage ({sellable} qtl left to sell).",
      shareResultBtn: "Share result",
      shareWhatsappBtn: "Share on WhatsApp",
      shareCopyBtn: "Copy text",
      shareCopiedMsg: "Result text copied!",
      shareCopyFailMsg: "Could not copy automatically. Please try Share on WhatsApp.",
      shareNotSelectedDistrict: "Default sample markets",
      shareMsgTemplate:
        "AgriShield Estimate ({date})\nCrop: {crop}\nDistrict: {district}\nMarket: {market}\nAdvice: {advice}\nEstimated money in hand: {amount}\n{risk}\nNote: Estimate based on sample price data."
    },

    ta: {
      pageTitle: "AgriShield — இன்றே விற்கலாமா, காத்திருக்கலாமா?",
      skipLink: "கணக்கீட்டிற்குச் செல்லவும்",
      brandName: "AgriShield",
      tagline: "இன்றே விற்கலாமா, காத்திருக்கலாமா?",
      bannerSubline: "விவசாயிகளுக்கான புதிய காய்கறி & பழ விலை வழிகாட்டி",
      langSwitchLabel: "மொழி மாற்றம்",
      showcaseKicker: "சிறந்த அறுவடை முடிவு",
      showcaseTitle: "உங்கள் அறுவடையை விற்க சரியான நாளை அறிந்திடுங்கள்.",
      showcasePoint1: "சந்தை 1 & சந்தை 2 விலைகளை ஒப்பிடுங்கள்",
      showcasePoint2: "சேமிப்பு & 7 நாள் அழுகல் செலவைக் கணக்கிடுங்கள்",
      showcasePoint3: "விவசாயி, கள அலுவலர் & நிர்வாகி தனிப்பயன் பக்கங்கள்",
      cropGridTitle: "உங்கள் பயிரைத் தேர்ந்தெடுக்கவும்",
      cropGridSubtitle: "வகையைத் தேர்ந்தெடுத்து, தரவு உள்ள பயிரை கிளிக் செய்யவும்.",
      cropSelectedBadge: "தேர்ந்தெடுக்கப்பட்டது",
      cropComingSoon: "விரைவில் வரும்",
      photoPlaceholder: "படம் இடம்பிடிப்பு",

      sampleBadge: "மாதிரித் தரவு",
      previewDataLabel: "தரவு வகை:",
      modeFresh: "புதிய மாதிரி",
      modeStale: "பழைய மாதிரி",
      modeMissing: "கணிப்பு இல்லை",
      updatedToday: "மாதிரித் தரவு • புதுப்பிப்பு: {date}",
      updatedOld: "மாதிரித் தரவு • கடைசிப் புதுப்பிப்பு: {date} (பழையது)",
      updatedMissing: "மாதிரித் தரவு • 7 நாள் விலை கணிப்பு இல்லை",

      lowConfidenceTitle: "குறைந்த நம்பகத்தன்மை",
      lowConfidenceOld:
        "இந்த விலைத் தரவு {days} நாட்கள் பழையது (கடைசிப் புதுப்பிப்பு: {date}). முடிவெடுக்கும் முன் உள்ளூர் மண்டி விலையைச் சரிபார்க்கவும்.",
      lowConfidenceMissing:
        "ஒன்று அல்லது இரண்டு சந்தைகளுக்கான 7 நாள் விலை கணிப்பு இல்லை. கிடைக்கும் விலையை மட்டுமே கொண்டு முடிவு கணக்கிடப்பட்டுள்ளது.",
      lowConfidenceBoth:
        "இந்தத் தரவு பழையது ({date}) மற்றும் 7 நாள் கணிப்புத் தரவும் இல்லை. முடிவெடுக்கும் முன் மண்டி விலையைச் சரிபார்க்கவும்.",

      formTitle: "உங்கள் அறுவடை விவரங்களை உள்ளிடவும்",
      formSubtitle: "இன்றே விற்பதையும் காத்திருந்து விற்பதையும் ஒப்பிடுங்கள்.",
      labelQuantity: "அளவு (குவிண்டால்)",
      hintQuantity: "1 குவிண்டால் = 100 கிலோ",
      labelStorageType: "சேமிப்பு வகை",
      hintStorageType: "வழக்கமான மதிப்புகள் தானாக வரும்; நீங்களே மாற்றலாம்.",
      storageOpen: "திறந்த கொட்டகை / தரை",
      storageVentilated: "காற்றோட்ட சேமிப்புக் கிடங்கு",
      storageCold: "குளிர்பதனக் கிடங்கு",
      labelStorageCost: "சேமிப்புச் செலவு (₹ / குவிண்டால் / நாள்)",
      hintStorageCost: "ஒரு குவிண்டாலுக்கு ஒரு நாள் வாடகை அல்லது பராமரிப்புச் செலவு.",
      labelSpoilage: "7 நாள் அழுகல் / இழப்பு (%)",
      hintSpoilage: "7 நாட்களில் ஏற்படும் எடை குறைப்பு அல்லது அழுகல் (0 முதல் 100%).",
      labelTransportTemplate: "{market} போக்குவரத்துச் செலவு (₹ / குவிண்டால்)",
      hintTransport: "ஏற்றுதல், இறக்குதல் மற்றும் வண்டி வாடகை (ஒரு குவிண்டாலுக்கு).",
      checkButton: "சரிபார்க்கவும்",

      errorSummary: "கீழே காட்டப்பட்ட {count} தவறுகளைச் சரிசெய்யவும்.",
      errEmpty: "தயவுசெய்து ஒரு மதிப்பை உள்ளிடவும்.",
      errInvalidNumber: "சரியான எண்ணை உள்ளிடவும்.",
      errNegative: "மதிப்பு எதிர்மறையாக (0-க்கு குறைவாக) இருக்கக் கூடாது.",
      errQuantityZero: "அளவு 0 குவிண்டாலுக்கு அதிகமாக இருக்க வேண்டும்.",
      errSpoilageMax: "அழுகல் சதவீதம் 100%-க்கு மேல் இருக்கக் கூடாது.",

      resultHeading: "உங்களுக்குச் சிறந்த வழி",
      optionSellToday: "இன்றே {market} சந்தையில் விற்கவும்",
      optionWait7: "7 நாட்கள் கழித்து {market} சந்தையில் விற்கவும்",
      moneyInHandLabel: "கையில் கிடைக்கும் தொகை",
      subToday: "போக்குவரத்துச் செலவு நீங்க இன்றைய மாதிரி விலையின் மதிப்பீடு",
      subWaitRange: "7 நாள் சாத்தியமான வரம்பு: {low} முதல் {high} வரை",
      bestTag: "சிறந்தது",

      riskGreen: "காத்திருப்பு ஆபத்து: குறைவு",
      riskYellow: "காத்திருப்பு ஆபத்து: நடுத்தரம்",
      riskRed: "காத்திருப்பு ஆபத்து: அதிகம்",

      reasonSellToday:
        "இன்றே {market} சந்தையில் விற்றால் {bestAmount} கிடைக்கும். 7 நாட்கள் காத்திருந்தால் சேமிப்பு மற்றும் இழப்பு போக {diffText} வரும்; எனவே இன்றே விற்பதே பாதுகாப்பானது.",
      reasonSellTodayMissing:
        "கணிப்பு இல்லாததால், இன்றே {market} சந்தையில் {bestAmount}-க்கு விற்பதே பாதுகாப்பான வழி.",
      reasonSellTodayRiskyWait:
        "இன்றே {market} சந்தையில் விற்றால் {bestAmount} கிடைக்கும் என மதிப்பிடப்படுகிறது. {days} நாட்கள் காத்திருந்தால் சராசரியாக {expectedAmount} கிடைத்தாலும், விலை குறைந்தால் {lowAmount} (இன்றை விட குறைவு) கிடைக்க வாய்ப்பு உள்ளது; எனவே இன்றே விற்பதே பாதுகாப்பானது.",
      reasonWaitLowRisk:
        "7 நாட்கள் காத்திருந்து {market} சந்தையில் விற்றால் இன்றை விட சுமார் {gain} அதிகம் கிடைக்கும். குறைந்த விலையிலும் ({lowAmount}) இன்றை விட அதிக வருமானம் உள்ளது.",
      reasonWaitMediumRisk:
        "7 நாட்கள் காத்திருந்து {market} சந்தையில் விற்றால் {gain} அதிகம் கிடைக்க வாய்ப்பு உள்ளது. ஆனால் விலை குறைந்தால் {lowAmount} மட்டுமே கிடைக்கும் (இன்றைய தொகை: {todayAmount}).",
      reasonWaitHighRisk:
        "7 நாட்கள் காத்திருந்தால் சராசரியாக {gain} அதிகம் தெரியும்; ஆனால் {riskCause} காரணமாக ஆபத்து அதிகம். குறைந்த கணிப்பு: {lowAmount}.",
      reasonWaitOldData:
        "பழைய தரவின்படி 7 நாட்கள் கழித்து {market} சந்தையில் {gain} அதிகம் தெரிகிறது; ஆனால் முதலில் இன்றைய மண்டி விலையை உறுதிப்படுத்தவும்.",
      riskCauseSpoilage: "அதிக அழுகல் ({spoilage}%)",
      riskCauseDrop: "விலை குறைய அதிக வாய்ப்பு",
      riskCauseBoth: "அதிக அழுகல் ({spoilage}%) மற்றும் விலை குறையும் வாய்ப்பு",
      diffLess: "{amount} குறைவாக",
      diffMore: "வெறும் {amount} மட்டுமே அதிகம்",
      diffSame: "ஏறத்தாழ அதே தொகை",

      metaSellableQty: "விற்கக்கூடிய {crop} ({spoilage}% இழப்பு போக): {qty} குவிண்டால்",
      metaBreakEven:
        "{market}: {days} நாட்களுக்குப் பிறகு விலை குவிண்டாலுக்கு {price}-க்கு மேல் இருந்தால் மட்டுமே காத்திருப்பது லாபம்",
      metaStorageTotal: "7 நாள் சேமிப்புச் செலவு: {amount}",
      metaDataStatus: "நிலை: {status}",
      statusFresh: "புதிய மாதிரி",
      statusLowConf: "குறைந்த நம்பகத்தன்மை",

      tableTitle: "சந்தை ஒப்பீட்டு அட்டவணை",
      tableSubtitle: "போக்குவரத்து, சேமிப்பு மற்றும் அழுகல் போக கையில் கிடைக்கும் நிகரத் தொகை.",
      scrollHint: "அனைத்து விவரங்களையும் பார்க்க பக்கவாட்டில் நகர்த்தவும் →",
      colMarket: "சந்தை",
      colToday: "இன்று",
      col7Low: "7 நாள்: குறைந்தது",
      col7Expected: "7 நாள்: எதிர்பார்ப்பு",
      col7High: "7 நாள்: அதிகபட்சம்",
      pricePerQtl: "{price}/குவி",
      missingShort: "இல்லை",
      costNoteTemplate:
        "கணக்கீடு: {qty} குவிண்டால், சேமிப்பு {storageCost}/குவி/நாள் × 7 நாட்கள் (மொத்தம் {storageTotal}), அழுகல் {spoilage}% (7 நாட்களுக்குப் பின் விற்பனைக்கு {sellable} குவிண்டால்).",

      chartTitle: "விலை வரலாறு & 7 நாள் கணிப்பு",
      chartSubtitle: "{crop} மண்டி விலை (₹ / குவிண்டால்). புள்ளியிட்ட கோடு மாதிரி கணிப்பைக் காட்டுகிறது.",
      chartForecastLabel: "7 நாள் கணிப்பு (புள்ளியிட்ட கோடு)",
      chartRangeLabel: "குறைந்த–அதிக வரம்பு",
      chartD21Label: "21 நாள் முன்",
      chartD12Label: "12 நாள் முன்",
      chartTodayLabel: "இன்று",
      chartPlus7Label: "+7 நாள்",
      chartYAxisTitle: "₹ / குவிண்டால்",
      chartDesc: "இரு சந்தைகளின் {crop} விலை வரலாறு மற்றும் கணிப்பு கோட்டு வரைபடம்.",
      chartNow: "இன்று: {price}",
      chartExpected: "+7 நாள் கணிப்பு: {price}",
      chartMissingForecast: "கணிப்பு இல்லை",

      market1Name: "சந்தை 1 (ஒட்டன்சத்திரம்)",
      market2Name: "சந்தை 2 (கோயம்பேடு)",
      market1Short: "சந்தை 1",
      market2Short: "சந்தை 2",

      footerNote:
        "நேரடி சந்தை விலைகள் அமைக்கப்படும் வரை AgriShield மாதிரித் தரவைப் பயன்படுத்துகிறது. Python backend இணைக்க script.js இல் உள்ள getForecast() பகுதியை மாற்றவும்.",

      /* --- Auth, Roles & Dashboards (TA) --- */
      loadingSession: "உங்கள் கணக்கு சரிபார்க்கப்படுகிறது...",
      authTitle: "AgriShield-இல் உள்நுழைக",
      authSubtitle: "உங்கள் பக்கத்தைத் திறக்க மின்னஞ்சல் மற்றும் கடவுச்சொல் மூலம் உள்நுழையவும்.",
      authTabsLabel: "கணக்கு விருப்பங்கள்",
      tabLogin: "உள்நுழைவு",
      tabSignup: "விவசாயி பதிவு",
      tabReset: "கடவுச்சொல் மறந்துவிட்டதா?",
      configMissingTitle: "Firebase அமைப்பு தேவை",
      configMissingBody:
        "உள்நுழைவு மற்றும் சேமிப்பை இயக்க firebase-config.js கோப்பில் உள்ள placeholder மதிப்புகளை மாற்றவும். இப்போதும் \"உள்நுழையாமல் முயற்சிக்க\" மூலம் கணிக்கலாம்.",
      fileProtocolTitle: "உள்நுழைவுக்கு உள்ளூர் சர்வர் தேவை",
      fileProtocolBody:
        "Firebase உள்நுழைவுக்கு http://localhost தேவை (VS Code Live Server அல்லது python -m http.server). இருப்பினும் \"உள்நுழையாமல் முயற்சிக்க\" பொத்தானைக் கிளிக் செய்து பார்க்கலாம்.",
      labelEmail: "மின்னஞ்சல்",
      labelPassword: "கடவுச்சொல்",
      labelConfirmPassword: "கடவுச்சொல்லை உறுதி செய்க",
      labelFullName: "முழு பெயர்",
      hintPassword: "குறைந்தது 6 எழுத்துகள்.",
      showPassword: "காட்டு",
      hidePassword: "மறை",
      loginBtn: "உள்நுழைக",
      forgotLink: "கடவுச்சொல் மறந்துவிட்டதா?",
      signupFarmerOnlyNote:
        "பொது பதிவு விவசாயி (Farmer) கணக்கை மட்டுமே உருவாக்கும். கடவுச்சொல் Firebase Auth மூலம் பாதுகாப்பாகக் கையாளப்படுகிறது; Firestore-இல் சேமிக்கப்படாது.",
      signupBtn: "விவசாயி கணக்கு உருவாக்கு",
      resetHelpText: "உங்கள் கணக்கு மின்னஞ்சலை உள்ளிடவும். கடவுச்சொல் மாற்ற இணைப்பு அனுப்புவோம்.",
      sendResetBtn: "இணைப்பை அனுப்பு",
      orWord: "அல்லது",
      tryGuestBtn: "உள்நுழையாமல் முயற்சிக்க",
      tryGuestSub: "இப்போதே கணிப்பைப் பார்க்கவும் (சேமிக்கப்படாது)",
      backToCalcBtn: "← பின்செல்",
      googleSignInBtn: "Google மூலம் உள்நுழைய",
      errAuthPopupClosed: "Google உள்நுழைவு ரத்து செய்யப்பட்டது. மீண்டும் முயற்சிக்கவும்.",
      errAuthPopupBlocked: "உலாவியால் pop-up தடுக்கப்பட்டது. அனுமதித்து மீண்டும் முயற்சிக்கவும்.",
      errAuthAccountExistsDiff: "இந்த மின்னஞ்சலில் வேறு உள்நுழைவு முறையுடன் ஏற்கனவே கணக்கு உள்ளது.",
      guestLoginBtn: "உள்நுழை / பதிவு",
      logoutBtn: "வெளியேறு",
      guestBannerTitle: "விருந்தினர் முன்னோட்ட முறை",
      guestBannerBody:
        "நீங்கள் உள்நுழையாமல் AgriShield-ஐப் பயன்படுத்துகிறீர்கள். முடிவுகள் சேமிக்கப்படாது. பழைய முடிவுகளைச் சேமிக்க விவசாயியாகப் பதிவு செய்யவும்.",
      guestBannerSlim: "முடிவுகள் சேமிக்கப்படாது — வரலாற்றைச் சேமிக்க விவசாயியாக உள்நுழையவும்.",
      heroBannerSub: "இன்றைய மண்டி விலையை 7 நாள் சேமிப்பு மற்றும் அழுகலுடன் நொடிகளில் ஒப்பிடுங்கள்.",
      heroCheckCropBtn: "என் பயிரைச் சரிபார்",
      quickCardsHeading: "விரைவு சுருக்கம்",
      quickTodayPriceTitle: "இன்றைய விலை",
      quickNearbyTitle: "அருகிலுள்ள சந்தை",
      quickWeatherTitle: "வானிலை",
      quickWeatherHint: "கீழே மாவட்டத்தைத் தேர்ந்தெடுக்கவும் அல்லது இருப்பிடத்தைப் பயன்படுத்தவும்",
      notAvailable: "கிடைக்கவில்லை",
      quickPriceBestAt: "{market} (இன்று சிறந்தது)",
      quickPriceNoDistrict: "இந்த மாவட்டத்திற்குத் தரவு இல்லை",
      quickNearbySampleHint: "மாதிரிச் சந்தை • அருகிலுள்ளதைப் பார்க்க இருப்பிடம் தட்டவும்",
      quickWeatherRainSub: "ஈரப்பதம் {hum}% • மழை {rain} மி.மீ",

      roleFarmer: "விவசாயி",
      roleOfficer: "கள அலுவலர்",
      roleAdmin: "நிர்வாகி",
      roleGuest: "விருந்தினர்",
      liveBadge: "நேரடி சந்தை விலை",
      modeLive: "நேரடி விலை",
      updatedLive: "நேரடி விலை • புதுப்பிப்பு: {date}",
      updatedLiveOld: "நேரடி விலை • கடைசிப் புதுப்பிப்பு: {date} (பழையது)",
      updatedLiveMissing: "நேரடி விலை • 7 நாள் கணிப்பு இல்லை",

      savedSuccess: "உங்கள் பழைய முடிவுகளில் சேமிக்கப்பட்டது.",
      saveFailed: "இந்த முடிவைச் சேமிக்க முடியவில்லை: {msg}",
      errAuthFields: "மின்னஞ்சல் மற்றும் கடவுச்சொல் இரண்டையும் உள்ளிடவும்.",
      errAuthEmail: "சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்.",
      errAuthName: "உங்கள் முழு பெயரை உள்ளிடவும்.",
      errAuthPasswordShort: "கடவுச்சொல் குறைந்தது 6 எழுத்துகளாக இருக்க வேண்டும்.",
      errAuthPasswordMismatch: "இரு கடவுச்சொற்களும் பொருந்தவில்லை.",
      errAuthInvalidCred: "மின்னஞ்சல் அல்லது கடவுச்சொல் தவறானது. மீண்டும் முயற்சிக்கவும்.",
      errAuthEmailInUse: "இந்த மின்னஞ்சல் ஏற்கனவே பதிவு செய்யப்பட்டுள்ளது. உள்நுழைந்து பார்க்கவும்.",
      errAuthWeakPassword: "கடவுச்சொல் வலிமை குறைவாக உள்ளது. குறைந்தது 6 எழுத்துகள் பயன்படுத்தவும்.",
      errAuthTooMany: "பல முறை முயற்சி செய்யப்பட்டது. சற்று நேரம் கழித்து மீண்டும் முயற்சிக்கவும்.",
      errAuthNetwork: "இணையப் பிழை. உங்கள் இணைப்பைச் சரிபார்க்கவும்.",
      errAuthPermission: "இந்தச் செயலுக்கு உங்களுக்கு அனுமதி இல்லை.",
      errAuthNotConfigured: "Firebase இன்னும் அமைக்கப்படவில்லை. முதலில் firebase-config.js கோப்பை மாற்றவும்.",
      errAuthProfileMissing:
        "Firestore-இல் உங்கள் கணக்கு விவரம் கிடைக்கவில்லை. நிர்வாகியிடம் users/{uid} ஆவணத்தை உருவாக்கச் சொல்லவும்.",
      errAuthGeneric: "ஏதோ தவறு நடந்துவிட்டது. மீண்டும் முயற்சிக்கவும்.",
      resetSentMsg: "கடவுச்சொல் மாற்ற இணைப்பு {email} முகவரிக்கு அனுப்பப்பட்டது.",
      signupSuccessMsg: "விவசாயி கணக்கு உருவாக்கப்பட்டது! உங்கள் பக்கம் திறக்கிறது...",

      refreshBtn: "புதுப்பி",
      historyTitle: "என் பழைய முடிவுகள்",
      historySubtitle: "உங்கள் சேமிக்கப்பட்ட பதிவுகளை நீங்களும் உங்கள் கள அலுவலரும் மட்டுமே பார்க்க முடியும்.",
      noHistoryYet: "இன்னும் சேமிக்கப்பட்ட முடிவுகள் இல்லை. மேலே சரிபார்க்கவும் பொத்தானை அழுத்தவும்.",
      verifiedYes: "அலுவலரால் சரிபார்க்கப்பட்டது",
      verifiedNo: "சரிபார்ப்பு நிலுவையில்",
      officerNoteLabel: "அலுவலர் குறிப்பு:",
      deleteBtn: "நீக்கு",
      deletedMsg: "சேமிக்கப்பட்ட முடிவு நீக்கப்பட்டது.",
      confirmDeleteRecord: "இந்தப் பதிவை நீக்கவா?",
      labelStorageShort: "சேமிப்பு",
      labelBestOption: "சிறந்த வழி",
      labelRisk: "ஆபத்து",
      labelDate: "தேதி",
      labelQuantityShort: "அளவு",
      labelSpoilageShort: "அழுகல்",

      officerTitle: "ஒதுக்கப்பட்ட விவசாயிகள்",
      officerSubtitle: "உங்களுக்கு ஒதுக்கப்பட்ட விவசாயிகளின் பயிர் மற்றும் சேமிப்பு விவரங்களைச் சரிபார்க்கவும்.",
      noAssignedFarmers: "உங்களுக்கு இன்னும் விவசாயிகள் ஒதுக்கப்படவில்லை. நிர்வாகியிடம் கேட்கவும்.",
      noFarmerRecords: "இந்த விவசாயி இன்னும் பயிர் பதிவுகளைச் சேமிக்கவில்லை.",
      markVerifiedLabel: "பயிர் & சேமிப்பு விவரங்கள் சரிபார்க்கப்பட்டதாகக் குறிக்கவும்",
      verificationNotePlaceholder: "குறுகிய சரிபார்ப்பு குறிப்பு (விருப்பமானது)",
      saveVerificationBtn: "சரிபார்ப்பைச் சேமி",
      verificationSavedMsg: "{name} சரிபார்ப்பு சேமிக்கப்பட்டது.",
      farmerRecordsHeading: "{name} — பயிர் பதிவுகள்",
      fieldSpoilagePct: "அழுகல் (%)",
      fieldStorageCost: "சேமிப்பு (₹/குவி/நாள்)",

      updatePricesTitle: "சந்தை விலையைப் புதுப்பி",
      updatePricesSubtitle: "சந்தை 1 மற்றும் சந்தை 2 இன்றைய விலை மற்றும் 7 நாள் கணிப்பைப் பதிவிடுங்கள்.",
      labelTodayPrice: "இன்றைய விலை (₹/குவி)",
      labelLow7: "7 நாள் குறைந்தது (₹/குவி)",
      labelExpected7: "7 நாள் எதிர்பார்ப்பு (₹/குவி)",
      labelHigh7: "7 நாள் அதிகபட்சம் (₹/குவி)",
      labelForecastMissingToggle: "7 நாள் கணிப்பு இல்லை / கிடைக்கவில்லை",
      saveMarketBtn: "விலையைப் புதுப்பி",
      marketSavedMsg: "{market} விலை புதுப்பிக்கப்பட்டது.",
      errMarketNumbers: "சரியான இன்றைய விலை மற்றும் எதிர்மறையற்ற கணிப்பு மதிப்புகளை உள்ளிடவும்.",
      errMarketOrder: "கணிப்பு மதிப்பு: குறைந்தது ≤ எதிர்பார்ப்பு ≤ அதிகபட்சம்.",
      errLiveNotReady: "சந்தை விலையைப் புதுப்பிக்க Firebase அமைப்பு அவசியம்.",

      adminUsersTitle: "பயனர்கள் மற்றும் பொறுப்புகளை நிர்வகி",
      adminUsersSubtitle: "பொறுப்புகளை (விவசாயி, கள அலுவலர், நிர்வாகி) மாற்றவும் மற்றும் விவசாயிகளை அலுவலருக்கு ஒதுக்கவும்.",
      adminSelfRoleNote:
        "பாதுகாப்புக்காக, உங்கள் சொந்தப் பொறுப்பை இங்கே மாற்ற முடியாது. Firestore விதிகளும் இதைத் தடுக்கின்றன.",
      statTotalUsers: "மொத்த பயனர்கள்",
      statFarmers: "விவசாயிகள்",
      statOfficers: "கள அலுவலர்கள்",
      statAdmins: "நிர்வாகிகள்",
      labelRole: "பொறுப்பு",
      labelAssignOfficer: "ஒதுக்கப்பட்ட கள அலுவலர்",
      unassignedOption: "ஒதுக்கப்படவில்லை",
      saveUserBtn: "சேமி",
      userUpdatedMsg: "{name} விவரம் புதுப்பிக்கப்பட்டது.",
      youTag: "(நீங்கள்)",
      noUsersFound: "Firestore-இல் பயனர்கள் இன்னும் இல்லை.",

      /* --- Ask AgriShield Chat & Voice Assistant (TA) --- */
      askFabLabel: "AgriShield-இடம் கேள்",
      assistantTitle: "AgriShield உதவியாளர்",
      assistantSubtitle: "தமிழில் தட்டச்சு செய்யவும் அல்லது பேசவும்",
      assistantCloseLabel: "உதவியாளரை மூடு",
      assistantInputLabel: "கேள்வி கேட்கவும்",
      assistantPlaceholder: "பயிர் விற்பனை அல்லது படிவம் பற்றி கேளுங்கள்...",
      assistantSendBtn: "அனுப்பு",
      assistantGroundingNote: "உங்கள் கணக்கீட்டு எண்கள் மட்டுமே",
      micStartLabel: "குரலில் கேள்வி கேட்கவும்",
      micStopLabel: "பதிவை நிறுத்து",
      micListening: "கேட்கிறது... இப்போது பேசுங்கள்; முடிந்ததும் மைக்கை மீண்டும் தட்டவும்.",
      micProcessing: "உங்கள் குரலை எழுத்தாக மாற்றுகிறது...",
      micUnsupported: "இந்த உலாவியில் குரல் பதிவு இல்லை. தயவுசெய்து தட்டச்சு செய்யவும்.",
      micPermissionDenied: "மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது. நீங்கள் தட்டச்சு செய்து கேட்கலாம்.",
      listenBtn: "கேள்",
      listenLoadingBtn: "ஏற்றுகிறது...",
      listenStopBtn: "நிறுத்து",
      assistantWelcome:
        "வணக்கம்! இன்றே பயிரை விற்கலாமா அல்லது காத்திருக்கலாமா என்று கேளுங்கள்; அல்லது படிவத்தை நிரப்ப உங்கள் அளவு, சேமிப்பு விவரங்களைச் சொல்லுங்கள்.",
      sampleQ1: "இன்றே என் பயிரை விற்கலாமா?",
      sampleQ2: "என் முடிவை விளக்குக",
      sampleQ3: "என்னிடம் குளிர்பதனக் கிடங்கில் 40 குவிண்டால் உள்ளது",
      confirmTitle: "படிவத்தில் நிரப்ப மதிப்புகளை உறுதி செய்க",
      confirmApplyBtn: "படிவத்தில் நிரப்பு",
      confirmCancelBtn: "வேண்டாம்",
      confirmAppliedMsg: "உங்கள் உறுதிசெய்த மதிப்புகள் படிவத்தில் நிரப்பப்பட்டன.",
      confirmAppliedLoginNote: "மதிப்புகள் நிரப்பப்பட்டன. கணக்கீட்டைப் பார்க்க உள்நுழையவும் அல்லது \"உள்நுழையாமல் முயற்சிக்க\" என்பதைத் தட்டவும்.",
      confirmCanceledMsg: "படிவத்தில் எந்த மாற்றமும் செய்யப்படவில்லை.",
      assistantThinking: "உங்கள் எண்களைச் சரிபார்க்கிறது...",
      assistantTooLong: "செய்தியை 500 எழுத்துகளுக்குள் சுருக்கமாக அனுப்பவும்.",
      assistantRateWait: "அடுத்த கேள்வியை அனுப்ப ஒரு விநாடி காத்திருக்கவும்.",
      assistantOfflineFallback:
        "Python உதவியாளர் சர்வருடன் இணைக்க முடியவில்லை. கீழே உள்ள வழக்கமான படிவத்தைத் தொடர்ந்து பயன்படுத்தலாம்.",
      assistantVoiceFallback:
        "குரல் சேவை இப்போது கிடைக்கவில்லை. தட்டச்சு செய்யலாம் அல்லது வழக்கமான படிவத்தைப் பயன்படுத்தலாம்.",

      /* --- Search, Voice Search, Image Search & Nearby Markets (TA) --- */
      searchTitle: "பயிர்கள் & சந்தைகளைத் தேடு",
      searchSubtitle: "தமிழ் அல்லது ஆங்கிலத்தில் தட்டச்சு செய்யவும், பேசவும், அல்லது புகைப்படம் எடுக்கவும்.",
      searchInputLabel: "பயிர்கள் மற்றும் சந்தைகளைத் தேடு",
      searchPlaceholder: "பயிர் அல்லது சந்தையைத் தேடு (எ.கா. வெங்காயம், Onion, கோயம்பேடு)...",
      searchClearLabel: "தேடலை அழி",
      voiceSearchLabel: "குரல் தேடல்",
      voiceSearchBtn: "குரல்",
      voiceSearchListening: "பயிர் அல்லது சந்தையின் பெயரை இப்போது பேசுங்கள்...",
      voiceHeardPrefix: "கேட்டது:",
      voiceEditHint: "தேவைப்பட்டால் மேலே உள்ள தேடல் பெட்டியில் திருத்தலாம்.",
      voiceSearchError: "தெளிவாகக் கேட்கவில்லை. மீண்டும் பேசவும் அல்லது தட்டச்சு செய்யவும்.",
      voicePermissionError: "மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது. தேடல் பெட்டியில் தட்டச்சு செய்யலாம்.",
      imageSearchLabel: "படம் மூலம் தேடு",
      imageSearchBtn: "படம்",
      imageScanning: "Teachable Machine மாதிரி மூலம் படத்தைச் சரிபார்க்கிறது...",
      imageModelMissing:
        "/model கோப்புறையில் Teachable Machine மாதிரி இல்லை (model.json, metadata.json, weights.bin சேர்க்கவும்). தேடல் பெட்டியில் பெயரைத் தட்டச்சு செய்யலாம்.",
      imageTfMissing: "பட மாதிரி நூலகம் ஏற்றப்படவில்லை (இணையத்தைச் சரிபார்க்கவும்). தட்டச்சு செய்து தேடலாம்.",
      imageNotSure: "உறுதியாக தெரியவில்லை ({pct}%). தெளிவான படத்தை எடுக்கவும் அல்லது பெயரால் தேடவும்.",
      imageConfirmQuestion: "இது {crop} ({pct}%) போல் தெரிகிறது. சரியா?",
      imageConfirmYes: "ஆம், உறுதி செய்",
      imageConfirmNo: "இல்லை, மீண்டும் முயற்சி",
      imageSelectedCrop: "{crop} தேர்ந்தெடுக்கப்பட்டது! கீழே உள்ள படிவத்தில் விவரங்களை உள்ளிடலாம்.",
      imageComingSoonMsg: "{crop} — தரவு இன்னும் இல்லை! தயாராக உள்ள பயிரைத் தேர்ந்தெடுக்கவும் அல்லது உங்கள் விலையை உள்ளிடவும்.",
      searchResultsCrops: "பயிர்கள்",
      searchResultsMarkets: "சந்தைகள் (மாதிரித் தரவு)",
      searchNoResults: "பொருத்தமான பயிர்கள் அல்லது சந்தைகள் கிடைக்கவில்லை.",
      cropReadyTag: "இப்போது தயார்",

      nearbyTitle: "அருகிலுள்ள சந்தைகள்",
      nearbySubtitle: "மிக அருகிலுள்ள 3 சந்தைகளைப் பாருங்கள். உங்கள் இருப்பிடம் சேமிக்கப்படாது.",
      useLocationBtn: "என் இருப்பிடத்தைப் பயன்படுத்து",
      chooseDistrictLabel: "அல்லது மாவட்டத்தைத் தேர்ந்தெடுக்கவும்:",
      chooseDistrictPlaceholder: "மாவட்டத்தைத் தேர்ந்தெடுக்கவும்...",
      straightLineNote: "மாதிரித் தரவு • காட்டப்படும் தூரம் நேர்கோட்டு தூரம் மட்டுமே (சாலை தூரம் அல்ல).",
      nearbyMapLabel: "அருகிலுள்ள 3 சந்தைகளின் வரைபடம்",
      nearbyLocating: "உங்கள் இருப்பிடத்தைச் சரிபார்க்கிறது (சேமிக்கப்படாது)...",
      nearbyLocationReady: "உங்கள் தற்போதைய இருப்பிடத்திலிருந்து அருகிலுள்ள 3 சந்தைகள் (சேமிக்கப்படாது).",
      nearbyLocationDenied:
        "இருப்பிட அனுமதி மறுக்கப்பட்டது அல்லது கிடைக்கவில்லை. கீழே உங்கள் மாவட்டத்தைத் தேர்ந்தெடுக்கவும்.",
      nearbyLocationUnsupported:
        "இந்த உலாவியில் இருப்பிட வசதி இல்லை. கீழே உங்கள் மாவட்டத்தைத் தேர்ந்தெடுக்கவும்.",
      nearbyDistrictSelected: "{district} அருகிலுள்ள 3 சந்தைகள் (மாதிரித் தரவு).",
      nearbyNoDistrictData:
        "{district} மாவட்டத்திற்கு உள்ளூர் சந்தைத் தரவு இன்னும் இல்லை. மேலே உள்ள கணிப்பானில் உங்கள் விலையை உள்ளிடவும்.",
      nearbyLoadError: "markets.json ஏற்ற முடியவில்லை. http://localhost வழியாக இயக்கவும் (python app.py அல்லது Live Server).",
      nearbyMapOffline: "வரைபடத்திற்கு இணையம் தேவை. சந்தை விவரங்கள் பக்கத்தில் காட்டப்பட்டுள்ளன.",
      distStraightLabel: "நேர்கோட்டு தூரம்",
      distKm: "{km} கி.மீ தொலைவில்",
      trendUp: "▲ முந்தையதை விட {diff} உயர்வு",
      trendDown: "▼ முந்தையதை விட {diff} குறைவு",
      trendSame: "• முந்தைய விலையே",
      updatedOnLabel: "புதுப்பிப்பு: {date}",
      youAreHereLabel: "நீங்கள் தேர்ந்தெடுத்த இடம் (சேமிக்கப்படாது)",

      /* --- Notifications (TA) --- */
      notifyBtnLabel: "அறிவிப்புகள்",
      notifyBtnText: "அறிவிப்புகள்",
      notifyPanelTitle: "விவசாயி & சந்தை அறிவிப்புகள்",
      notifyPanelSub: "விலை மாற்றங்கள், முடிவுகள் மற்றும் சரிபார்ப்பு நிலை",
      notifyCloseLabel: "அறிவிப்புகளை மூடு",
      enableBrowserNotify: "உலாவி அறிவிப்பை இயக்கு",
      browserNotifyEnabledBtn: "உலாவி அறிவிப்பு இயக்கப்பட்டது",
      markAllReadBtn: "அனைத்தையும் படித்ததாகக் குறி",
      notifyEmpty: "இப்போது புதிய அறிவிப்புகள் எதுவும் இல்லை.",
      notifyBrowserUnsupported: "இந்த உலாவியில் டெஸ்க்டாப் அறிவிப்பு வசதி இல்லை. அனைத்து அறிவிப்புகளும் இங்கே காட்டப்படும்.",
      notifyBrowserDenied: "உலாவி அறிவிப்பு அனுமதி மறுக்கப்பட்டுள்ளது. எல்லா அறிவிப்புகளையும் இங்கேயே பார்க்கலாம்.",
      notifyBrowserGranted: "உலாவி அறிவிப்புகள் இயக்கப்பட்டது! விவசாயி மற்றும் விலை மாற்ற அறிவிப்புகள் உடனே வரும்.",
      notifyTagDecision: "முடிவு",
      notifyTagMarket: "சந்தை",
      notifyTagFarmer: "விவசாயி",
      notifyTagData: "எச்சரிக்கை",
      notifyTagOfficer: "அலுவலர்",
      notifyTagAdmin: "நிர்வாகி",
      notifyDecisionTitle: "விற்பனை பரிந்துரை தயார்",
      notifyDecisionBody: "{option} — கையில் கிடைக்கும் தொகை: {amount} ({risk}).",
      notifyOldDataTitle: "குறைந்த நம்பகத்தன்மை எச்சரிக்கை",
      notifyOldDataBody: "விலைத் தரவு பழையது அல்லது 7 நாள் கணிப்பு இல்லை. விற்பனைக்கு முன் மண்டி விலையைச் சரிபார்க்கவும்.",
      notifyMarketTrendTitle: "{market} விலை உயர்வு",
      notifyMarketTrendBody: "தற்போதைய விலை {price}/குவி (▲ {diff} உயர்வு, புதுப்பிப்பு: {date}).",
      notifyVerifiedTitle: "கள அலுவலர் சரிபார்ப்பு முடிந்தது",
      notifyVerifiedBody: "உங்கள் {count} பயிர் பதிவு(கள்) கள அலுவலரால் சரிபார்க்கப்பட்டது.",
      notifyVerifiedNoteSuffix: "கடைசி குறிப்பு: {note}",
      notifyPendingVerifyTitle: "சரிபார்ப்பு நிலுவையில் உள்ள பதிவுகள்",
      notifyPendingVerifyBody: "உங்கள் சரிபார்ப்புக்காக {count} விவசாயி பயிர் பதிவு(கள்) காத்திருக்கின்றன.",
      notifyUnassignedTitle: "அலுவலர் ஒதுக்கப்படாத விவசாயிகள்",
      notifyUnassignedBody: "{count} விவசாயி கணக்கு(களுக்கு) இன்னும் கள அலுவலர் ஒதுக்கப்படவில்லை.",
      notifySavedRecordTitle: "முடிவு உங்கள் வரலாற்றில் சேமிக்கப்பட்டது",
      notifySavedRecordBody: "உங்கள் புதிய அறுவடை கணக்கீடு ({amount}) சேமிக்கப்பட்டது. அலுவலர் சரிபார்ப்பு நிலுவையில்.",
      notifyPricesPublishedTitle: "சந்தை விலை புதுப்பிக்கப்பட்டது",
      notifyPricesPublishedBody: "{market} நேரடி விலை விவசாயிகளுக்காக பதிவிடப்பட்டது.",

      /* --- Regional Weather (Open-Meteo) (TA) --- */
      weatherTitle: "பகுதி வானிலை",
      weatherSubtitle: "தமிழ்நாட்டிற்கான நேரடி வெப்பநிலை, ஈரப்பதம், மழை மற்றும் 7 நாள் எச்சரிக்கைகள்.",
      weatherOpenMeteoBadge: "Open-Meteo",
      weatherDistrictLabel: "அல்லது தமிழ்நாடு மாவட்டத்தைத் தேர்ந்தெடுக்கவும்:",
      weatherChooseDistrictOpt: "மாவட்டத்தைத் தேர்ந்தெடுக்கவும்...",
      weatherPrompt: "நேரடி வானிலையைப் பார்க்க \"என் இருப்பிடத்தைப் பயன்படுத்து\" அல்லது மாவட்டத்தைத் தேர்ந்தெடுக்கவும்.",
      weatherLoading: "Open-Meteo விலிருந்து நேரடி வானிலை ஏற்றப்படுகிறது...",
      weatherUnavailable: "வானிலை விவரம் கிடைக்கவில்லை",
      weatherUsingCurrentLoc: "உங்கள் தற்போதைய இடம் (சேமிக்கப்படாது)",
      weatherShowingFor: "{place} பகுதிக்கான நேரடி வானிலை",
      weatherTempLabel: "வெப்பநிலை",
      weatherHumidityLabel: "ஈரப்பதம்",
      weatherHumidityHint: "தற்போதைய காற்றின் ஈரப்பதம்",
      weatherRainNowLabel: "தற்போதைய மழை",
      weatherRainNowHint: "தற்போதைய மழையளவு",
      weather7DayTitle: "7 நாள் வானிலை முன்னறிவிப்பு",
      weatherTodayLabel: "இன்று",
      weatherRainChance: "மழை வாய்ப்பு: {pct}%",
      weatherWarnRain: "மழை வாய்ப்பு: சேமித்த {crop} பயிரைப் பாதுகாக்கவும்",
      weatherWarnHumidity: "அதிக ஈரப்பதம்: {crop} அழுகல் ஆபத்து அதிகரிக்கலாம்",
      weatherWarnHeat: "அதிக வெப்பம்: {crop} சேமிப்புக் கிடங்கில் காற்றோட்டம் இருக்கட்டும்",
      weatherWarnClear: "குறுகிய கால {crop} சேமிப்பிற்கு வானிலை சாதகமாக உள்ளது",
      weatherSourceLine: "தரவு மூலம்: Open-Meteo வானிலை API",
      weatherUpdatedLine: "கடைசிப் புதுப்பிப்பு: {time}",
      wmoClear: "தெளிவான வானம்",
      wmoPartlyCloudy: "பகுதி மேகமூட்டம்",
      wmoCloudy: "மேகமூட்டம்",
      wmoFog: "மூடுபனி",
      wmoDrizzle: "லேசான தூறல்",
      wmoRain: "மழை",
      wmoThunder: "இடி மின்னல் மழை",
      labelDistrict: "மாவட்டம்",
      hintDistrict: "உள்ளூர் சந்தைகள் மற்றும் போக்குவரத்துச் செலவைப் பெற மாவட்டத்தைத் தேர்ந்தெடுக்கவும் (மாதிரித் தரவு).",
      districtDefaultOpt: "தமிழ்நாடு மாவட்டத்தைத் தேர்ந்தெடுக்கவும்...",
      districtNotAvailableYet:
        "{district} மாவட்டத்திற்கான தரவு இன்னும் இல்லை. விருதுநகர், மதுரை அல்லது சென்னையைத் தேர்ந்தெடுக்கவும்.",
      cropCategoriesLabel: "பயிர் வகைகள்",
      catVegetables: "காய்கறிகள்",
      catFruits: "பழங்கள்",
      catMillets: "சிறுதானியங்கள்",
      catGrains: "தானியங்கள்",
      cropNotAvailableYet: "தரவு இன்னும் இல்லை",
      cropUnavailableBanner:
        "{crop} பயிருக்கு சந்தைத் தரவு இன்னும் இல்லை. கீழே \"உங்கள் விலை\" உள்ளிட்டு கணக்கிடலாம் அல்லது தயாராக உள்ள பயிரைத் தேர்ந்தெடுக்கவும்.",
      yourPriceBadge: "உங்கள் விலை",
      yourPriceSubtitle: "சந்தைத் தரவு இல்லை. கணக்கிட உங்கள் சொந்த விலையை (₹/குவிண்டால்) உள்ளிடவும்.",
      manualTodayTemplate: "{market} இன்றைய விலை (₹ / குவிண்டால்)",
      manualFutureTemplate: "{days} நாட்கள் கழித்து {market} விலை (₹ / குவிண்டால்)",
      errPricePositive: "0-க்கு அதிகமான விலையை உள்ளிடவும்.",
      labelSpoilageDays: "{days} நாள் அழுகல் / இழப்பு (%)",
      hintSpoilageDays: "{days} நாட்களில் ஏற்படும் எடை குறைப்பு அல்லது அழுகல் (0 முதல் 100%).",
      formSubtitleCrop: "இன்றே {crop} விற்பதையும் {days} நாட்கள் கழித்து விற்பதையும் ஒப்பிடுங்கள்.",
      colDaysLow: "{days} நாள்: குறைந்தது",
      colDaysExpected: "{days} நாள்: எதிர்பார்ப்பு",
      colDaysHigh: "{days} நாள்: அதிகபட்சம்",
      optionWaitDays: "{days} நாட்கள் கழித்து {market} சந்தையில் விற்கவும்",
      subWaitRangeDays: "{days} நாள் சாத்தியமான வரம்பு: {low} முதல் {high} வரை",
      chartExpectedDays: "+{days} நாள் கணிப்பு: {price}",
      chartPlusDaysLabel: "+{days} நாள்",
      costNoteCropDays:
        "{crop} கணக்கீடு: {qty} குவிண்டால், சேமிப்பு {storageCost}/குவி/நாள் × {days} நாட்கள் (மொத்தம் {storageTotal}), அழுகல் {spoilage}% ({days} நாட்களுக்குப் பின் விற்பனைக்கு {sellable} குவிண்டால்).",
      shareResultBtn: "முடிவைப் பகிர்",
      shareWhatsappBtn: "WhatsApp-இல் பகிர்",
      shareCopyBtn: "உரையை நகலெடு",
      shareCopiedMsg: "முடிவு உரை நகலெடுக்கப்பட்டது!",
      shareCopyFailMsg: "தானாக நகலெடுக்க முடியவில்லை. WhatsApp-இல் பகிர் என்பதைப் பயன்படுத்தவும்.",
      shareNotSelectedDistrict: "இயல்புநிலை மாதிரிச் சந்தைகள்",
      shareMsgTemplate:
        "AgriShield மதிப்பீடு ({date})\nபயிர்: {crop}\nமாவட்டம்: {district}\nசந்தை: {market}\nபரிந்துரை: {advice}\nகையில் கிடைக்கும் மதிப்பிடப்பட்ட தொகை: {amount}\n{risk}\nகுறிப்பு: இது மாதிரி விலைத் தரவின் அடிப்படையிலான மதிப்பீடு மட்டுமே."
    }
  };

  const CATEGORIES = [
    { id: "vegetables", key: "catVegetables" },
    { id: "fruits", key: "catFruits" },
    { id: "millets", key: "catMillets" },
    { id: "grains", key: "catGrains" }
  ];

  /* Fallback crop list until crops.json finishes loading (keeps offline/file:// working) */
  let CROPS = [
    {
      id: "onion",
      en: "Onion",
      ta: "வெங்காயம்",
      category: "vegetables",
      image: "images/onion.jpg",
      icon: "🧅",
      forecastDays: 7,
      updatedDate: "2026-12-28",
      isSample: true,
      active: true,
      storageTypes: [
        { id: "open", nameEn: "Open shed / floor", nameTa: "திறந்த கொட்டகை / தரை", costPerDay: 2, spoilagePct: 12 },
        { id: "ventilated", nameEn: "Ventilated store (chawl)", nameTa: "காற்றோட்ட சேமிப்புக் கிடங்கு", costPerDay: 8, spoilagePct: 5 },
        { id: "cold", nameEn: "Cold storage", nameTa: "குளிர்பதனக் கிடங்கு", costPerDay: 18, spoilagePct: 2 }
      ],
      markets: [
        {
          id: "market1",
          nameKey: "market1Name",
          shortKey: "market1Short",
          color: "#1f6b43",
          transportPerQtl: 60,
          todayPrice: 2250,
          history: [1980, 2020, 2060, 2110, 2090, 2160, 2210, 2250],
          forecast7d: { low: 2050, expected: 2490, high: 2740 }
        },
        {
          id: "market2",
          nameKey: "market2Name",
          shortKey: "market2Short",
          color: "#b45309",
          transportPerQtl: 110,
          todayPrice: 2430,
          history: [2160, 2200, 2250, 2280, 2310, 2350, 2390, 2430],
          forecast7d: { low: 2180, expected: 2810, high: 3090 }
        }
      ]
    },
    { id: "tomato", en: "Tomato", ta: "தக்காளி", category: "vegetables", image: "images/tomato.jpg", icon: "🍅", forecastDays: 3, active: false, markets: [], storageTypes: [] },
    { id: "potato", en: "Potato", ta: "உருளைக்கிழங்கு", category: "vegetables", image: "images/potato.jpg", icon: "🥔", forecastDays: 7, active: false, markets: [], storageTypes: [] },
    { id: "brinjal", en: "Brinjal", ta: "கத்தரிக்காய்", category: "vegetables", image: "images/brinjal.jpg", icon: "🍆", forecastDays: 3, active: false, markets: [], storageTypes: [] },
    { id: "carrot", en: "Carrot", ta: "கேரட்", category: "vegetables", image: "images/carrot.jpg", icon: "🥕", forecastDays: 5, active: false, markets: [], storageTypes: [] },
    { id: "banana", en: "Banana", ta: "வாழைப்பழம்", category: "fruits", image: "images/banana.jpg", icon: "🍌", forecastDays: 4, active: false, markets: [], storageTypes: [] },
    { id: "mango", en: "Mango", ta: "மாம்பழம்", category: "fruits", image: "images/mango.jpg", icon: "🥭", forecastDays: 5, active: false, markets: [], storageTypes: [] },
    { id: "ragi", en: "Ragi", ta: "கேழ்வரகு", category: "millets", image: "images/ragi.jpg", icon: "🌾", forecastDays: 14, active: false, markets: [], storageTypes: [] },
    { id: "pearl_millet", en: "Pearl Millet (Kambu)", ta: "கம்பு", category: "millets", image: "images/pearl_millet.jpg", icon: "🌾", forecastDays: 14, active: false, markets: [], storageTypes: [] },
    { id: "foxtail_millet", en: "Foxtail Millet (Thinai)", ta: "தினை", category: "millets", image: "images/foxtail_millet.jpg", icon: "🌾", forecastDays: 14, active: false, markets: [], storageTypes: [] },
    { id: "paddy", en: "Paddy", ta: "நெல்", category: "grains", image: "images/paddy.jpg", icon: "🌾", forecastDays: 14, active: false, markets: [], storageTypes: [] },
    { id: "maize", en: "Maize", ta: "மக்காச்சோளம்", category: "grains", image: "images/maize.jpg", icon: "🌽", forecastDays: 14, active: false, markets: [], storageTypes: [] }
  ];

  /* Typical defaults per storage type (farmer can override anytime) */
  const STORAGE_DEFAULTS = {
    open: { costPerDay: 2, spoilagePct: 12 },
    ventilated: { costPerDay: 8, spoilagePct: 5 },
    cold: { costPerDay: 18, spoilagePct: 2 }
  };

  /* ===================================================================
     2. SINGLE DATA FUNCTION — replace getForecast() with a Python API
        call (e.g. fetch('/api/forecast')) when the backend is ready.
     =================================================================== */
  function isCropComplete(crop) {
    if (!crop || !Array.isArray(crop.storageTypes) || crop.storageTypes.length === 0) {
      return false;
    }
    if (!Number.isFinite(Number(crop.forecastDays)) || Number(crop.forecastDays) <= 0) {
      return false;
    }
    if (!Array.isArray(crop.markets) || crop.markets.length < 2) {
      return false;
    }
    return crop.markets.every(
      (m) =>
        Number.isFinite(Number(m.todayPrice)) &&
        Number(m.todayPrice) > 0 &&
        Array.isArray(m.history) &&
        m.history.length > 0 &&
        m.forecast7d &&
        Number.isFinite(Number(m.forecast7d.low)) &&
        Number.isFinite(Number(m.forecast7d.expected)) &&
        Number.isFinite(Number(m.forecast7d.high))
    );
  }

  function getActiveCrop() {
    return CROPS.find((c) => c.id === selectedCropId) || CROPS[0];
  }

  function getActiveForecastDays() {
    const crop = getActiveCrop();
    return crop && Number.isFinite(Number(crop.forecastDays)) && Number(crop.forecastDays) > 0
      ? Number(crop.forecastDays)
      : 7;
  }

  function getForecast(mode = "fresh") {
    const activeCrop = getActiveCrop();

    // If live Firestore market prices were loaded for a signed-in user (Onion), use them in "live" mode.
    if (mode === "live" && liveForecastData && selectedCropId === "onion" && !districtUnavailable) {
      return liveForecastData;
    }

    const baseHistoryLabels = ["D-21", "D-18", "D-15", "D-12", "D-9", "D-6", "D-3", "TODAY"];

    // If a Tamil Nadu district is selected, NEVER fall back to another district's markets/prices
    if (mode === "fresh" && activeDistrictId) {
      const dEntry =
        districtsDataset &&
        districtsDataset.districts &&
        districtsDataset.districts[activeDistrictId]
          ? districtsDataset.districts[activeDistrictId]
          : null;
      const dCrops =
        dEntry && dEntry.crops && typeof dEntry.crops === "object" ? dEntry.crops : {};
      const dMarkets = dEntry
        ? dCrops[selectedCropId] || (selectedCropId === "onion" ? dEntry.markets : null)
        : null;
      if (Array.isArray(dMarkets) && dMarkets.length >= 2) {
        return {
          isSample: true,
          isOld: false,
          isMissing: false,
          dataAgeDays: 0,
          lastUpdated: dEntry.updatedDate || "2026-12-28",
          historyLabels: districtsDataset.historyLabels || baseHistoryLabels,
          markets: dMarkets
        };
      }
      if (districtsDataset) {
        return {
          isSample: false,
          isOld: false,
          isMissing: true,
          isDistrictMissing: true,
          dataAgeDays: 0,
          lastUpdated: null,
          historyLabels: [],
          markets: []
        };
      }
    }

    // If selected crop has complete sample market data in crops.json (and mode === "fresh")
    if (mode === "fresh" && activeCrop && isCropComplete(activeCrop)) {
      return {
        isSample: true,
        isOld: false,
        isMissing: false,
        dataAgeDays: 0,
        lastUpdated: activeCrop.updatedDate || "2026-12-28",
        historyLabels: cropsHistoryLabels || baseHistoryLabels,
        markets: activeCrop.markets
      };
    }

    // If selected crop has incomplete/missing data, return missing forecast (no invented numbers)
    if (activeCrop && !isCropComplete(activeCrop)) {
      return {
        isSample: true,
        isOld: false,
        isMissing: true,
        dataAgeDays: 0,
        lastUpdated: activeCrop.updatedDate || null,
        historyLabels: cropsHistoryLabels || baseHistoryLabels,
        markets: []
      };
    }

    if (mode === "stale") {
      return {
        isSample: true,
        isOld: true,
        isMissing: false,
        dataAgeDays: 5,
        lastUpdated: "2026-12-23",
        historyLabels: baseHistoryLabels,
        markets: [
          {
            id: "market1",
            nameKey: "market1Name",
            shortKey: "market1Short",
            color: "#1f6b43",
            todayPrice: 2150,
            history: [1920, 1960, 1980, 2040, 2080, 2050, 2110, 2150],
            forecast7d: { low: 1980, expected: 2320, high: 2560 }
          },
          {
            id: "market2",
            nameKey: "market2Name",
            shortKey: "market2Short",
            color: "#b45309",
            todayPrice: 2340,
            history: [2100, 2130, 2190, 2220, 2260, 2290, 2310, 2340],
            forecast7d: { low: 2120, expected: 2640, high: 2920 }
          }
        ]
      };
    }

    if (mode === "missing") {
      return {
        isSample: true,
        isOld: false,
        isMissing: true,
        dataAgeDays: 0,
        lastUpdated: "2026-12-28",
        historyLabels: baseHistoryLabels,
        markets: [
          {
            id: "market1",
            nameKey: "market1Name",
            shortKey: "market1Short",
            color: "#1f6b43",
            todayPrice: 2220,
            history: [1940, 1990, 2030, 2070, 2100, 2140, 2180, 2220],
            forecast7d: null // missing forecast
          },
          {
            id: "market2",
            nameKey: "market2Name",
            shortKey: "market2Short",
            color: "#b45309",
            todayPrice: 2410,
            history: [2150, 2190, 2240, 2260, 2310, 2340, 2380, 2410],
            forecast7d: null // missing forecast
          }
        ]
      };
    }

    // Default: fresh sample data (replace with Python backend response)
    return {
      isSample: true,
      isOld: false,
      isMissing: false,
      dataAgeDays: 0,
      lastUpdated: "2026-12-28",
      historyLabels: baseHistoryLabels,
      markets: [
        {
          id: "market1",
          nameKey: "market1Name",
          shortKey: "market1Short",
          color: "#1f6b43",
          todayPrice: 2250,
          history: [1980, 2020, 2060, 2110, 2090, 2160, 2210, 2250],
          forecast7d: { low: 2050, expected: 2490, high: 2740 }
        },
        {
          id: "market2",
          nameKey: "market2Name",
          shortKey: "market2Short",
          color: "#b45309",
          todayPrice: 2430,
          history: [2160, 2200, 2250, 2280, 2310, 2350, 2390, 2430],
          forecast7d: { low: 2180, expected: 2810, high: 3090 }
        }
      ]
    };
  }

  /* -------------------------------------------------------------------
     3. STATE & DOM HELPERS
     ------------------------------------------------------------------- */
  let currentLang = "en";
  let currentDataMode = "fresh";
  let liveForecastData = null;
  let districtsDataset = null;
  let cropsHistoryLabels = null;
  let activeCategory = "vegetables";
  let activeDistrictId = "";
  let districtUnavailable = false;
  let lastResult = null;
  let hasUserChecked = false;
  let lastValidationErrors = null;
  let saveEnabled = false;
  let selectedCropId = "onion";
  const langListeners = [];
  const calcListeners = [];

  const $ = (id) => document.getElementById(id);

  const els = {
    btnEn: $("btn-lang-en"),
    btnTa: $("btn-lang-ta"),
    sampleUpdatedText: $("sample-updated-text"),
    dataModeSelect: $("data-mode-select"),
    loginPhotoStrip: $("login-photo-strip"),
    heroCheckCropBtn: $("hero-check-crop-btn"),
    quickPricePill: $("quick-price-pill"),
    quickPriceValue: $("quick-price-value"),
    quickPriceSub: $("quick-price-sub"),
    cropCategoryTabs: $("crop-category-tabs"),
    cropGrid: $("crop-grid"),
    cropNotice: $("crop-data-notice"),
    inputFormCard: $("input-form-card"),
    formSubtitleText: $("form-subtitle-text"),
    dataSourcePill: $("data-source-pill"),
    chartSourcePill: $("chart-source-pill"),
    warningBanner: $("confidence-warning"),
    warningTitle: $("warning-title"),
    warningText: $("warning-text"),
    form: $("calc-form"),
    districtSelect: $("harvest-district-select"),
    districtNotice: $("district-data-notice"),
    errorSummary: $("form-error-summary"),
    quantity: $("quantity"),
    storageType: $("storage-type"),
    storageCost: $("storage-cost"),
    spoilage: $("spoilage"),
    labelSpoilage: $("label-spoilage"),
    hintSpoilage: $("hint-spoilage"),
    transport1: $("transport-1"),
    transport2: $("transport-2"),
    labelTransport1: $("label-transport-1"),
    labelTransport2: $("label-transport-2"),
    manualPriceBox: $("manual-price-box"),
    manualToday1: $("manual-today-1"),
    manualToday2: $("manual-today-2"),
    manualFuture1: $("manual-future-1"),
    manualFuture2: $("manual-future-2"),
    labelManualToday1: $("label-manual-today-1"),
    labelManualToday2: $("label-manual-today-2"),
    labelManualFuture1: $("label-manual-future-1"),
    labelManualFuture2: $("label-manual-future-2"),
    col7Low: $("col-7-low"),
    col7Expected: $("col-7-expected"),
    col7High: $("col-7-high"),
    resultSection: $("result-section"),
    resultOption: $("result-option"),
    riskBadge: $("risk-badge"),
    riskLabelText: $("risk-label-text"),
    resultMoney: $("result-money"),
    resultMoneySub: $("result-money-sub"),
    resultReason: $("result-reason"),
    resultMeta: $("result-meta"),
    resultShareArea: $("result-share-area"),
    shareResultBtn: $("share-result-btn"),
    shareWhatsappLink: $("share-whatsapp-link"),
    shareCopyBtn: $("share-copy-btn"),
    shareStatusMsg: $("share-status-msg"),
    detailsSection: $("details-section"),
    comparisonTbody: $("comparison-tbody"),
    costBreakdownNote: $("cost-breakdown-note"),
    chartLegend: $("chart-legend"),
    chartSvg: $("price-chart"),
    chartDesc: $("chart-desc"),
    chartSubtitleText: $("chart-subtitle-text"),
    nearbySubtitleText: $("nearby-subtitle-text"),
    chartSummary: $("chart-summary")
  };

  function t(key, vars = {}) {
    const dict = TEXT[currentLang] || TEXT.en;
    let str = dict[key] !== undefined ? dict[key] : TEXT.en[key] || key;
    for (const [k, v] of Object.entries(vars)) {
      str = str.replaceAll(`{${k}}`, String(v));
    }
    return str;
  }

  function formatINR(amount) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(Math.round(amount));
  }

  function formatQty(value) {
    return Number(value).toLocaleString("en-IN", {
      maximumFractionDigits: 2
    });
  }

  function getMarketLabel(market, useShort = false) {
    if (!market) return "";
    if (useShort) {
      if (currentLang === "ta" && market.shortTa) return market.shortTa;
      if (currentLang === "en" && market.shortEn) return market.shortEn;
      return market.shortKey ? t(market.shortKey) : market.nameEn || "";
    }
    if (currentLang === "ta" && market.nameTa) return market.nameTa;
    if (currentLang === "en" && market.nameEn) return market.nameEn;
    return market.nameKey ? t(market.nameKey) : "";
  }

  function hasValidForecast(market) {
    const f = market && market.forecast7d;
    return (
      f != null &&
      Number.isFinite(f.low) &&
      Number.isFinite(f.expected) &&
      Number.isFinite(f.high)
    );
  }

  /* -------------------------------------------------------------------
     4. LANGUAGE SWITCHING (updates every visible string from TEXT)
     ------------------------------------------------------------------- */
  function applyLanguage() {
    document.documentElement.lang = currentLang;
    document.title = t("pageTitle");

    els.btnEn.classList.toggle("is-active", currentLang === "en");
    els.btnTa.classList.toggle("is-active", currentLang === "ta");
    els.btnEn.setAttribute("aria-pressed", String(currentLang === "en"));
    els.btnTa.setAttribute("aria-pressed", String(currentLang === "ta"));

    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      node.textContent = t(key);
    });

    document.querySelectorAll("[data-i18n-aria-label]").forEach((node) => {
      const key = node.getAttribute("data-i18n-aria-label");
      node.setAttribute("aria-label", t(key));
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
      const key = node.getAttribute("data-i18n-placeholder");
      node.setAttribute("placeholder", t(key));
    });

    const forecast = getForecast(currentDataMode);
    const m1Label = forecast && forecast.markets && forecast.markets[0]
      ? getMarketLabel(forecast.markets[0], true)
      : t("market1Short");
    const m2Label = forecast && forecast.markets && forecast.markets[1]
      ? getMarketLabel(forecast.markets[1], true)
      : t("market2Short");

    els.labelTransport1.textContent = t("labelTransportTemplate", {
      market: m1Label
    });
    els.labelTransport2.textContent = t("labelTransportTemplate", {
      market: m2Label
    });

    populateHarvestDistricts();
    renderDistrictUnavailableNotice();
    renderCropCategoryTabs();
    renderCropGrid();
    syncCropFormLabelsAndStorage();
    syncManualPriceVisibility();
    renderDataStatusAndWarning(forecast);

    if (lastValidationErrors && lastValidationErrors.length > 0) {
      renderValidationErrors(lastValidationErrors);
    }

    if (lastResult) {
      renderOutput(lastResult);
    }

    renderLoginPhotoStrip();
    renderQuickPriceCard();

    langListeners.forEach((fn) => {
      try {
        fn(currentLang);
      } catch (err) {
        console.error(err);
      }
    });
  }

  /* -------------------------------------------------------------------
     5. SAMPLE DATA BAR & LOW-CONFIDENCE WARNING
     ------------------------------------------------------------------- */
  function getDataFlags(forecast) {
    const missingAny =
      Boolean(forecast.isMissing) ||
      !Array.isArray(forecast.markets) ||
      forecast.markets.length < 2 ||
      forecast.markets.some((m) => !hasValidForecast(m));
    const isOld = Boolean(forecast.isOld) || Number(forecast.dataAgeDays) > 2;
    return { isOld, missingAny, lowConfidence: isOld || missingAny };
  }

  function renderDataStatusAndWarning(forecast) {
    const flags = getDataFlags(forecast);
    const isLive = forecast && forecast.isSample === false;

    const pillText = forecast && forecast.isManual
      ? t("yourPriceBadge")
      : isLive
        ? t("liveBadge")
        : t("sampleBadge");
    if (els.dataSourcePill) els.dataSourcePill.textContent = pillText;
    if (els.chartSourcePill) els.chartSourcePill.textContent = pillText;

    if (forecast && forecast.isManual) {
      els.sampleUpdatedText.textContent = t("yourPriceSubtitle");
    } else if (flags.missingAny) {
      els.sampleUpdatedText.textContent = isLive
        ? t("updatedLiveMissing")
        : t("updatedMissing");
    } else if (flags.isOld) {
      els.sampleUpdatedText.textContent = isLive
        ? t("updatedLiveOld", { date: forecast.lastUpdated })
        : t("updatedOld", { date: forecast.lastUpdated });
    } else {
      els.sampleUpdatedText.textContent = isLive
        ? t("updatedLive", { date: forecast.lastUpdated })
        : t("updatedToday", { date: forecast.lastUpdated });
    }

    if (flags.lowConfidence) {
      els.warningTitle.textContent = t("lowConfidenceTitle");
      if (flags.isOld && flags.missingAny) {
        els.warningText.textContent = t("lowConfidenceBoth", {
          date: forecast.lastUpdated
        });
      } else if (flags.missingAny) {
        els.warningText.textContent = t("lowConfidenceMissing");
      } else {
        els.warningText.textContent = t("lowConfidenceOld", {
          days: forecast.dataAgeDays || 3,
          date: forecast.lastUpdated
        });
      }
      els.warningBanner.hidden = false;
    } else {
      els.warningBanner.hidden = true;
    }
  }

  /* -------------------------------------------------------------------
     6. VALIDATION (clear errors for empty, non-numeric, or negative)
     ------------------------------------------------------------------- */
  function clearValidationUI() {
    els.errorSummary.hidden = true;
    els.errorSummary.textContent = "";
    const fields = [
      { input: els.quantity, err: $("err-quantity") },
      { input: els.storageCost, err: $("err-storage-cost") },
      { input: els.spoilage, err: $("err-spoilage") },
      { input: els.transport1, err: $("err-transport-1") },
      { input: els.transport2, err: $("err-transport-2") },
      { input: els.manualToday1, err: $("err-manual-today-1") },
      { input: els.manualToday2, err: $("err-manual-today-2") },
      { input: els.manualFuture1, err: $("err-manual-future-1") },
      { input: els.manualFuture2, err: $("err-manual-future-2") }
    ];
    fields.forEach(({ input, err }) => {
      if (!input || !err) return;
      input.classList.remove("is-invalid");
      input.removeAttribute("aria-invalid");
      err.hidden = true;
      err.textContent = "";
    });
  }

  function validateField(inputEl, { mustBePositive = false, max = Infinity } = {}) {
    const raw = inputEl.value.trim();
    if (raw === "") {
      return { valid: false, key: "errEmpty" };
    }
    const num = Number(raw);
    if (!Number.isFinite(num)) {
      return { valid: false, key: "errInvalidNumber" };
    }
    if (num < 0) {
      return { valid: false, key: "errNegative" };
    }
    if (mustBePositive && num === 0) {
      return { valid: false, key: "errQuantityZero" };
    }
    if (num > max) {
      return { valid: false, key: "errSpoilageMax" };
    }
    return { valid: true, value: num };
  }

  function validateForm() {
    const rules = [
      { input: els.quantity, errId: "err-quantity", opts: { mustBePositive: true } },
      { input: els.storageCost, errId: "err-storage-cost", opts: {} },
      { input: els.spoilage, errId: "err-spoilage", opts: { max: 100 } },
      { input: els.transport1, errId: "err-transport-1", opts: {} },
      { input: els.transport2, errId: "err-transport-2", opts: {} }
    ];

    const errors = [];
    const values = { storageType: els.storageType.value };

    for (const rule of rules) {
      const res = validateField(rule.input, rule.opts);
      if (!res.valid) {
        errors.push({ input: rule.input, errId: rule.errId, key: res.key });
      } else {
        values[rule.input.name] = res.value;
      }
    }

    if (needsManualPrices()) {
      const manualRules = [
        { input: els.manualToday1, errId: "err-manual-today-1", required: true },
        { input: els.manualToday2, errId: "err-manual-today-2", required: true },
        { input: els.manualFuture1, errId: "err-manual-future-1", required: false },
        { input: els.manualFuture2, errId: "err-manual-future-2", required: false }
      ];
      for (const mr of manualRules) {
        if (!mr.input) continue;
        const raw = mr.input.value.trim();
        if (raw === "") {
          if (mr.required) {
            errors.push({ input: mr.input, errId: mr.errId, key: "errPricePositive" });
          } else {
            values[mr.input.name] = null;
          }
        } else {
          const res = validateField(mr.input, { mustBePositive: mr.required });
          if (!res.valid) {
            errors.push({ input: mr.input, errId: mr.errId, key: mr.key });
          } else {
            values[mr.input.name] = res.value;
          }
        }
      }
    }

    return { errors, values };
  }

  function renderValidationErrors(errors) {
    clearValidationUI();
    els.errorSummary.textContent = t("errorSummary", { count: errors.length });
    els.errorSummary.hidden = false;

    errors.forEach(({ input, errId, key }) => {
      const errEl = $(errId);
      input.classList.add("is-invalid");
      input.setAttribute("aria-invalid", "true");
      errEl.textContent = t(key);
      errEl.hidden = false;
    });
  }

  /* -------------------------------------------------------------------
     7. DECISION ENGINE (money in hand, best option, risk & reason)
     ------------------------------------------------------------------- */
  function calculateDecision(inputs, forecast) {
    const { quantity, storageCost, spoilage, transport1, transport2 } = inputs;
    const transports = [transport1, transport2];
    const days = getActiveForecastDays();

    const sellableQty = quantity * (1 - spoilage / 100);
    const totalStorageCost = quantity * storageCost * days;
    const flags = getDataFlags(forecast);

    const rows = forecast.markets.map((market, idx) => {
      const transportPerQtl = transports[idx] ?? 0;
      const todayPrice = market.todayPrice;
      const todayNet = quantity * (todayPrice - transportPerQtl);

      let wait7 = null;
      if (hasValidForecast(market)) {
        const f = market.forecast7d;
        wait7 = {
          lowPrice: f.low,
          expectedPrice: f.expected,
          highPrice: f.high,
          lowNet: sellableQty * (f.low - transportPerQtl) - totalStorageCost,
          expectedNet: sellableQty * (f.expected - transportPerQtl) - totalStorageCost,
          highNet: sellableQty * (f.high - transportPerQtl) - totalStorageCost
        };
      }

      return {
        market,
        transportPerQtl,
        todayPrice,
        todayNet,
        wait7
      };
    });

    // Best "sell today" option
    const bestToday = rows.reduce((best, r) => (r.todayNet > best.todayNet ? r : best), rows[0]);

    // Best "wait 7 days" expected option (only from rows with valid forecast)
    const waitCandidates = rows.filter((r) => r.wait7 !== null);
    const bestWait =
      waitCandidates.length > 0
        ? waitCandidates.reduce(
            (best, r) => (r.wait7.expectedNet > best.wait7.expectedNet ? r : best),
            waitCandidates[0]
          )
        : null;

    // Choose best overall option.
    // Safety rule: if waiting risks getting LESS money than selling today
    // (low estimate < today's guaranteed amount), do NOT recommend waiting as the safe choice.
    let bestAction = "today";
    let winner = bestToday;
    const waitRisksLoss =
      Boolean(bestWait) && bestWait.wait7.lowNet < bestToday.todayNet;

    if (
      bestWait &&
      bestWait.wait7.expectedNet > bestToday.todayNet &&
      !waitRisksLoss
    ) {
      bestAction = "wait";
      winner = bestWait;
    }

    // Risk level: green / yellow / red
    let riskLevel = "green";
    let reasonType = "sellToday";

    if (bestAction === "today") {
      if (flags.missingAny) {
        riskLevel = "red";
        reasonType = "sellTodayMissing";
      } else if (waitRisksLoss && bestWait.wait7.expectedNet > bestToday.todayNet) {
        const downsideGap = bestToday.todayNet - bestWait.wait7.lowNet;
        const downsidePct =
          bestToday.todayNet > 0 ? (downsideGap / bestToday.todayNet) * 100 : 0;
        riskLevel = flags.isOld || spoilage >= 12 || downsidePct >= 10 ? "red" : "yellow";
        reasonType = "sellTodayRiskyWait";
      } else if (flags.isOld) {
        riskLevel = "yellow";
        reasonType = "sellToday";
      } else {
        riskLevel = "green";
        reasonType = "sellToday";
      }
    } else {
      const gain = winner.wait7.expectedNet - bestToday.todayNet;
      const downsideGap = bestToday.todayNet - winner.wait7.lowNet;
      const downsidePct = bestToday.todayNet > 0 ? (downsideGap / bestToday.todayNet) * 100 : 0;

      if (flags.isOld) {
        riskLevel = "red";
        reasonType = "waitOldData";
      } else if (spoilage >= 12 || downsidePct >= 10) {
        riskLevel = "red";
        reasonType = "waitHighRisk";
      } else if (winner.wait7.lowNet < bestToday.todayNet || spoilage >= 7 || gain / Math.max(Math.abs(bestToday.todayNet), 1) < 0.04) {
        riskLevel = "yellow";
        reasonType = "waitMediumRisk";
      } else {
        riskLevel = "green";
        reasonType = "waitLowRisk";
      }
    }

    const breakEvenRef =
      bestAction === "wait" ? winner : bestWait || bestToday;
    const breakEvenPrice =
      sellableQty > 0 && breakEvenRef
        ? (bestToday.todayNet + totalStorageCost) / sellableQty +
          breakEvenRef.transportPerQtl
        : null;

    return {
      inputs,
      forecast,
      days,
      crop: getActiveCrop(),
      flags,
      sellableQty,
      totalStorageCost,
      rows,
      bestToday,
      bestWait,
      bestAction,
      winner,
      breakEvenPrice,
      breakEvenMarket: breakEvenRef ? breakEvenRef.market : null,
      riskLevel,
      reasonType
    };
  }

  /* -------------------------------------------------------------------
     8. RENDER RESULT CARD, COMPARISON TABLE & PRICE HISTORY CHART
     ------------------------------------------------------------------- */
  function buildReasonText(res) {
    const winnerName = getMarketLabel(res.winner.market, false);
    const bestTodayAmount = formatINR(res.bestToday.todayNet);

    if (res.reasonType === "sellTodayMissing") {
      return t("reasonSellTodayMissing", {
        market: winnerName,
        bestAmount: bestTodayAmount
      });
    }

    if (res.reasonType === "sellTodayRiskyWait" && res.bestWait) {
      return t("reasonSellTodayRiskyWait", {
        market: winnerName,
        bestAmount: bestTodayAmount,
        days: res.days || 7,
        expectedAmount: formatINR(res.bestWait.wait7.expectedNet),
        lowAmount: formatINR(res.bestWait.wait7.lowNet)
      });
    }

    if (res.reasonType === "sellToday") {
      let diffText = "";
      if (res.bestWait) {
        const diff = res.bestToday.todayNet - res.bestWait.wait7.expectedNet;
        if (Math.round(diff) === 0) {
          diffText = t("diffSame");
        } else {
          diffText =
            diff > 0
              ? t("diffLess", { amount: formatINR(diff) })
              : t("diffMore", { amount: formatINR(Math.abs(diff)) });
        }
      }
      return t("reasonSellToday", {
        market: winnerName,
        bestAmount: bestTodayAmount,
        diffText
      });
    }

    const gain = formatINR(res.winner.wait7.expectedNet - res.bestToday.todayNet);
    const lowAmount = formatINR(res.winner.wait7.lowNet);

    if (res.reasonType === "waitOldData") {
      return t("reasonWaitOldData", { market: winnerName, gain });
    }

    if (res.reasonType === "waitLowRisk") {
      return t("reasonWaitLowRisk", { market: winnerName, gain, lowAmount });
    }

    if (res.reasonType === "waitMediumRisk") {
      return t("reasonWaitMediumRisk", {
        market: winnerName,
        gain,
        lowAmount,
        todayAmount: bestTodayAmount
      });
    }

    // waitHighRisk
    const highSpoilage = res.inputs.spoilage >= 12;
    const bigDrop = res.winner.wait7.lowNet < res.bestToday.todayNet;
    let riskCause = t("riskCauseDrop");
    if (highSpoilage && bigDrop) {
      riskCause = t("riskCauseBoth", { spoilage: formatQty(res.inputs.spoilage) });
    } else if (highSpoilage) {
      riskCause = t("riskCauseSpoilage", { spoilage: formatQty(res.inputs.spoilage) });
    }
    return t("reasonWaitHighRisk", { market: winnerName, gain, riskCause, lowAmount });
  }

  function renderResultCard(res) {
    const winnerName = getMarketLabel(res.winner.market, false);
    const days = res.days || 7;

    els.resultSection.className = `card result-card is-${res.riskLevel}`;

    if (res.bestAction === "today") {
      els.resultOption.textContent = t("optionSellToday", { market: winnerName });
      els.resultMoney.textContent = formatINR(res.winner.todayNet);
      els.resultMoneySub.textContent = t("subToday");
    } else {
      els.resultOption.textContent = t("optionWaitDays", { days, market: winnerName });
      els.resultMoney.textContent = formatINR(res.winner.wait7.expectedNet);
      els.resultMoneySub.textContent = t("subWaitRangeDays", {
        days,
        low: formatINR(res.winner.wait7.lowNet),
        high: formatINR(res.winner.wait7.highNet)
      });
    }

    els.riskBadge.className = `risk-badge risk-${res.riskLevel}`;
    const riskKey =
      res.riskLevel === "green"
        ? "riskGreen"
        : res.riskLevel === "yellow"
          ? "riskYellow"
          : "riskRed";
    els.riskLabelText.textContent = t(riskKey);

    els.resultReason.textContent = buildReasonText(res);

    els.resultMeta.replaceChildren();
    const metaCrop = res.crop || getActiveCrop();
    const metaCropName = metaCrop
      ? currentLang === "ta"
        ? metaCrop.ta
        : metaCrop.en
      : "";
    const metaItems = [
      t("metaSellableQty", {
        crop: metaCropName,
        spoilage: formatQty(res.inputs.spoilage),
        qty: formatQty(res.sellableQty)
      }),
      t("metaStorageTotal", { amount: formatINR(res.totalStorageCost) }),
      t("metaDataStatus", {
        status: res.flags.lowConfidence ? t("statusLowConf") : t("statusFresh")
      })
    ];
    if (
      res.breakEvenPrice !== null &&
      Number.isFinite(res.breakEvenPrice) &&
      res.breakEvenMarket
    ) {
      metaItems.push(
        t("metaBreakEven", {
          market: getMarketLabel(res.breakEvenMarket, false),
          days,
          price: formatINR(res.breakEvenPrice)
        })
      );
    }
    metaItems.forEach((text) => {
      const span = document.createElement("span");
      span.textContent = text;
      els.resultMeta.appendChild(span);
    });

    updateShareControls(res);
    els.resultSection.hidden = false;
  }

  function buildShareMessage(res) {
    if (!res) return "";
    const cropObj = res.crop || getActiveCrop();
    const cropName = cropObj ? (currentLang === "ta" ? cropObj.ta : cropObj.en) : "";

    const dObj = activeDistrictId
      ? getDistrictCatalog().find((d) => d.id === activeDistrictId)
      : null;
    const districtName = dObj
      ? currentLang === "ta"
        ? dObj.nameTa
        : dObj.nameEn
      : t("shareNotSelectedDistrict");

    const marketName = getMarketLabel(res.winner.market, false);
    const days = res.days || 7;
    const advice =
      res.bestAction === "today"
        ? t("optionSellToday", { market: marketName })
        : t("optionWaitDays", { days, market: marketName });

    const amountVal =
      res.bestAction === "today"
        ? res.winner.todayNet
        : res.winner.wait7.expectedNet;
    const riskKey =
      res.riskLevel === "green"
        ? "riskGreen"
        : res.riskLevel === "yellow"
          ? "riskYellow"
          : "riskRed";

    const dateStr = new Date().toLocaleDateString(
      currentLang === "ta" ? "ta-IN" : "en-IN",
      { day: "2-digit", month: "short", year: "numeric" }
    );

    // Explicitly excludes email, phone number, and any GPS coordinates
    return t("shareMsgTemplate", {
      date: dateStr,
      crop: cropName,
      district: districtName,
      market: marketName,
      advice,
      amount: formatINR(amountVal),
      risk: t(riskKey)
    });
  }

  function updateShareControls(res) {
    if (!els.resultShareArea) return;
    if (!hasUserChecked || !res) {
      els.resultShareArea.hidden = true;
      return;
    }

    const supportsWebShare = typeof navigator.share === "function";
    if (els.shareResultBtn) els.shareResultBtn.hidden = !supportsWebShare;
    if (els.shareWhatsappLink) {
      els.shareWhatsappLink.hidden = supportsWebShare;
      if (!supportsWebShare) {
        const msg = buildShareMessage(res);
        els.shareWhatsappLink.href = `https://wa.me/?text=${encodeURIComponent(msg)}`;
      }
    }
    if (els.shareCopyBtn) els.shareCopyBtn.hidden = supportsWebShare;
    if (els.shareStatusMsg) {
      els.shareStatusMsg.hidden = true;
      els.shareStatusMsg.textContent = "";
    }
    els.resultShareArea.hidden = false;
  }

  function makeTableCell(amountText, priceText, isBest) {
    const td = document.createElement("td");
    td.className = isBest ? "num-col cell-best" : "num-col";

    const mainSpan = document.createElement("span");
    mainSpan.textContent = amountText;
    td.appendChild(mainSpan);

    if (priceText) {
      const sub = document.createElement("span");
      sub.className = "cell-price";
      sub.textContent = priceText;
      td.appendChild(sub);
    }

    if (isBest) {
      const tag = document.createElement("span");
      tag.className = "best-tag";
      tag.textContent = t("bestTag");
      td.appendChild(document.createElement("br"));
      td.appendChild(tag);
    }
    return td;
  }

  function renderComparisonTable(res) {
    const days = res.days || 7;
    if (els.col7Low) els.col7Low.textContent = t("colDaysLow", { days });
    if (els.col7Expected) els.col7Expected.textContent = t("colDaysExpected", { days });
    if (els.col7High) els.col7High.textContent = t("colDaysHigh", { days });

    els.comparisonTbody.replaceChildren();

    res.rows.forEach((row) => {
      const tr = document.createElement("tr");

      const th = document.createElement("th");
      th.scope = "row";
      th.className = "sticky-col";
      const badge = document.createElement("span");
      badge.className = "market-badge";
      const dot = document.createElement("span");
      dot.className = "market-swatch";
      dot.style.backgroundColor = row.market.color;
      dot.setAttribute("aria-hidden", "true");
      const nameSpan = document.createElement("span");
      nameSpan.textContent = getMarketLabel(row.market, false);
      badge.append(dot, nameSpan);
      th.appendChild(badge);
      tr.appendChild(th);

      const isBestToday =
        res.bestAction === "today" && res.winner.market.id === row.market.id;
      const isBestWait =
        res.bestAction === "wait" && res.winner.market.id === row.market.id;

      tr.appendChild(
        makeTableCell(
          formatINR(row.todayNet),
          t("pricePerQtl", { price: formatINR(row.todayPrice) }),
          isBestToday
        )
      );

      if (row.wait7) {
        tr.appendChild(
          makeTableCell(
            formatINR(row.wait7.lowNet),
            t("pricePerQtl", { price: formatINR(row.wait7.lowPrice) }),
            false
          )
        );
        tr.appendChild(
          makeTableCell(
            formatINR(row.wait7.expectedNet),
            t("pricePerQtl", { price: formatINR(row.wait7.expectedPrice) }),
            isBestWait
          )
        );
        tr.appendChild(
          makeTableCell(
            formatINR(row.wait7.highNet),
            t("pricePerQtl", { price: formatINR(row.wait7.highPrice) }),
            false
          )
        );
      } else {
        for (let i = 0; i < 3; i += 1) {
          tr.appendChild(makeTableCell(t("missingShort"), "", false));
        }
      }

      els.comparisonTbody.appendChild(tr);
    });

    const crop = res.crop || getActiveCrop();
    const cropName = crop ? (currentLang === "ta" ? crop.ta : crop.en) : "Onion";
    els.costBreakdownNote.textContent = t("costNoteCropDays", {
      crop: cropName,
      qty: formatQty(res.inputs.quantity),
      storageCost: formatINR(res.inputs.storageCost),
      days: res.days || 7,
      storageTotal: formatINR(res.totalStorageCost),
      spoilage: formatQty(res.inputs.spoilage),
      sellable: formatQty(res.sellableQty)
    });
  }

  function svgEl(tag, attrs = {}) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    return el;
  }

  function renderPriceChart(res) {
    const { forecast } = res;
    const svg = els.chartSvg;
    svg.replaceChildren();

    const chartCrop = res.crop || getActiveCrop();
    const chartCropName = chartCrop
      ? currentLang === "ta"
        ? chartCrop.ta
        : chartCrop.en
      : "";
    els.chartDesc.textContent = t("chartDesc", { crop: chartCropName });

    // Legend
    els.chartLegend.replaceChildren();
    forecast.markets.forEach((m) => {
      const item = document.createElement("span");
      item.className = "legend-item";
      const line = document.createElement("span");
      line.className = "legend-line";
      line.style.backgroundColor = m.color;
      item.append(line, document.createTextNode(getMarketLabel(m, true)));
      els.chartLegend.appendChild(item);
    });

    const dashItem = document.createElement("span");
    dashItem.className = "legend-item";
    const dashLine = document.createElement("span");
    dashLine.className = "legend-line dashed";
    dashItem.append(dashLine, document.createTextNode(t("chartForecastLabel")));
    els.chartLegend.appendChild(dashItem);

    const bandItem = document.createElement("span");
    bandItem.className = "legend-item";
    const bandSwatch = document.createElement("span");
    bandSwatch.className = "legend-band";
    bandItem.append(bandSwatch, document.createTextNode(t("chartRangeLabel")));
    els.chartLegend.appendChild(bandItem);

    // Chart geometry
    const W = 680;
    const H = 310;
    const padL = 68;
    const padR = 26;
    const padT = 26;
    const padB = 46;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

    // Collect price bounds
    const allPrices = [];
    forecast.markets.forEach((m) => {
      m.history.forEach((p) => {
        if (Number.isFinite(p)) allPrices.push(p);
      });
      if (hasValidForecast(m)) {
        allPrices.push(m.forecast7d.low, m.forecast7d.expected, m.forecast7d.high);
      }
    });

    const minRaw = Math.min(...allPrices);
    const maxRaw = Math.max(...allPrices);
    const minY = Math.floor((minRaw - 120) / 100) * 100;
    const maxY = Math.ceil((maxRaw + 120) / 100) * 100;
    const rangeY = Math.max(maxY - minY, 100);

    const histCount = forecast.markets[0].history.length; // 8 points (ends at Today)
    const totalPoints = histCount + 1; // + 1 point for +7d forecast

    const xOf = (idx) => padL + (idx / (totalPoints - 1)) * plotW;
    const yOf = (val) => padT + plotH - ((val - minY) / rangeY) * plotH;

    // Forecast zone shading
    const todayX = xOf(histCount - 1);
    const endX = xOf(histCount);
    svg.appendChild(
      svgEl("rect", {
        x: todayX,
        y: padT,
        width: endX - todayX,
        height: plotH,
        fill: "#edf4ee",
        opacity: "0.75"
      })
    );

    // Horizontal grid lines + Y labels
    const ticks = 4;
    for (let i = 0; i <= ticks; i += 1) {
      const val = minY + (rangeY / ticks) * i;
      const y = yOf(val);
      svg.appendChild(
        svgEl("line", {
          x1: padL,
          y1: y,
          x2: W - padR,
          y2: y,
          stroke: "#d8dfd6",
          "stroke-width": i === 0 ? "1.5" : "1"
        })
      );
      const label = svgEl("text", {
        x: padL - 10,
        y: y + 4,
        "text-anchor": "end",
        fill: "#45544a",
        "font-size": "12",
        "font-weight": "600"
      });
      label.textContent = `₹${Math.round(val).toLocaleString("en-IN")}`;
      svg.appendChild(label);
    }

    // Vertical "Today" divider
    svg.appendChild(
      svgEl("line", {
        x1: todayX,
        y1: padT,
        x2: todayX,
        y2: padT + plotH,
        stroke: "#7c8d81",
        "stroke-width": "1.5",
        "stroke-dasharray": "4 4"
      })
    );

    // X-axis labels
    const labels = [...(forecast.historyLabels || [])];
    const xLabelIndices = [0, 3, histCount - 1, histCount];
    xLabelIndices.forEach((idx) => {
      const txt =
        idx === histCount
          ? t("chartPlus7Label")
          : idx === histCount - 1
            ? t("chartTodayLabel")
            : idx === 0
              ? t("chartD21Label")
              : idx === 3
                ? t("chartD12Label")
                : labels[idx] || "";
      const textEl = svgEl("text", {
        x: xOf(idx),
        y: padT + plotH + 24,
        "text-anchor": idx === histCount ? "end" : "middle",
        fill: idx >= histCount - 1 ? "#163a24" : "#45544a",
        "font-size": "12",
        "font-weight": idx >= histCount - 1 ? "800" : "600"
      });
      textEl.textContent = txt;
      svg.appendChild(textEl);
    });

    // Plot each market
    forecast.markets.forEach((m) => {
      const points = m.history.map((val, i) => `${xOf(i)},${yOf(val)}`).join(" ");
      svg.appendChild(
        svgEl("polyline", {
          points,
          fill: "none",
          stroke: m.color,
          "stroke-width": "3.2",
          "stroke-linecap": "round",
          "stroke-linejoin": "round"
        })
      );

      // History dots
      m.history.forEach((val, i) => {
        svg.appendChild(
          svgEl("circle", {
            cx: xOf(i),
            cy: yOf(val),
            r: i === histCount - 1 ? "5" : "3.2",
            fill: "#ffffff",
            stroke: m.color,
            "stroke-width": "2.4"
          })
        );
      });

      // Forecast segment + low-high vertical bar
      if (hasValidForecast(m)) {
        const lastHistVal = m.history[histCount - 1];
        const f = m.forecast7d;

        // Low-to-high range bar at +7d
        svg.appendChild(
          svgEl("line", {
            x1: endX,
            y1: yOf(f.low),
            x2: endX,
            y2: yOf(f.high),
            stroke: m.color,
            "stroke-width": "10",
            "stroke-linecap": "round",
            opacity: "0.22"
          })
        );

        // Dashed expected forecast line
        svg.appendChild(
          svgEl("line", {
            x1: todayX,
            y1: yOf(lastHistVal),
            x2: endX,
            y2: yOf(f.expected),
            stroke: m.color,
            "stroke-width": "3",
            "stroke-dasharray": "7 5",
            "stroke-linecap": "round"
          })
        );

        // Expected point
        svg.appendChild(
          svgEl("circle", {
            cx: endX,
            cy: yOf(f.expected),
            r: "5.5",
            fill: m.color,
            stroke: "#ffffff",
            "stroke-width": "2"
          })
        );
      }
    });

    // Summary cards beneath chart
    els.chartSummary.replaceChildren();
    forecast.markets.forEach((m) => {
      const box = document.createElement("div");
      box.className = "chart-stat";

      const nameWrap = document.createElement("span");
      nameWrap.className = "chart-stat-name";
      const dot = document.createElement("span");
      dot.className = "market-swatch";
      dot.style.backgroundColor = m.color;
      dot.setAttribute("aria-hidden", "true");
      nameWrap.append(dot, document.createTextNode(getMarketLabel(m, true)));

      const valWrap = document.createElement("span");
      valWrap.className = "chart-stat-val";
      valWrap.textContent = t("chartNow", { price: formatINR(m.todayPrice) });

      const sub = document.createElement("span");
      sub.className = "chart-stat-sub";
      sub.textContent = hasValidForecast(m)
        ? t("chartExpectedDays", { days: res.days || 7, price: formatINR(m.forecast7d.expected) })
        : t("chartMissingForecast");
      valWrap.appendChild(sub);

      box.append(nameWrap, valWrap);
      els.chartSummary.appendChild(box);
    });
  }

  function renderOutput(res) {
    renderDataStatusAndWarning(res.forecast);
    renderResultCard(res);
    renderComparisonTable(res);
    const chartCard = els.chartSvg ? els.chartSvg.closest(".chart-card") : null;
    if (res.forecast && res.forecast.isDistrictMissing) {
      if (chartCard) chartCard.hidden = true;
    } else {
      if (chartCard) chartCard.hidden = false;
      renderPriceChart(res);
    }
    els.detailsSection.hidden = false;
  }

  /* -------------------------------------------------------------------
     9. EVENT LISTENERS
     ------------------------------------------------------------------- */
  function clearOldResult() {
    lastResult = null;
    hasUserChecked = false;
    if (els.resultShareArea) els.resultShareArea.hidden = true;
    if (els.shareStatusMsg) {
      els.shareStatusMsg.hidden = true;
      els.shareStatusMsg.textContent = "";
    }
    if (els.resultSection) els.resultSection.hidden = true;
    if (els.detailsSection) els.detailsSection.hidden = true;
  }

  function needsManualPrices() {
    const crop = getActiveCrop();
    if (districtUnavailable) return true;
    if (crop && !isCropComplete(crop)) return true;
    if (currentDataMode === "missing") return true;
    return false;
  }

  function buildManualForecast(values, baseForecast) {
    const useGeneric = Boolean(
      districtUnavailable || (baseForecast && baseForecast.isDistrictMissing)
    );
    const m1 =
      (!useGeneric && baseForecast.markets && baseForecast.markets[0]) || {
        id: "market1",
        nameKey: "market1Short",
        shortKey: "market1Short",
        color: "#1f6b43"
      };
    const m2 =
      (!useGeneric && baseForecast.markets && baseForecast.markets[1]) || {
        id: "market2",
        nameKey: "market2Short",
        shortKey: "market2Short",
        color: "#b45309"
      };

    const makeMarket = (base, todayVal, futureVal) => {
      const hasFuture = Number.isFinite(futureVal) && futureVal > 0;
      return {
        ...base,
        todayPrice: todayVal,
        history: [todayVal],
        forecast7d: hasFuture
          ? { low: futureVal, expected: futureVal, high: futureVal }
          : null
      };
    };

    return {
      isSample: false,
      isManual: true,
      isDistrictMissing: useGeneric,
      isOld: false,
      isMissing: !Number.isFinite(values.manualFuture1) && !Number.isFinite(values.manualFuture2),
      dataAgeDays: 0,
      lastUpdated: "manual",
      historyLabels: ["TODAY"],
      markets: [
        makeMarket(m1, values.manualToday1, values.manualFuture1),
        makeMarket(m2, values.manualToday2, values.manualFuture2)
      ]
    };
  }

  function syncManualPriceVisibility() {
    if (!els.manualPriceBox) return;
    const show = needsManualPrices();
    els.manualPriceBox.hidden = !show;
    if (!show) return;

    const forecast = getForecast(currentDataMode);
    const m1Label = forecast && forecast.markets && forecast.markets[0]
      ? getMarketLabel(forecast.markets[0], true)
      : t("market1Short");
    const m2Label = forecast && forecast.markets && forecast.markets[1]
      ? getMarketLabel(forecast.markets[1], true)
      : t("market2Short");
    const days = getActiveForecastDays();

    if (els.labelManualToday1) {
      els.labelManualToday1.textContent = t("manualTodayTemplate", { market: m1Label });
    }
    if (els.labelManualToday2) {
      els.labelManualToday2.textContent = t("manualTodayTemplate", { market: m2Label });
    }
    if (els.labelManualFuture1) {
      els.labelManualFuture1.textContent = t("manualFutureTemplate", { market: m1Label, days });
    }
    if (els.labelManualFuture2) {
      els.labelManualFuture2.textContent = t("manualFutureTemplate", { market: m2Label, days });
    }
  }

  const isLocalSeparateServer =
    (location.hostname === "localhost" || location.hostname === "127.0.0.1") &&
    location.port !== "" &&
    location.port !== "5000";
  const FORECAST_API_BASE =
    window.AGRISHIELD_API_BASE ||
    (isLocalSeparateServer ? "http://127.0.0.1:5000" : "");

  async function fetchBackendForecast(mode, cropId, districtId) {
    if (location.protocol === "file:") return null;
    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 5000) : null;
    try {
      const resp = await fetch(`${FORECAST_API_BASE}/api/forecast`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: mode || "fresh",
          cropId: cropId || "onion",
          districtId: districtId || ""
        }),
        signal: controller ? controller.signal : undefined
      });
      if (!resp.ok) return null;
      const data = await resp.json();
      if (!data || !Array.isArray(data.markets)) return null;
      return data;
    } catch (_err) {
      return null;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function runCheck({ scrollToResult = false, notifySave = false } = {}) {
    const { errors, values } = validateForm();
    if (errors.length > 0) {
      lastValidationErrors = errors;
      renderValidationErrors(errors);
      errors[0].input.focus();
      return;
    }

    lastValidationErrors = null;
    clearValidationUI();

    let forecast = getForecast(currentDataMode);
    if (needsManualPrices()) {
      forecast = buildManualForecast(values, forecast);
    } else if (
      (scrollToResult || notifySave) &&
      currentDataMode !== "live"
    ) {
      const remote = await fetchBackendForecast(
        currentDataMode,
        selectedCropId,
        activeDistrictId
      );
      if (remote) {
        forecast = remote;
      }
    }

    lastResult = calculateDecision(values, forecast);
    if (scrollToResult || notifySave) {
      hasUserChecked = true;
    }
    renderOutput(lastResult);

    document.dispatchEvent(
      new CustomEvent("agrishield:forecast-updated", {
        detail: { isUserAction: Boolean(scrollToResult || notifySave) }
      })
    );

    if (scrollToResult) {
      els.resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
      els.resultSection.focus({ preventScroll: true });
    }

    if (notifySave && saveEnabled) {
      const winnerName = getMarketLabel(lastResult.winner.market, false);
      const moneyInHand =
        lastResult.bestAction === "today"
          ? lastResult.winner.todayNet
          : lastResult.winner.wait7.expectedNet;
      const summaryPayload = {
        inputs: { ...values },
        result: {
          bestAction: lastResult.bestAction,
          bestMarketId: lastResult.winner.market.id,
          bestMarketName: winnerName,
          moneyInHand: Math.round(moneyInHand),
          riskLevel: lastResult.riskLevel,
          reason: buildReasonText(lastResult),
          sellableQty: Number(lastResult.sellableQty.toFixed(2)),
          totalStorageCost: Math.round(lastResult.totalStorageCost),
          dataSource: lastResult.forecast.isSample === false ? "live" : "sample"
        }
      };
      calcListeners.forEach((fn) => fn(summaryPayload));
    }
  }

  els.btnEn.addEventListener("click", () => {
    currentLang = "en";
    applyLanguage();
  });

  els.btnTa.addEventListener("click", () => {
    currentLang = "ta";
    applyLanguage();
  });

  els.storageType.addEventListener("change", () => {
    const crop = getActiveCrop();
    const stList = crop && Array.isArray(crop.storageTypes) ? crop.storageTypes : [];
    const found = stList.find((s) => s.id === els.storageType.value);
    const preset = found || STORAGE_DEFAULTS[els.storageType.value];
    if (preset) {
      els.storageCost.value = String(preset.costPerDay);
      els.spoilage.value = String(preset.spoilagePct);
    }
    clearOldResult();
  });

  els.dataModeSelect.addEventListener("change", () => {
    currentDataMode = els.dataModeSelect.value;
    const forecast = getForecast(currentDataMode);
    syncManualPriceVisibility();
    syncTransportLabelsFromForecast(forecast);
    renderDataStatusAndWarning(forecast);
    renderQuickPriceCard();
    clearOldResult();
  });

  els.form.addEventListener("submit", (e) => {
    e.preventDefault();
    runCheck({ scrollToResult: true, notifySave: true });
  });

  // Clear old result & individual field error whenever user edits any input
  [
    els.quantity,
    els.storageCost,
    els.spoilage,
    els.transport1,
    els.transport2,
    els.manualToday1,
    els.manualToday2,
    els.manualFuture1,
    els.manualFuture2
  ].forEach((input) => {
    if (!input) return;
    input.addEventListener("input", () => {
      clearOldResult();
      if (input.classList.contains("is-invalid")) {
        const desc = input.getAttribute("aria-describedby") || "";
        const errId =
          desc.split(" ").find((id) => id.startsWith("err-")) ||
          `err-${input.id}`;
        const errEl = errId ? $(errId) : null;
        const ruleOpts =
          input === els.quantity || input === els.manualToday1 || input === els.manualToday2
            ? { mustBePositive: true }
            : input === els.spoilage
              ? { max: 100 }
              : {};
        if (validateField(input, ruleOpts).valid) {
          input.classList.remove("is-invalid");
          input.removeAttribute("aria-invalid");
          if (errEl) {
            errEl.hidden = true;
            errEl.textContent = "";
          }
          if (lastValidationErrors) {
            lastValidationErrors = lastValidationErrors.filter((item) => item.input !== input);
            if (lastValidationErrors.length === 0) {
              els.errorSummary.hidden = true;
              els.errorSummary.textContent = "";
              lastValidationErrors = null;
            } else {
              els.errorSummary.textContent = t("errorSummary", {
                count: lastValidationErrors.length
              });
            }
          }
        }
      }
    });
  });

  function syncLiveModeOption(hasLive) {
    let liveOpt = els.dataModeSelect.querySelector('option[value="live"]');
    if (hasLive) {
      if (!liveOpt) {
        liveOpt = document.createElement("option");
        liveOpt.value = "live";
        liveOpt.setAttribute("data-i18n", "modeLive");
        liveOpt.textContent = t("modeLive");
        els.dataModeSelect.prepend(liveOpt);
      } else {
        liveOpt.textContent = t("modeLive");
      }
      currentDataMode = "live";
      els.dataModeSelect.value = "live";
    } else {
      if (liveOpt) liveOpt.remove();
      if (currentDataMode === "live") {
        currentDataMode = "fresh";
        els.dataModeSelect.value = "fresh";
      }
    }
  }

  function getActiveCropName() {
    const crop = getActiveCrop();
    return crop ? (currentLang === "ta" ? crop.ta : crop.en) : "";
  }

  /* Public bridge used by auth.js, assistant.js & discovery.js */
  window.AgriShield = {
    TEXT,
    CROPS,
    STORAGE_DEFAULTS,
    t,
    formatINR,
    formatQty,
    getForecast,
    getActiveCropName,
    getLang: () => currentLang,
    setLang: (lang) => {
      currentLang = lang === "ta" ? "ta" : "en";
      applyLanguage();
    },
    selectCrop: (cropId, { scrollToForm = true } = {}) => {
      const target = CROPS.find((c) => c.id === cropId);
      if (!target) return false;
      activeCategory = target.category || activeCategory;
      applyCropSelection(target.id, { scrollToForm });
      return true;
    },
    onLangChange: (fn) => langListeners.push(fn),
    onCalculated: (fn) => calcListeners.push(fn),
    setSaveEnabled: (flag) => {
      saveEnabled = Boolean(flag);
    },
    setLiveForecast: (data) => {
      liveForecastData = data;
      syncLiveModeOption(Boolean(data));
      const forecast = getForecast(currentDataMode);
      renderDataStatusAndWarning(forecast);
      renderQuickPriceCard();
      if (lastResult) {
        runCheck({ scrollToResult: false, notifySave: false });
      }
    },
    refreshForecast: () => runCheck({ scrollToResult: false, notifySave: false }),
    getAssistantContext: () => {
      const forecast = getForecast(currentDataMode);
      const flags = getDataFlags(forecast);
      const crop = getActiveCrop();
      const activeCrop = crop
        ? {
            id: crop.id,
            name: currentLang === "ta" ? crop.ta : crop.en,
            category: crop.category,
            forecastDays: getActiveForecastDays(),
            isComplete: isCropComplete(crop),
            usingYourPrice: needsManualPrices()
          }
        : null;

      const currentInputs = {
        quantity: els.quantity.value !== "" ? Number(els.quantity.value) : null,
        storageType: els.storageType.value,
        storageCost: els.storageCost.value !== "" ? Number(els.storageCost.value) : null,
        spoilage: els.spoilage.value !== "" ? Number(els.spoilage.value) : null,
        transport1: els.transport1.value !== "" ? Number(els.transport1.value) : null,
        transport2: els.transport2.value !== "" ? Number(els.transport2.value) : null
      };

      const forecastSummary = {
        dataSource: forecast.isManual ? "manual" : forecast.isSample === false ? "live" : "sample",
        isOld: flags.isOld,
        isMissing: flags.missingAny,
        dataAgeDays: forecast.dataAgeDays || 0,
        lastUpdated: forecast.lastUpdated || null,
        markets: (forecast.markets || []).map((m) => ({
          id: m.id,
          name: getMarketLabel(m, false),
          todayPricePerQuintal: m.todayPrice,
          forecast7dPerQuintal: hasValidForecast(m)
            ? {
                low: m.forecast7d.low,
                expected: m.forecast7d.expected,
                high: m.forecast7d.high
              }
            : null
        }))
      };

      let latestResult = null;
      if (lastResult) {
        const moneyInHand =
          lastResult.bestAction === "today"
            ? lastResult.winner.todayNet
            : lastResult.winner.wait7.expectedNet;
        latestResult = {
          bestAction: lastResult.bestAction,
          bestMarketName: getMarketLabel(lastResult.winner.market, false),
          moneyInHandINR: Math.round(moneyInHand),
          riskLevel: lastResult.riskLevel,
          sellableQtyQuintals: Number(lastResult.sellableQty.toFixed(2)),
          totalStorageCostINR: Math.round(lastResult.totalStorageCost),
          comparisonRows: lastResult.rows.map((r) => ({
            marketName: getMarketLabel(r.market, false),
            todayNetINR: Math.round(r.todayNet),
            todayPricePerQtl: r.todayPrice,
            wait7dLowNetINR: r.wait7 ? Math.round(r.wait7.lowNet) : null,
            wait7dExpectedNetINR: r.wait7 ? Math.round(r.wait7.expectedNet) : null,
            wait7dHighNetINR: r.wait7 ? Math.round(r.wait7.highNet) : null
          }))
        };
      }

      return { activeCrop, currentInputs, forecast: forecastSummary, latestResult };
    },
    applyFormValues: (values) => {
      if (!values || typeof values !== "object") return false;

      if (values.storageType && STORAGE_DEFAULTS[values.storageType]) {
        els.storageType.value = values.storageType;
        const preset = STORAGE_DEFAULTS[values.storageType];
        if (values.storageCost === undefined) {
          els.storageCost.value = String(preset.costPerDay);
        }
        if (values.spoilage === undefined) {
          els.spoilage.value = String(preset.spoilagePct);
        }
      }

      if (values.quantity !== undefined && Number.isFinite(Number(values.quantity))) {
        els.quantity.value = String(values.quantity);
      }
      if (values.storageCost !== undefined && Number.isFinite(Number(values.storageCost))) {
        els.storageCost.value = String(values.storageCost);
      }
      if (values.spoilage !== undefined && Number.isFinite(Number(values.spoilage))) {
        els.spoilage.value = String(values.spoilage);
      }
      if (values.transport1 !== undefined && Number.isFinite(Number(values.transport1))) {
        els.transport1.value = String(values.transport1);
      }
      if (values.transport2 !== undefined && Number.isFinite(Number(values.transport2))) {
        els.transport2.value = String(values.transport2);
      }

      const farmerWorkspace = $("farmer-workspace");
      const canShowResult = farmerWorkspace && !farmerWorkspace.hidden;
      runCheck({ scrollToResult: Boolean(canShowResult), notifySave: Boolean(canShowResult) });
      return true;
    }
  };

  /* Fallback guest launcher if auth.js module cannot load (e.g. file://) */
  if (location.protocol === "file:") {
    const fileNotice = $("file-protocol-notice");
    if (fileNotice) fileNotice.hidden = false;
    const guestBtn = $("try-guest-btn");
    if (guestBtn) {
      guestBtn.addEventListener("click", () => {
        if (window.__agriAuthReady) return;
        $("auth-view").hidden = true;
        $("app-view").hidden = false;
        $("farmer-workspace").hidden = false;
        $("guest-mode-banner").hidden = false;
        $("guest-login-btn").hidden = false;
        $("session-role-badge").className = "role-badge role-guest";
        $("session-role-badge").textContent = t("roleGuest");
        $("session-user-name").textContent = t("guestBannerTitle");
        $("session-user-email").textContent = "";
        runCheck({ scrollToResult: false, notifySave: false });
      });
    }
    const guestLoginBtn = $("guest-login-btn");
    if (guestLoginBtn) {
      guestLoginBtn.addEventListener("click", () => {
        if (window.__agriAuthReady) return;
        $("app-view").hidden = true;
        $("auth-view").hidden = false;
      });
    }
  }

  function wireBannerImageFallbacks() {
    document.querySelectorAll("img[data-fallback]").forEach((img) => {
      const hideBroken = () => img.classList.add("is-missing");
      img.addEventListener("error", hideBroken, { once: true });
      if (img.complete && img.naturalWidth === 0) {
        hideBroken();
      }
    });
  }

  function initFallingProduce() {
    const layer = $("falling-produce-layer");
    const authView = $("auth-view");
    if (!layer || !authView) return;

    const items = [
      { src: "images/falling/tomato.png", alt: "Tomato" },
      { src: "images/falling/onion.png", alt: "Onion" },
      { src: "images/falling/carrot.png", alt: "Carrot" },
      { src: "images/falling/mango.png", alt: "Mango" },
      { src: "images/falling/banana.png", alt: "Banana" },
      { src: "images/falling/brinjal.png", alt: "Brinjal" },
      { src: "images/falling/potato.png", alt: "Potato" }
    ];

    const total = 15;
    layer.replaceChildren();

    const syncFallDistance = () => {
      const h = authView.offsetHeight;
      if (h > 0) {
        layer.style.setProperty("--fall-distance", `${h + 110}px`);
      }
    };

    if (typeof ResizeObserver === "function") {
      const ro = new ResizeObserver(syncFallDistance);
      ro.observe(authView);
    }
    if (typeof MutationObserver === "function") {
      const mo = new MutationObserver(syncFallDistance);
      mo.observe(authView, { attributes: true, attributeFilter: ["hidden"] });
    }
    window.addEventListener("resize", syncFallDistance, { passive: true });
    syncFallDistance();

    for (let i = 0; i < total; i += 1) {
      const item = items[i % items.length];
      const img = document.createElement("img");
      img.src = item.src;
      img.alt = "";
      img.className = "falling-item";
      img.decoding = "async";

      // Randomize position, size (40px-70px), speed (8s-15s), delay & sway/rotation
      const leftPct = 3 + ((i * 6.3 + Math.random() * 5) % 90);
      const sizePx = Math.round(40 + Math.random() * 30);
      const durationSec = (8 + Math.random() * 7).toFixed(2);
      const delaySec = (-Math.random() * Number(durationSec)).toFixed(2);
      const swayX = Math.round((Math.random() > 0.5 ? 1 : -1) * (12 + Math.random() * 20));
      const rotStart = Math.round(-22 + Math.random() * 44);
      const rotMid = rotStart + Math.round((Math.random() > 0.5 ? 1 : -1) * (10 + Math.random() * 16));
      const rotEnd = rotStart + Math.round((Math.random() > 0.5 ? 1 : -1) * (18 + Math.random() * 26));

      img.style.left = `${leftPct.toFixed(1)}%`;
      img.style.setProperty("--item-size", `${sizePx}px`);
      img.style.setProperty("--fall-duration", `${durationSec}s`);
      img.style.setProperty("--fall-delay", `${delaySec}s`);
      img.style.setProperty("--sway-x", `${swayX}px`);
      img.style.setProperty("--rot-start", `${rotStart}deg`);
      img.style.setProperty("--rot-mid", `${rotMid}deg`);
      img.style.setProperty("--rot-end", `${rotEnd}deg`);

      const hideMissing = () => {
        img.hidden = true;
        img.style.display = "none";
      };
      img.addEventListener("error", hideMissing, { once: true });
      if (img.complete && img.naturalWidth === 0) {
        hideMissing();
      }

      layer.appendChild(img);
    }
  }

  function renderQuickPriceCard() {
    if (!els.quickPriceValue || !els.quickPriceSub) return;
    if (districtUnavailable) {
      els.quickPriceValue.textContent = t("notAvailable");
      els.quickPriceSub.textContent = t("quickPriceNoDistrict");
      if (els.quickPricePill) {
        els.quickPricePill.textContent = t("notAvailable");
      }
      return;
    }
    const forecast = getForecast(currentDataMode);
    const isLive = forecast && forecast.isSample === false;

    if (els.quickPricePill) {
      els.quickPricePill.textContent = isLive ? t("liveBadge") : t("sampleBadge");
    }

    const validMarkets = (forecast && Array.isArray(forecast.markets) ? forecast.markets : []).filter(
      (m) => Number.isFinite(Number(m.todayPrice)) && Number(m.todayPrice) > 0
    );

    if (validMarkets.length === 0) {
      els.quickPriceValue.textContent = t("notAvailable");
      els.quickPriceSub.textContent = "";
      return;
    }

    const best = validMarkets.reduce(
      (top, m) => (Number(m.todayPrice) > Number(top.todayPrice) ? m : top),
      validMarkets[0]
    );
    els.quickPriceValue.textContent = t("pricePerQtl", { price: formatINR(best.todayPrice) });
    els.quickPriceSub.textContent = t("quickPriceBestAt", { market: getMarketLabel(best, true) });
  }

  function renderLoginPhotoStrip() {
    const stripWrap = els.loginPhotoStrip;
    if (!stripWrap) return;

    const stripIds = ["onion", "tomato", "carrot", "potato", "brinjal", "banana", "mango"];
    const items = stripIds
      .map((id) => CROPS.find((c) => c.id === id))
      .filter(Boolean);

    stripWrap.replaceChildren();
    const track = document.createElement("div");
    track.className = "photo-strip-track";

    const missingSet = new Set();

    const syncStripVisibility = () => {
      const visibleCount = items.filter((c) => !missingSet.has(c.id)).length;
      stripWrap.hidden = visibleCount === 0;
    };

    const buildCard = (crop, setIndex) => {
      const card = document.createElement("div");
      card.className = "photo-strip-card";
      card.dataset.cropId = crop.id;

      const img = document.createElement("img");
      img.src = crop.image;
      img.alt = setIndex === 0 ? `${crop.en} (${crop.ta})` : "";
      img.className = "photo-strip-img";
      img.loading = "eager";

      const label = document.createElement("span");
      label.className = "photo-strip-label";
      label.textContent = currentLang === "ta" ? crop.ta : crop.en;

      const hidePair = () => {
        missingSet.add(crop.id);
        track
          .querySelectorAll(`.photo-strip-card[data-crop-id="${crop.id}"]`)
          .forEach((node) => {
            node.hidden = true;
            node.style.display = "none";
          });
        syncStripVisibility();
      };

      img.addEventListener("error", hidePair, { once: true });
      if (img.complete && img.naturalWidth === 0) {
        hidePair();
      }

      card.append(img, label);
      return card;
    };

    // Duplicate the exact set twice for a seamless 25s right-to-left loop
    [0, 1].forEach((setIndex) => {
      const group = document.createElement("div");
      group.className = "photo-strip-set";
      if (setIndex === 1) group.setAttribute("aria-hidden", "true");
      items.forEach((crop) => group.appendChild(buildCard(crop, setIndex)));
      track.appendChild(group);
    });

    stripWrap.appendChild(track);
  }

  function renderCropCategoryTabs() {
    if (!els.cropCategoryTabs) return;
    els.cropCategoryTabs.replaceChildren();
    CATEGORIES.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const isActive = activeCategory === cat.id;
      btn.className = isActive ? "crop-tab is-active" : "crop-tab";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(isActive));
      btn.textContent = t(cat.key);
      btn.addEventListener("click", () => {
        activeCategory = cat.id;
        renderCropCategoryTabs();
        renderCropGrid();
      });
      els.cropCategoryTabs.appendChild(btn);
    });
  }

  function syncCropFormLabelsAndStorage() {
    const crop = getActiveCrop();
    if (!crop) return;
    const days = getActiveForecastDays();
    const cropName = currentLang === "ta" ? crop.ta : crop.en;

    if (els.formSubtitleText) {
      els.formSubtitleText.textContent = t("formSubtitleCrop", {
        crop: cropName,
        days
      });
    }
    if (els.labelSpoilage) {
      els.labelSpoilage.textContent = t("labelSpoilageDays", { days });
    }
    if (els.hintSpoilage) {
      els.hintSpoilage.textContent = t("hintSpoilageDays", { days });
    }
    if (els.chartSubtitleText) {
      els.chartSubtitleText.textContent = t("chartSubtitle", { crop: cropName });
    }
    if (els.nearbySubtitleText) {
      els.nearbySubtitleText.textContent = t("nearbySubtitle");
    }

    // Populate storage types from active crop
    if (els.storageType && Array.isArray(crop.storageTypes) && crop.storageTypes.length > 0) {
      const prevVal = els.storageType.value;
      els.storageType.replaceChildren();
      crop.storageTypes.forEach((st) => {
        const opt = document.createElement("option");
        opt.value = st.id;
        opt.textContent = currentLang === "ta" ? st.nameTa : st.nameEn;
        els.storageType.appendChild(opt);
      });
      const match = crop.storageTypes.find((st) => st.id === prevVal);
      els.storageType.value = match ? match.id : crop.storageTypes[0].id;
    }
  }

  function applyCropSelection(cropId, { scrollToForm = true } = {}) {
    const crop = CROPS.find((c) => c.id === cropId);
    if (!crop) return;

    selectedCropId = crop.id;
    const complete = isCropComplete(crop);

    // Clear old result whenever crop changes
    clearOldResult();
    clearValidationUI();

    syncCropFormLabelsAndStorage();

    // Update storage defaults from the selected crop's active storage type
    if (Array.isArray(crop.storageTypes) && crop.storageTypes.length > 0) {
      const chosen =
        crop.storageTypes.find((s) => s.id === els.storageType.value) || crop.storageTypes[0];
      if (chosen) {
        els.storageCost.value = String(chosen.costPerDay);
        els.spoilage.value = String(chosen.spoilagePct);
      }
    }

    if (els.cropNotice) {
      if (!complete) {
        const cropName = currentLang === "ta" ? crop.ta : crop.en;
        els.cropNotice.textContent = t("cropUnavailableBanner", { crop: cropName });
        els.cropNotice.hidden = false;
      } else {
        els.cropNotice.hidden = true;
        els.cropNotice.textContent = "";
      }
    }

    const forecast = getForecast(currentDataMode);
    if (
      complete &&
      Array.isArray(forecast.markets) &&
      forecast.markets.length >= 2
    ) {
      if (Number.isFinite(Number(forecast.markets[0].transportPerQtl))) {
        els.transport1.value = String(forecast.markets[0].transportPerQtl);
      }
      if (Number.isFinite(Number(forecast.markets[1].transportPerQtl))) {
        els.transport2.value = String(forecast.markets[1].transportPerQtl);
      }
    }

    syncTransportLabelsFromForecast(forecast);
    syncManualPriceVisibility();
    renderDataStatusAndWarning(forecast);
    renderQuickPriceCard();
    renderCropCategoryTabs();
    renderCropGrid();

    document.dispatchEvent(
      new CustomEvent("agrishield:crop-changed", {
        detail: { cropId: crop.id, cropName: currentLang === "ta" ? crop.ta : crop.en }
      })
    );

    if (scrollToForm && els.inputFormCard) {
      els.inputFormCard.scrollIntoView({ behavior: "smooth", block: "start" });
      if (els.quantity) {
        els.quantity.focus({ preventScroll: true });
      }
    }
  }

  function renderCropGrid() {
    if (!els.cropGrid) return;
    els.cropGrid.replaceChildren();

    const filtered = CROPS.filter((c) => c.category === activeCategory);

    filtered.forEach((crop) => {
      const complete = isCropComplete(crop);
      const isSelected = selectedCropId === crop.id;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = complete
        ? `crop-card is-active-crop${isSelected ? " is-selected" : ""}`
        : `crop-card is-disabled${isSelected ? " is-selected" : ""}`;
      btn.setAttribute("aria-pressed", String(isSelected));

      const media = document.createElement("div");
      media.className = "crop-media";

      const img = document.createElement("img");
      img.src = crop.image;
      img.alt = `${crop.en} (${crop.ta})`;
      img.className = "crop-photo";
      img.loading = "lazy";

      const placeholder = document.createElement("div");
      placeholder.className = "crop-placeholder";
      placeholder.setAttribute("aria-hidden", "true");
      placeholder.hidden = true;
      const iconSpan = document.createElement("span");
      iconSpan.textContent = crop.icon;
      const phText = document.createElement("span");
      phText.className = "crop-placeholder-text";
      phText.textContent = t("photoPlaceholder");
      placeholder.append(iconSpan, phText);

      const showPlaceholder = () => {
        img.hidden = true;
        placeholder.hidden = false;
      };
      img.addEventListener("error", showPlaceholder, { once: true });
      if (img.complete && img.naturalWidth === 0) {
        showPlaceholder();
      }

      const badge = document.createElement("span");
      badge.className = complete
        ? "crop-badge crop-badge-ready"
        : "crop-badge crop-badge-soon";
      badge.textContent = complete
        ? isSelected
          ? t("cropSelectedBadge")
          : t("cropReadyTag")
        : t("cropNotAvailableYet");

      media.append(img, placeholder, badge);

      const body = document.createElement("div");
      body.className = "crop-body";
      const nameEn = document.createElement("span");
      nameEn.className = "crop-name-en";
      nameEn.textContent = crop.en;
      const nameTa = document.createElement("span");
      nameTa.className = "crop-name-ta";
      nameTa.textContent = crop.ta;
      body.append(nameEn, nameTa);

      btn.append(media, body);

      btn.addEventListener("click", () => {
        applyCropSelection(crop.id, { scrollToForm: true });
      });

      els.cropGrid.appendChild(btn);
    });
  }

  function getDistrictCatalog() {
    const cfg = window.AGRISHIELD_WEATHER_CONFIG;
    return cfg && Array.isArray(cfg.districts) ? cfg.districts : [];
  }

  function populateHarvestDistricts() {
    if (!els.districtSelect) return;
    const prev = els.districtSelect.value || activeDistrictId;
    els.districtSelect.replaceChildren();

    const opt0 = document.createElement("option");
    opt0.value = "";
    opt0.textContent = t("districtDefaultOpt");
    els.districtSelect.appendChild(opt0);

    getDistrictCatalog().forEach((d) => {
      const opt = document.createElement("option");
      opt.value = d.id;
      opt.textContent = currentLang === "ta" ? d.nameTa : d.nameEn;
      els.districtSelect.appendChild(opt);
    });

    if (prev) els.districtSelect.value = prev;
  }

  function renderDistrictUnavailableNotice() {
    if (!els.districtNotice) return;
    if (!districtUnavailable || !activeDistrictId) {
      els.districtNotice.hidden = true;
      els.districtNotice.textContent = "";
      return;
    }
    const dObj = getDistrictCatalog().find((d) => d.id === activeDistrictId);
    const dName = dObj
      ? currentLang === "ta"
        ? dObj.nameTa
        : dObj.nameEn
      : activeDistrictId;
    els.districtNotice.textContent = t("districtNotAvailableYet", { district: dName });
    els.districtNotice.hidden = false;
  }

  function syncTransportLabelsFromForecast(forecast) {
    const m1Label =
      forecast && forecast.markets && forecast.markets[0]
        ? getMarketLabel(forecast.markets[0], true)
        : t("market1Short");
    const m2Label =
      forecast && forecast.markets && forecast.markets[1]
        ? getMarketLabel(forecast.markets[1], true)
        : t("market2Short");
    els.labelTransport1.textContent = t("labelTransportTemplate", { market: m1Label });
    els.labelTransport2.textContent = t("labelTransportTemplate", { market: m2Label });
  }

  function selectHarvestDistrict(districtId, { dispatchWeather = true } = {}) {
    activeDistrictId = districtId || "";
    if (els.districtSelect) {
      els.districtSelect.value = activeDistrictId;
    }

    // Always clear old result first when switching district
    clearOldResult();
    clearValidationUI();

    const dMeta = getDistrictCatalog().find((d) => d.id === activeDistrictId) || null;
    const dData =
      activeDistrictId &&
      districtsDataset &&
      districtsDataset.districts &&
      districtsDataset.districts[activeDistrictId]
        ? districtsDataset.districts[activeDistrictId]
        : null;

    if (!activeDistrictId) {
      districtUnavailable = false;
      renderDistrictUnavailableNotice();
      const forecast = getForecast(currentDataMode);
      syncTransportLabelsFromForecast(forecast);
      syncManualPriceVisibility();
      renderDataStatusAndWarning(forecast);
      renderQuickPriceCard();
      return;
    }

    if (dispatchWeather && dMeta) {
      document.dispatchEvent(
        new CustomEvent("agrishield:location-updated", {
          detail: {
            lat: dMeta.lat,
            lon: dMeta.lon,
            mode: "district",
            districtEn: dMeta.nameEn,
            districtTa: dMeta.nameTa
          }
        })
      );
    }

    const dCropMarkets =
      dData && dData.crops && typeof dData.crops === "object"
        ? dData.crops[selectedCropId] || (selectedCropId === "onion" ? dData.markets : null)
        : dData && selectedCropId === "onion"
          ? dData.markets
          : null;

    if (!dData || !Array.isArray(dCropMarkets) || dCropMarkets.length < 2) {
      districtUnavailable = true;
      renderDistrictUnavailableNotice();
      syncTransportLabelsFromForecast(null);
      syncManualPriceVisibility();
      renderQuickPriceCard();
      els.warningBanner.hidden = true;
      return;
    }

    districtUnavailable = false;
    renderDistrictUnavailableNotice();

    // Fill typical transport costs (farmer can still edit them)
    if (Number.isFinite(Number(dCropMarkets[0].transportPerQtl))) {
      els.transport1.value = String(dCropMarkets[0].transportPerQtl);
    }
    if (Number.isFinite(Number(dCropMarkets[1].transportPerQtl))) {
      els.transport2.value = String(dCropMarkets[1].transportPerQtl);
    }

    if (currentDataMode === "live") {
      // Keep fresh sample district view when user explicitly picks a district
      currentDataMode = "fresh";
      els.dataModeSelect.value = "fresh";
    }

    const forecast = getForecast(currentDataMode);
    syncTransportLabelsFromForecast(forecast);
    syncManualPriceVisibility();
    renderDataStatusAndWarning(forecast);
    renderQuickPriceCard();
  }

  function findNearestDistrict(lat, lon) {
    const list = getDistrictCatalog();
    if (!list.length) return null;
    const toRad = (deg) => (deg * Math.PI) / 180;
    let best = null;
    let bestDist = Infinity;
    list.forEach((d) => {
      const dLat = toRad(d.lat - lat);
      const dLon = toRad(d.lon - lon);
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat)) *
          Math.cos(toRad(d.lat)) *
          Math.sin(dLon / 2) *
          Math.sin(dLon / 2);
      const dist = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      if (dist < bestDist) {
        bestDist = dist;
        best = d;
      }
    });
    return best;
  }

  async function loadDistrictsJson() {
    try {
      const resp = await fetch("./districts.json", { cache: "no-store" });
      if (!resp.ok) return;
      districtsDataset = await resp.json();
      if (activeDistrictId) {
        selectHarvestDistrict(activeDistrictId, { dispatchWeather: false });
      }
    } catch (_err) {
      // Ignore if districts.json cannot load (e.g. file://)
    }
  }

  if (els.districtSelect) {
    els.districtSelect.addEventListener("change", () => {
      selectHarvestDistrict(els.districtSelect.value, { dispatchWeather: true });
    });
  }

  document.addEventListener("agrishield:location-updated", (e) => {
    const detail = e && e.detail;
    if (!detail || detail.mode !== "gps") return;
    const nearest = findNearestDistrict(detail.lat, detail.lon);
    if (nearest) {
      // Update harvest district dropdown & markets, without overwriting GPS weather
      selectHarvestDistrict(nearest.id, { dispatchWeather: false });
    }
  });

  if (els.shareResultBtn) {
    els.shareResultBtn.addEventListener("click", async () => {
      if (!lastResult || typeof navigator.share !== "function") return;
      const text = buildShareMessage(lastResult);
      try {
        await navigator.share({ title: "AgriShield", text });
      } catch (err) {
        // Ignore user cancel (AbortError)
        if (err && err.name !== "AbortError") {
          if (els.shareWhatsappLink) {
            els.shareWhatsappLink.hidden = false;
            els.shareWhatsappLink.href = `https://wa.me/?text=${encodeURIComponent(text)}`;
          }
          if (els.shareCopyBtn) els.shareCopyBtn.hidden = false;
        }
      }
    });
  }

  if (els.shareCopyBtn) {
    els.shareCopyBtn.addEventListener("click", async () => {
      if (!lastResult) return;
      const text = buildShareMessage(lastResult);
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          await navigator.clipboard.writeText(text);
        } else {
          const ta = document.createElement("textarea");
          ta.value = text;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed";
          ta.style.left = "-9999px";
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          document.body.removeChild(ta);
        }
        if (els.shareStatusMsg) {
          els.shareStatusMsg.textContent = t("shareCopiedMsg");
          els.shareStatusMsg.hidden = false;
        }
      } catch (_err) {
        if (els.shareStatusMsg) {
          els.shareStatusMsg.textContent = t("shareCopyFailMsg");
          els.shareStatusMsg.hidden = false;
        }
      }
    });
  }

  if (els.heroCheckCropBtn) {
    els.heroCheckCropBtn.addEventListener("click", () => {
      if (els.inputFormCard) {
        els.inputFormCard.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      if (els.quantity) {
        els.quantity.focus({ preventScroll: true });
      }
    });
  }

  async function loadCropsJson() {
    try {
      const resp = await fetch("./crops.json", { cache: "no-store" });
      if (!resp.ok) return;
      const json = await resp.json();
      if (Array.isArray(json.historyLabels)) {
        cropsHistoryLabels = json.historyLabels;
      }
      if (Array.isArray(json.crops) && json.crops.length > 0) {
        CROPS = json.crops.map((c) => ({
          ...c,
          en: c.nameEn || c.en,
          ta: c.nameTa || c.ta,
          active: isCropComplete(c)
        }));
        window.AgriShield.CROPS = CROPS;
        applyCropSelection(selectedCropId, { scrollToForm: false });
        renderLoginPhotoStrip();
      }
    } catch (_err) {
      // Keep built-in fallback if crops.json cannot load over file://
    }
  }

  /* Initial load */
  wireBannerImageFallbacks();
  initFallingProduce();
  applyLanguage();
  loadCropsJson();
  loadDistrictsJson();
  runCheck({ scrollToResult: false, notifySave: false });
})();
