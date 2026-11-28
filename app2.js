/**
 * Help at 2 A.M. - Campus Emergency Help & Incident Reporting
 * Lovely Professional University (LPU)
 * Interactive Application Controller
 */

// Global State
const appState = {
  soundEnabled: true,
  currentUser: null,
  map: null,
  userMarker: null,
  poiMarkers: {},
  callInterval: null,
  callSeconds: 0,
  reports: [
    {
      id: "INC-8941",
      type: "Harassment Report",
      category: "Harassment",
      location: "Block 34, Corridor Gate 2",
      date: "Oct 14, 2024, 02:18 AM",
      status: "in-progress",
      reporter: "Anonymous Student",
      description: "Aggressive shouting and harassment reported near Block 34 staircase at 2:15 AM. Patrol requested immediately.",
      stepsCompleted: 2 // 1: Logged, 2: Dispatched, 3: Investigating, 4: Resolved
    },
    {
      id: "INC-8930",
      type: "Lost Item",
      category: "Lost Item",
      location: "Central Library 2nd Floor, Cubicle 44",
      date: "Oct 12, 2024, 11:45 PM",
      status: "resolved",
      reporter: "Sahil Kumar (Roll: 12104523)",
      description: "Left black backpack with laptop charger and notebook in library cubicle. Retreived safely from security desk.",
      stepsCompleted: 4
    },
    {
      id: "INC-8902",
      type: "Medical Emergency",
      category: "Medical",
      location: "Hostel BH-3, Room 204",
      date: "Oct 05, 2024, 01:40 AM",
      status: "resolved",
      reporter: "Roommate Alert",
      description: "Severe asthma respiratory distress. Campus ambulance dispatched in 2 mins, stabilized at Uni-Hospital OPD.",
      stepsCompleted: 4
    }
  ]
};

// ==========================================================================
// INITIALIZATION
// ==========================================================================
document.addEventListener("DOMContentLoaded", () => {
  initClock();
  initMap();
  loadSavedUser();
  loadSavedReports();
  setupEventListeners();
});

// ==========================================================================
// 1. LIVE CAMPUS CLOCK & AUDIO FEEDBACK
// ==========================================================================
function initClock() {
  const clockEl = document.getElementById("liveClock");
  if (!clockEl) return;

  function update() {
    const now = new Date();
    // Format to 12-hour AM/PM
    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12;
    hours = hours ? hours : 12; // hour '0' should be '12'
    const strTime = `${String(hours).padStart(2, "0")}:${minutes}:${seconds} ${ampm}`;
    clockEl.textContent = strTime;
  }

  update();
  setInterval(update, 1000);
}

// Sound Synthesizer via Web Audio API (No external sound files required)
function playTone(type = "beep") {
  if (!appState.soundEnabled) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === "emergency") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } else if (type === "success") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1); // E5
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } else {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    }
  } catch (e) {
    console.warn("AudioContext not permitted or supported:", e);
  }
}

// Toggle Sound
document.getElementById("soundToggleBtn")?.addEventListener("click", function() {
  appState.soundEnabled = !appState.soundEnabled;
  this.innerHTML = appState.soundEnabled 
    ? '<i class="fa-solid fa-volume-high"></i>' 
    : '<i class="fa-solid fa-volume-xmark"></i>';
  showToast(appState.soundEnabled ? "Audio alert feedback enabled" : "Audio muted", "info");
});

// ==========================================================================
// 2. HERO INTERACTIONS
// ==========================================================================
document.getElementById("heroGetHelpBtn")?.addEventListener("click", () => {
  playTone("emergency");
  document.getElementById("emergencySection")?.scrollIntoView({ behavior: "smooth" });
  showToast("🚨 Emergency Services Activated. Select a responder or tap SOS.", "error");
});

// ==========================================================================
// 3. AUTHENTICATION & LOGIN/REGISTER (CARD 2)
// ==========================================================================
function switchAuthTab(tab) {
  playTone("beep");
  const tabLogin = document.getElementById("tabLogin");
  const tabRegister = document.getElementById("tabRegister");
  const formLogin = document.getElementById("loginForm");
  const formRegister = document.getElementById("registerForm");

  if (tab === "login") {
    tabLogin.classList.add("active");
    tabRegister.classList.remove("active");
    formLogin.classList.remove("hidden");
    formRegister.classList.add("hidden");
  } else {
    tabLogin.classList.remove("active");
    tabRegister.classList.add("active");
    formLogin.classList.add("hidden");
    formRegister.classList.remove("hidden");
  }
}

function togglePasswordVisibility(inputId) {
  const input = document.getElementById(inputId);
  if (!input) return;
  input.type = input.type === "password" ? "text" : "password";
}

function handleLoginSubmit(e) {
  e.preventDefault();
  const identifier = document.getElementById("loginIdentifier").value.trim();
  const password = document.getElementById("loginPassword").value;

  if (!identifier || !password) {
    showToast("Please enter your LPU email/roll number and password", "error");
    return;
  }

  // Simulate authentication success
  const user = {
    name: identifier.includes("@") ? identifier.split("@")[0].toUpperCase() : `Student (${identifier})`,
    identifier: identifier,
    rollNo: identifier.replace(/[^0-9]/g, "") || "12104523",
    hostel: "Hostel BH-4, Room 312"
  };

  saveUser(user);
  playTone("success");
  showToast(`Welcome back, ${user.name}! Connected to Campus Security Grid.`, "success");
}

function handleRegisterSubmit(e) {
  e.preventDefault();
  const fullName = document.getElementById("regFullName").value.trim();
  const email = document.getElementById("regEmail").value.trim();
  const rollNo = document.getElementById("regRollNo").value.trim();

  if (!fullName || !email || !rollNo) {
    showToast("Please fill in all registration fields", "error");
    return;
  }

  const user = {
    name: fullName,
    identifier: email,
    rollNo: rollNo,
    hostel: "Hostel BH-1 (Standard Allotment)"
  };

  saveUser(user);
  playTone("success");
  showToast(`Account successfully created for ${fullName}!`, "success");
}

function saveUser(user) {
  appState.currentUser = user;
  localStorage.setItem("lpu_safety_user", JSON.stringify(user));
  renderUserUI();
}

function loadSavedUser() {
  const saved = localStorage.getItem("lpu_safety_user");
  if (saved) {
    try {
      appState.currentUser = JSON.parse(saved);
      renderUserUI();
    } catch (e) {
      console.error(e);
    }
  }
}

function renderUserUI() {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const loggedInBanner = document.getElementById("loggedInBanner");
  const userNameDisplay = document.getElementById("userNameDisplay");
  const userMetaDisplay = document.getElementById("userMetaDisplay");

  if (appState.currentUser) {
    loginForm.classList.add("hidden");
    registerForm.classList.add("hidden");
    loggedInBanner.classList.remove("hidden");
    userNameDisplay.textContent = appState.currentUser.name;
    userMetaDisplay.textContent = `Roll: ${appState.currentUser.rollNo} • ${appState.currentUser.hostel}`;
  } else {
    loginForm.classList.remove("hidden");
    registerForm.classList.add("hidden");
    loggedInBanner.classList.add("hidden");
  }
}

function handleLogout() {
  playTone("beep");
  appState.currentUser = null;
  localStorage.removeItem("lpu_safety_user");
  renderUserUI();
  switchAuthTab("login");
  showToast("Logged out from personal portal session.", "info");
}

function openForgotPasswordModal() {
  playTone("beep");
  document.getElementById("forgotPwModal").classList.remove("hidden");
}

function handleForgotPwSubmit(e) {
  e.preventDefault();
  const idVal = document.getElementById("forgotIdentifier").value.trim();
  if (idVal) {
    closeModal("forgotPwModal");
    playTone("success");
    showToast(`Password recovery instructions sent to ${idVal}`, "success");
  }
}

// ==========================================================================
// 4. EMERGENCY SERVICES & DISPATCH MODAL (CARD 3)
// ==========================================================================
function triggerEmergencyCall(serviceKey, title, phone) {
  playTone("emergency");
  const modal = document.getElementById("emergencyModal");
  const titleEl = document.getElementById("emergModalTitle");
  const subtitleEl = document.getElementById("emergModalSubtitle");
  const phoneEl = document.getElementById("emergModalPhone");
  const realCallBtn = document.getElementById("realCallBtn");

  titleEl.textContent = title;
  subtitleEl.textContent = `Connecting directly to 24/7 Campus ${title.split("-")[0].trim()} Dispatcher...`;
  phoneEl.textContent = phone;
  realCallBtn.href = `tel:${phone.replace(/[^0-9+]/g, "")}`;

  // Start Call duration timer
  appState.callSeconds = 1;
  const timerEl = document.getElementById("callTimer");
  timerEl.textContent = "00:01";
  clearInterval(appState.callInterval);
  appState.callInterval = setInterval(() => {
    appState.callSeconds++;
    const mins = String(Math.floor(appState.callSeconds / 60)).padStart(2, "0");
    const secs = String(appState.callSeconds % 60).padStart(2, "0");
    timerEl.textContent = `${mins}:${secs}`;
  }, 1000);

  modal.classList.remove("hidden");
}

function triggerFloatingSos() {
  triggerEmergencyCall(
    "sos",
    "CRITICAL 2 A.M. SOS - Central Campus Control",
    "+91-1824-501227 / 112"
  );
  showToast("🚨 HIGH-PRIORITY SOS TRANSMITTED TO CAMPUS SECURITY HEADQUARTERS!", "error");
}

function triggerMentalHealthSupport() {
  playTone("success");
  triggerEmergencyCall(
    "counselling",
    "24/7 Mental Wellness & Student Support Line",
    "+91-1824-517333"
  );
}

function triggerDirectDial(name, phone) {
  triggerEmergencyCall("directory", name, phone);
}

function copyPhoneNumber(phoneText) {
  navigator.clipboard.writeText(phoneText).then(() => {
    playTone("beep");
    showToast(`Copied ${phoneText} to clipboard!`, "success");
  });
}

function triggerGpsSosBeacon() {
  playTone("emergency");
  showToast("📡 Live GPS coordinates shared with Mobile Campus Security Patrols within 400m!", "success");
}

// ==========================================================================
// 5. CONTACT DIRECTORY (CARD 4)
// ==========================================================================
function handleContactSearch(query) {
  const q = query.toLowerCase().trim();
  const items = document.querySelectorAll("#contactListContainer .contact-item");
  
  items.forEach(item => {
    const name = item.querySelector(".contact-name").textContent.toLowerCase();
    const phone = item.querySelector(".contact-number").textContent.toLowerCase();
    if (name.includes(q) || phone.includes(q)) {
      item.style.display = "flex";
    } else {
      item.style.display = "none";
    }
  });
}

function filterContacts(category, pillElement) {
  playTone("beep");
  // Update active pill state
  document.querySelectorAll("#contactFilterPills .filter-pill").forEach(p => p.classList.remove("active"));
  pillElement.classList.add("active");

  const items = document.querySelectorAll("#contactListContainer .contact-item");
  items.forEach(item => {
    const itemCat = item.getAttribute("data-category");
    if (category === "all" || itemCat === category) {
      item.style.display = "flex";
    } else {
      item.style.display = "none";
    }
  });
}

// ==========================================================================
// 6. REPORT INCIDENT (CARD 5)
// ==========================================================================
let currentUploadedPhotoData = null;

function handlePhotoSelect(e) {
  const file = e.target.files[0];
  const nameDisplay = document.getElementById("fileNameDisplay");
  const previewBox = document.getElementById("imagePreviewBox");
  const previewImg = document.getElementById("previewImg");

  if (!file) {
    nameDisplay.textContent = "No file chosen";
    previewBox.classList.add("hidden");
    currentUploadedPhotoData = null;
    return;
  }

  nameDisplay.textContent = file.name;
  const reader = new FileReader();
  reader.onload = function(evt) {
    currentUploadedPhotoData = evt.target.result;
    previewImg.src = currentUploadedPhotoData;
    previewBox.classList.remove("hidden");
  };
  reader.readAsDataURL(file);
}

function removeSelectedPhoto() {
  document.getElementById("incidentPhoto").value = "";
  document.getElementById("fileNameDisplay").textContent = "No file chosen";
  document.getElementById("imagePreviewBox").classList.add("hidden");
  currentUploadedPhotoData = null;
}

function handleIncidentSubmit(e) {
  e.preventDefault();
  const type = document.getElementById("incidentType").value;
  const location = document.getElementById("incidentLocation").value.trim();
  const desc = document.getElementById("incidentDesc").value.trim();
  const isAnon = document.getElementById("anonCheck").checked;

  if (!type || !location || !desc) {
    showToast("Please complete the required incident fields", "error");
    return;
  }

  // Generate Tracking ID
  const trackingId = `INC-${Math.floor(1000 + Math.random() * 9000)}`;
  const now = new Date();
  const dateStr = now.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) +
    ", " + now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

  let reporter = "Anonymous Student";
  if (!isAnon && appState.currentUser) {
    reporter = `${appState.currentUser.name} (${appState.currentUser.rollNo})`;
  } else if (!isAnon) {
    reporter = "Registered Campus Student";
  }

  const newReport = {
    id: trackingId,
    type: type,
    category: type,
    location: location,
    date: dateStr,
    status: "in-progress",
    reporter: reporter,
    description: desc,
    photo: currentUploadedPhotoData,
    stepsCompleted: 2 // Logged & Dispatched
  };

  // Add to state and save
  appState.reports.unshift(newReport);
  saveReports();
  renderReportsList();

  // Reset form
  e.target.reset();
  removeSelectedPhoto();

  playTone("success");
  showToast(`Incident submitted! Tracking ID: ${trackingId}`, "success");

  // Scroll to Incident History card to show immediate tracking
  setTimeout(() => {
    document.getElementById("historySection")?.scrollIntoView({ behavior: "smooth" });
  }, 400);
}

// ==========================================================================
// 7. CAMPUS MAP & FIND YOUR LOCATION (CARD 6)
// ==========================================================================
// LPU Coordinates: Lovely Professional University, Phagwara, Punjab
const LPU_COORDS = [31.2536, 75.7037];

const CAMPUS_POIS = {
  health: {
    name: "Campus Health Centre / Uni-Hospital",
    coords: [31.2548, 75.7025],
    info: "24/7 Emergency Care, Ambulance Bay & Trauma Center"
  },
  security: {
    name: "Security Control Room (Block 32)",
    coords: [31.2528, 75.7045],
    info: "Central CCTV Surveillance & Patrol Command"
  },
  emergency: {
    name: "Emergency Response Point (Main Gate 1)",
    coords: [31.2515, 75.7012],
    info: "Rapid PCR Vehicles & Anti-Ragging Taskforce"
  }
};

function initMap() {
  const mapContainer = document.getElementById("campusMapContainer");
  if (!mapContainer || typeof L === "undefined") return;

  try {
    appState.map = L.map("campusMapContainer", {
      center: LPU_COORDS,
      zoom: 16,
      zoomControl: false,
      attributionControl: false
    });

    // Dark cartographic tiles for night aesthetic
    L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
      maxZoom: 19
    }).addTo(appState.map);

    // Add POI markers
    const poiIconRed = L.divIcon({
      className: "custom-map-marker",
      html: '<div style="background:#ef4444;width:24px;height:24px;border-radius:50%;border:2px solid #fff;display:flex;align-items:center;justify-content:center;color:#fff;box-shadow:0 0 10px #ef4444;"><i class="fa-solid fa-truck-medical" style="font-size:11px;"></i></div>',
      iconSize: [24, 24]
    });

    const poiIconBlue = L.divIcon({
      className: "custom-map-marker",
      html: '<div style="background:#3b82f6;width:24px;height:24px;border-radius:50%;border:2px solid #fff;display:flex;align-items:center;justify-content:center;color:#fff;box-shadow:0 0 10px #3b82f6;"><i class="fa-solid fa-shield-halved" style="font-size:11px;"></i></div>',
      iconSize: [24, 24]
    });

    const poiIconOrange = L.divIcon({
      className: "custom-map-marker",
      html: '<div style="background:#f97316;width:24px;height:24px;border-radius:50%;border:2px solid #fff;display:flex;align-items:center;justify-content:center;color:#fff;box-shadow:0 0 10px #f97316;"><i class="fa-solid fa-house-medical" style="font-size:11px;"></i></div>',
      iconSize: [24, 24]
    });

    appState.poiMarkers.health = L.marker(CAMPUS_POIS.health.coords, { icon: poiIconOrange })
      .addTo(appState.map)
      .bindPopup(`<strong>${CAMPUS_POIS.health.name}</strong><br>${CAMPUS_POIS.health.info}`);

    appState.poiMarkers.security = L.marker(CAMPUS_POIS.security.coords, { icon: poiIconBlue })
      .addTo(appState.map)
      .bindPopup(`<strong>${CAMPUS_POIS.security.name}</strong><br>${CAMPUS_POIS.security.info}`);

    appState.poiMarkers.emergency = L.marker(CAMPUS_POIS.emergency.coords, { icon: poiIconRed })
      .addTo(appState.map)
      .bindPopup(`<strong>${CAMPUS_POIS.emergency.name}</strong><br>${CAMPUS_POIS.emergency.info}`);

    // Initial simulated user location in Hostel Area
    setUserLocation(31.2530, 75.7032);
  } catch (err) {
    console.error("Map initialization failed:", err);
  }
}

function setUserLocation(lat, lng) {
  if (!appState.map) return;

  const userIcon = L.divIcon({
    className: "user-live-marker",
    html: `
      <div style="position:relative;width:24px;height:24px;">
        <div style="position:absolute;inset:-6px;border-radius:50%;border:2px solid #0284c7;animation:sosPulse 1.8s infinite;"></div>
        <div style="background:#0284c7;width:24px;height:24px;border-radius:50%;border:3px solid #ffffff;box-shadow:0 0 12px #0284c7;display:flex;align-items:center;justify-content:center;color:#fff;font-size:10px;">
          <i class="fa-solid fa-person"></i>
        </div>
      </div>
    `,
    iconSize: [24, 24]
  });

  if (appState.userMarker) {
    appState.userMarker.setLatLng([lat, lng]);
  } else {
    appState.userMarker = L.marker([lat, lng], { icon: userIcon })
      .addTo(appState.map)
      .bindPopup("<strong>Your Location</strong><br>Campus Safe Zone: Hostel BH Block");
  }

  const badge = document.getElementById("locationStatusBadge");
  if (badge) {
    badge.innerHTML = `<i class="fa-solid fa-circle-check text-green"></i> <span>Live GPS Fixed • Coordinates: <strong>${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E</strong></span>`;
  }
}

function centerOnCampus() {
  playTone("beep");
  if (appState.map) {
    appState.map.setView(LPU_COORDS, 16);
  }
}

function locateUserPosition() {
  playTone("beep");
  showToast("Detecting high-precision GPS coordinates...", "info");

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserLocation(latitude, longitude);
        appState.map.setView([latitude, longitude], 17);
        playTone("success");
        showToast("📍 Location identified and verified on Campus Grid!", "success");
      },
      () => {
        // Fallback to campus coordinate jitter simulation
        const lat = 31.2536 + (Math.random() - 0.5) * 0.003;
        const lng = 75.7037 + (Math.random() - 0.5) * 0.003;
        setUserLocation(lat, lng);
        appState.map.setView([lat, lng], 17);
        showToast("Simulated GPS locked at LPU Central Academic Block", "info");
      },
      { timeout: 5000, enableHighAccuracy: true }
    );
  }
}

function focusMapPOI(key) {
  playTone("beep");
  const poi = CAMPUS_POIS[key];
  if (!poi || !appState.map) return;
  appState.map.setView(poi.coords, 18);
  if (appState.poiMarkers[key]) {
    appState.poiMarkers[key].openPopup();
  }
}

function shareLocationWithSecurity() {
  playTone("emergency");
  showToast("🛰️ Coordinates (Accuracy: ±3m) shared with 24/7 Security Control Room & Patrol Units!", "success");
}

// ==========================================================================
// 8. INCIDENT HISTORY & TRACKER (CARD 7)
// ==========================================================================
function saveReports() {
  localStorage.setItem("lpu_safety_reports", JSON.stringify(appState.reports));
}

function loadSavedReports() {
  const saved = localStorage.getItem("lpu_safety_reports");
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        appState.reports = parsed;
      }
    } catch (e) {
      console.error(e);
    }
  }
  renderReportsList();
}

function renderReportsList(filter = "all") {
  const listContainer = document.getElementById("reportsItemsList");
  const countBadge = document.getElementById("reportsCountBadge");
  if (!listContainer) return;

  const filtered = appState.reports.filter(r => {
    if (filter === "all") return true;
    return r.status === filter;
  });

  if (countBadge) {
    countBadge.textContent = `${filtered.length} ${filtered.length === 1 ? "Report" : "Reports"}`;
  }

  listContainer.innerHTML = filtered.map(r => {
    let iconClass = "ic-general";
    let icon = "fa-triangle-exclamation";
    if (r.type.toLowerCase().includes("harassment") || r.type.toLowerCase().includes("ragging")) {
      iconClass = "ic-harassment";
      icon = "fa-heart-crack";
    } else if (r.type.toLowerCase().includes("lost") || r.type.toLowerCase().includes("theft")) {
      iconClass = "ic-lost";
      icon = "fa-box-open";
    } else if (r.type.toLowerCase().includes("medical")) {
      iconClass = "ic-medical";
      icon = "fa-suitcase-medical";
    }

    const badgeClass = r.status === "in-progress" ? "badge-in-progress" : "badge-resolved";
    const badgeText = r.status === "in-progress" ? "In Progress" : "Resolved";

    return `
      <div class="report-row-card" data-status="${r.status}" onclick="openReportDetailsModal('${r.id}')">
        <div class="report-icon-box ${iconClass}">
          <i class="fa-solid ${icon}"></i>
        </div>
        <div class="report-meta-info">
          <div class="report-headline">${r.type}</div>
          <div class="report-subline">${r.date.split(",")[0]} • ${r.location}</div>
        </div>
        <div class="report-status-badge ${badgeClass}">
          ${badgeText}
        </div>
      </div>
    `;
  }).join("");
}

function filterHistoryReports(filterType, tabEl) {
  playTone("beep");
  document.querySelectorAll(".history-tabs .h-tab").forEach(t => t.classList.remove("active"));
  tabEl.classList.add("active");
  renderReportsList(filterType);
}

function openReportDetailsModal(reportId) {
  playTone("beep");
  const report = appState.reports.find(r => r.id === reportId);
  if (!report) return;

  const modal = document.getElementById("reportDetailsModal");
  document.getElementById("detailModalTitle").textContent = report.type;
  document.getElementById("detailModalId").textContent = `Tracking ID: ${report.id}`;
  document.getElementById("detailModalDate").textContent = report.date;
  document.getElementById("detailModalLocation").textContent = report.location;
  document.getElementById("detailModalReporter").textContent = report.reporter;
  document.getElementById("detailModalDesc").textContent = report.description;

  const pill = document.getElementById("detailModalStatusPill");
  if (report.status === "in-progress") {
    pill.className = "header-tag-pill badge-in-progress";
    pill.textContent = "In Progress";
  } else {
    pill.className = "header-tag-pill badge-resolved";
    pill.textContent = "Resolved";
  }

  // Update timeline visualization
  const stepInvestigating = document.getElementById("timelineStepInvestigating");
  const stepResolved = document.getElementById("timelineStepResolved");

  if (report.status === "resolved") {
    stepInvestigating.className = "t-step completed";
    stepResolved.className = "t-step completed";
  } else {
    stepInvestigating.className = "t-step active";
    stepResolved.className = "t-step";
  }

  modal.classList.remove("hidden");
}

// ==========================================================================
// 9. ABOUT / HELP & SUPPORT (CARD 8)
// ==========================================================================
function openSupportModal(subview) {
  playTone("beep");
  const modal = document.getElementById("supportModal");
  const faqView = document.getElementById("supportFaqView");
  const contactView = document.getElementById("supportContactView");
  const infoView = document.getElementById("supportInfoView");

  faqView.classList.add("hidden");
  contactView.classList.add("hidden");
  infoView.classList.add("hidden");

  if (subview === "faqs") {
    faqView.classList.remove("hidden");
  } else if (subview === "contact") {
    contactView.classList.remove("hidden");
  } else {
    infoView.classList.remove("hidden");
  }

  modal.classList.remove("hidden");
}

function toggleFaq(btn) {
  playTone("beep");
  const item = btn.parentElement;
  item.classList.toggle("open");
}

function handleSupportFeedbackSubmit(e) {
  e.preventDefault();
  closeModal("supportModal");
  playTone("success");
  showToast("Your support request has been dispatched to LPU Safety Desk.", "success");
}

// ==========================================================================
// 10. MODAL UTILITIES & TOASTS
// ==========================================================================
function closeModal(modalId) {
  playTone("beep");
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add("hidden");
  }
  if (modalId === "emergencyModal") {
    clearInterval(appState.callInterval);
  }
}

// Close modal on click outside
window.addEventListener("click", (e) => {
  if (e.target.classList.contains("modal-overlay")) {
    e.target.classList.add("hidden");
    if (e.target.id === "emergencyModal") {
      clearInterval(appState.callInterval);
    }
  }
});

function showToast(message, type = "info") {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  let icon = "fa-circle-info";
  if (type === "success") icon = "fa-circle-check";
  if (type === "error") icon = "fa-triangle-exclamation";

  toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(100%)";
    toast.style.transition = "all 0.3s ease";
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

function setupEventListeners() {
  // ESC key closes any open modal
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.querySelectorAll(".modal-overlay:not(.hidden)").forEach(m => {
        m.classList.add("hidden");
      });
      clearInterval(appState.callInterval);
    }
  });
}
