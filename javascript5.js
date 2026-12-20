// ============================================================
//  javascript5.js — Makina me Qera | v4 LIQUID GLASS
//  Firebase project: makina-me-qera-8cec2
// ============================================================

import { initializeApp }              from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, getDoc,
         setDoc, deleteDoc, doc, updateDoc, serverTimestamp,
         query, orderBy, where, increment }
                                       from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getAuth, signOut, onAuthStateChanged }
                                       from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getStorage, ref as sRef, deleteObject,
         uploadBytesResumable, getDownloadURL }
                                       from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";

// ─────────────────────────────────────────────────────────────
//  1. FIREBASE CONFIG & OWNER CONTACT
// ─────────────────────────────────────────────────────────────
const firebaseConfig = {
  apiKey:            "AIzaSyDWWm5Io79yKkruWflnur0psqGo5JhCvlk",
  authDomain:        "makina-me-qera-8cec2.firebaseapp.com",
  projectId:         "makina-me-qera-8cec2",
  storageBucket:     "makina-me-qera-8cec2.firebasestorage.app",
  messagingSenderId: "734985518754",
  appId:             "1:734985518754:web:d095914cae047cd355e1fb"
};

const OWNER_WHATSAPP = "355675841006";

const app     = initializeApp(firebaseConfig);
const db      = getFirestore(app);
const auth    = getAuth(app);
const storage = getStorage(app);
storage.maxUploadRetryTime = 4500;
let storageUnavailable = false;

// ─────────────────────────────────────────────────────────────
//  2. BILINGUAL STRINGS (AL / EN)
// ─────────────────────────────────────────────────────────────
const STRINGS = {
  al: {
    navHome:           "🏠 Home",
    navCars:           "🚗 Galeria e Makinave",
    navAbout:          "ℹ️ Rreth Nesh",
    dockHome:          "Home",
    dockCars:          "Makinat",
    dockAbout:         "Rreth Nesh",
    loading:           "⌛ Duke ngarkuar makinat, ju lutem prisni...",
    loadError:         "❌ Gabim gjatë ngarkimit të makinave.",
    noCars:            "Nuk ka makina ende.",
    noResults:         "Asnjë makinë nuk u gjet për",
    carWord:           "makinë",
    carsWord:          "makina",
    reserveBtn:        "🚗 Rezervo Tani",
    unavailableBadge:  "⛔ E padisponueshme",
    availPill:         "🟢 E lirë",
    unavailPill:       "🔴 E zënë",
    availBtn:          "🟢 E disponueshme",
    unavailBtn:        "🔴 E padisponueshme",
    editPriceBtn:      "✏️ Edito",
    deleteBtn:         "🗑️ Fshi",
    totalLabel:        "Totali:",
    daysLabel:         "Ditë:",
    confirmBtn:        "✅ Konfirmo Rezervimin",
    sendingBtn:        "⏳ Duke dërguar...",
    sentBtn:           "✅ Rezervimi u krye!",
    closeBtn:          "Mbyll",
    copyCodeBtn:       "📋 Kopjo Kodin",
    waConfirmBtn:      "💬 Dërgo në WhatsApp",
    toastReserved:     (c) => `✅ Rezervuar! Kodi: ${c}`,
    toastCopied:       "🔗 Linku u kopjua!",
    toastCodeCopied:   "📋 Kodi u kopjua!",
    toastDeleted:      "🗑️ Makina u fshi!",
    toastAdded:        (n) => `✅ Makina "${n}" u shtua!`,
    toastFillAll:      "⚠️ Plotëso të gjitha fushat!",
    toastAcceptTerms:  "⚠️ Duhet të pranosh Kushtet e Qerasë!",
    toastBadDates:     "⚠️ Datat nuk janë të vlefshme!",
    bookedLoading:     "⏳ Duke kontrolluar datat e lira...",
    bookedNone:        "✅ Kjo makinë është e lirë për të gjitha datat e ardhshme!",
    bookedTitle:       "📅 Data tashmë të rezervuara:",
    docReminder:       "🪪 Për përgatitjen e kontratës dhe dorëzimin e makinës, dërgo në WhatsApp foton e Kartës së Identitetit/Pasaportës + Patentës (dhe Location nëse zgjedh dorëzim në adresë).",
    toastUploadErr:    "❌ Gabim gjatë ngarkimit!",
    toastSaveErr:      "❌ Gabim dërgimi. Provo përsëri.",
    toastUnauth:       "❌ Nuk jeni i autorizuar!",
    toastDoubleBooked: "❌ Kjo makinë është e zënë për ato data! Zgjidh data të tjera.",
    toastDelErr:       "❌ Gabim gjatë fshirjes!",
    confirmDelete:     "Jeni i sigurt që doni të fshini këtë makinë?",
    uploading:         (p) => `Duke ngarkuar: ${p}%`,
    perDay:            "/ ditë",
    codeLabel:         "Kodi juaj i Konfirmimit",
    codeSub:           "Ruaje këtë kod për të ndjekur rezervimin ose dërgoje në WhatsApp.",
    trackSearching:    "⏳ Duke kërkuar...",
    trackNotFound:     (c) => `❌ Kodi <strong>${esc(c)}</strong> nuk u gjet.`,
    trackNoCode:       "⚠️ Vendos kodin e rezervimit.",
    trackErrSearch:    "❌ Gabim gjatë kërkimit.",
    statusLabels:      { car: "Makina", dates: "Datat", days: "Ditë", total: "Totali", status: "Statusi" },
    statusText:        { pending: "Në pritje", confirmed: "Konfirmuar", cancelled: "Anuluar" },
    langBtn:           "🇬🇧 EN",
  },
  en: {
    navHome:           "🏠 Home",
    navCars:           "🚗 Car Gallery",
    navAbout:          "ℹ️ About Us",
    dockHome:          "Home",
    dockCars:          "Cars",
    dockAbout:         "About",
    loading:           "⌛ Loading cars, please wait...",
    loadError:         "❌ Error loading cars.",
    noCars:            "No cars yet.",
    noResults:         "No car found for",
    carWord:           "car",
    carsWord:          "cars",
    reserveBtn:        "🚗 Reserve Now",
    unavailableBadge:  "⛔ Unavailable",
    availPill:         "🟢 Available",
    unavailPill:       "🔴 Unavailable",
    availBtn:          "🟢 Available",
    unavailBtn:        "🔴 Unavailable",
    editPriceBtn:      "✏️ Edit",
    deleteBtn:         "🗑️ Delete",
    totalLabel:        "Total:",
    daysLabel:         "Days:",
    confirmBtn:        "✅ Confirm Booking",
    sendingBtn:        "⏳ Sending...",
    sentBtn:           "✅ Booking sent!",
    closeBtn:          "Close",
    copyCodeBtn:       "📋 Copy Code",
    waConfirmBtn:      "💬 Send via WhatsApp",
    toastReserved:     (c) => `✅ Reserved! Code: ${c}`,
    toastCopied:       "🔗 Link copied!",
    toastCodeCopied:   "📋 Code copied!",
    toastDeleted:      "🗑️ Car deleted!",
    toastAdded:        (n) => `✅ Car "${n}" added!`,
    toastFillAll:      "⚠️ Please fill all fields!",
    toastAcceptTerms:  "⚠️ Please accept the Rental Terms!",
    toastBadDates:     "⚠️ Invalid dates!",
    bookedLoading:     "⏳ Checking available dates...",
    bookedNone:        "✅ This car is available for all upcoming dates!",
    bookedTitle:       "📅 Already booked dates:",
    docReminder:       "🪪 To prepare your rental contract and car handover, please send a photo of your ID/Passport + Driving Licence on WhatsApp (and your live location if you requested delivery).",
    toastUploadErr:    "❌ Upload error!",
    toastSaveErr:      "❌ Send error. Try again.",
    toastUnauth:       "❌ Not authorized!",
    toastDoubleBooked: "❌ This car is already booked for those dates! Pick other dates.",
    toastDelErr:       "❌ Delete error!",
    confirmDelete:     "Are you sure you want to delete this car?",
    uploading:         (p) => `Uploading: ${p}%`,
    perDay:            "/ day",
    codeLabel:         "Your Confirmation Code",
    codeSub:           "Save this code to track your booking or send it on WhatsApp.",
    trackSearching:    "⏳ Searching...",
    trackNotFound:     (c) => `❌ Code <strong>${esc(c)}</strong> not found.`,
    trackNoCode:       "⚠️ Please enter your booking code.",
    trackErrSearch:    "❌ Search error.",
    statusLabels:      { car: "Car", dates: "Dates", days: "Days", total: "Total", status: "Status" },
    statusText:        { pending: "Pending", confirmed: "Confirmed", cancelled: "Cancelled" },
    langBtn:           "🇦🇱 AL",
  }
};

let lang = localStorage.getItem('mmq_lang') || 'al';
if (!STRINGS[lang]) lang = 'al';
let S = STRINGS[lang];

// ─────────────────────────────────────────────────────────────
//  3. HELPERS
// ─────────────────────────────────────────────────────────────
function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function setText(id, v) { const e = document.getElementById(id); if (e) e.textContent = v; }
function setVal(id, v)  { const e = document.getElementById(id); if (e) e.value       = v; }

let toastTimer = null;
function showToast(msg) {
  const t = document.getElementById('custom-toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3400);
}

function orderStatusKey(s) {
  const v = String(s || '').toLowerCase();
  if (v.includes('konfirm') || v.includes('confirm')) return 'confirmed';
  if (v.includes('anul') || v.includes('cancel'))     return 'cancelled';
  return 'pending';
}

function translateSpec(type, raw) {
  const val = String(raw || '').trim();
  if (!val) return '';
  const low = val.toLowerCase();

  if (type === 'transmission') {
    if (low === 'automatik' || low === 'automatic') return lang === 'en' ? 'Automatic' : 'Automatik';
    if (low === 'manual') return 'Manual';
    return val;
  }

  if (type === 'fuel') {
    if (low === 'naftë' || low === 'nafte' || low === 'diesel') return lang === 'en' ? 'Diesel' : 'Naftë';
    if (low === 'benzinë' || low === 'benzine' || low === 'petrol' || low === 'gasoline') return lang === 'en' ? 'Petrol' : 'Benzinë';
    if (low === 'hibrid' || low === 'hybrid') return lang === 'en' ? 'Hybrid' : 'Hibrid';
    if (low === 'elektrik' || low === 'electric') return lang === 'en' ? 'Electric' : 'Elektrik';
    if (low.includes('gaz') || low.includes('lpg')) return lang === 'en' ? 'LPG / Petrol' : 'Gaz / Benzinë';
    return val;
  }

  if (type === 'seats') {
    if (lang === 'en') return val.replace(/\bvende\b/gi, 'seats');
    return val.replace(/\bseats\b/gi, 'vende');
  }

  return val;
}

function nextDayISO(isoDate) {
  const d = new Date(isoDate + 'T00:00:00');
  if (isNaN(d.getTime())) return '';
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

// ─────────────────────────────────────────────────────────────
//  4. LANGUAGE SYSTEM
// ─────────────────────────────────────────────────────────────
function applyLanguage() {
  S = STRINGS[lang];
  localStorage.setItem('mmq_lang', lang);
  document.documentElement.lang = lang === 'al' ? 'sq' : 'en';

  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.textContent = S.langBtn;
  });

  document.querySelectorAll('[data-al]').forEach(el => {
    el.textContent = lang === 'al' ? el.dataset.al : (el.dataset.en || el.dataset.al);
  });

  document.querySelectorAll('[data-placeholder-al]').forEach(el => {
    el.placeholder = lang === 'al' ? el.dataset.placeholderAl : (el.dataset.placeholderEn || el.dataset.placeholderAl);
  });

  document.querySelectorAll('[data-key]').forEach(el => {
    const v = S[el.dataset.key];
    if (typeof v === 'string') el.textContent = v;
  });

  // Update page title by language
  if (document.getElementById('carGallery')) {
    document.title = lang === 'en' ? 'Car Gallery — MakinaMeQera' : 'Galeria e Makinave — MakinaMeQera';
  } else if (document.querySelector('.about-main')) {
    document.title = lang === 'en' ? 'About Us — MakinaMeQera' : 'Rreth Nesh — MakinaMeQera';
  } else if (document.getElementById('featuredCars')) {
    document.title = lang === 'en' ? 'MakinaMeQera — Rent-a-Car Albania' : 'Makina me Qera — Home';
  }

  // Re-translate dynamic tracking result, modal texts, and car cards
  renderTrackResult();
  updateAddressVisibility();
  calcDays();
  if (lastConfirmCode) {
    setText('codeLabelText', S.codeLabel);
    setText('codeSubText', S.codeSub);
    setText('docReminderNote', S.docReminder);
    setText('copyCodeBtn', S.copyCodeBtn);
    setText('waClientConfirm', S.waConfirmBtn);
  }

  if (allCars.length > 0 && document.getElementById('carGallery')) {
    renderGallery();
  }
  if (allCars.length > 0 && document.getElementById('featuredCars')) {
    renderFeaturedCars();
  }
}

window.toggleLang = function() {
  lang = lang === 'al' ? 'en' : 'al';
  applyLanguage();
  document.dispatchEvent(new CustomEvent('mmq:lang', { detail: lang }));
};

// ─────────────────────────────────────────────────────────────
//  5. NAVIGATION DRAWER & SECRET LOGO
// ─────────────────────────────────────────────────────────────
function closeDrawer() {
  document.getElementById('hamburgerBtn')?.classList.remove('open');
  document.getElementById('navDrawer')?.classList.remove('open');
  document.getElementById('drawerOverlay')?.classList.remove('open');
}

function initHamburger() {
  const btn     = document.getElementById('hamburgerBtn');
  const drawer  = document.getElementById('navDrawer');
  const overlay = document.getElementById('drawerOverlay');
  if (!btn) return;

  const toggle = () => {
    btn.classList.toggle('open');
    drawer?.classList.toggle('open');
    overlay?.classList.toggle('open');
  };
  btn.addEventListener('click', toggle);
  overlay?.addEventListener('click', closeDrawer);
  drawer?.querySelectorAll('a').forEach(a => a.addEventListener('click', closeDrawer));
}

function initSecretLogo() {
  const logo = document.getElementById('secretLogo');
  if (!logo) return;
  let clicks = 0, timer;
  logo.addEventListener('click', () => {
    if (currentUser) return;
    clicks++;
    clearTimeout(timer);
    timer = setTimeout(() => { clicks = 0; }, 1200);
    if (clicks >= 5) {
      clicks = 0;
      window.location.href = 'hyrje.html';
    }
  });
}

// ─────────────────────────────────────────────────────────────
//  6. AUTH STATE
// ─────────────────────────────────────────────────────────────
let currentUser = null;
let allCars     = [];
let allOrders   = [];

onAuthStateChanged(auth, user => {
  const changed = Boolean(currentUser) !== Boolean(user);
  currentUser = user;

  const dash = document.getElementById('adminDashboard');
  const emailBadge = document.getElementById('adminEmailBadge');

  if (user) {
    if (dash) {
      dash.style.display = 'block';
      document.body.classList.add('admin-mode');
    }
    if (emailBadge) emailBadge.textContent = user.email || 'Admin';
    loadOrders();
    loadAnalytics();
  } else {
    if (dash) dash.style.display = 'none';
    document.body.classList.remove('admin-mode');
  }

  updateDashboardKPIs();

  // Re-render gallery so admin buttons appear and Reserve button is hidden for admin
  if (changed && allCars.length > 0 && document.getElementById('carGallery')) {
    renderGallery();
  }
});

window.setDashTab = function(tabName) {
  document.querySelectorAll('.dash-tab[data-tab]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });
  document.querySelectorAll('.dash-panel[data-panel]').forEach(panel => {
    panel.classList.toggle('active', panel.dataset.panel === tabName);
  });
  const fleet = document.getElementById('fleetSection');
  if (fleet) {
    fleet.classList.toggle('admin-fleet-active', tabName === 'fleet');
  }
};

function updateDashboardKPIs() {
  const availCars = allCars.filter(c => c.unavailable !== true).length;
  setText('kpiCars', `${availCars} / ${allCars.length}`);
  const nPend = allOrders.filter(o => orderStatusKey(o.status) === 'pending').length;
  const nConf = allOrders.filter(o => orderStatusKey(o.status) === 'confirmed').length;
  const rev   = allOrders
    .filter(o => orderStatusKey(o.status) === 'confirmed')
    .reduce((sum, o) => sum + (Number(o.totali) || 0), 0);
  setText('kpiPending', String(nPend));
  setText('kpiConfirmed', String(nConf));
  setText('kpiRevenue', `€${rev}`);
}

document.getElementById('logoutBtn')?.addEventListener('click', async () => {
  try {
    await signOut(auth);
    showToast(lang === 'al' ? '👋 Dolët nga llogaria.' : '👋 Signed out.');
  } catch (_) {}
});

// ─────────────────────────────────────────────────────────────
//  7. LOAD & RENDER CARS (with Search + Filter + Sort)
// ─────────────────────────────────────────────────────────────
let galleryFilter = 'all';     // 'all' | 'available'
let gallerySort   = 'newest';  // 'newest' | 'price-asc' | 'price-desc'
let searchTerm    = '';

async function loadCars() {
  const gallery  = document.getElementById('carGallery');
  const featured = document.getElementById('featuredCars');
  if (!gallery && !featured) return;

  if (gallery)  gallery.innerHTML  = `<p class="gallery-msg">${S.loading}</p>`;
  if (featured) featured.innerHTML = `<p class="gallery-msg">${S.loading}</p>`;

  try {
    let snap;
    try {
      snap = await getDocs(query(collection(db, 'cars'), orderBy('timestamp', 'desc')));
    } catch (_) {
      snap = await getDocs(collection(db, 'cars'));
    }

    allCars = [];
    snap.forEach(docSnap => {
      allCars.push({ id: docSnap.id, ...docSnap.data() });
    });

    if (featured) {
      renderFeaturedCars();
    }

    if (!gallery) return;

    // Apply URL params (?search=... or ?car=...)
    const params    = new URLSearchParams(window.location.search);
    const urlSearch = params.get('search');
    const urlCarId  = params.get('car');

    if (urlSearch) {
      searchTerm = urlSearch.trim();
      const si = document.getElementById('searchInput');
      if (si) si.value = searchTerm;
    }

    renderGallery();
    updateDashboardKPIs();

    // Highlight & scroll to shared car (?car=ID)
    if (urlCarId) {
      const targetCard = gallery.querySelector(`.carCard[data-id="${CSS.escape(urlCarId)}"]`);
      if (targetCard) {
        setTimeout(() => {
          targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
          targetCard.classList.add('highlight-car');
          setTimeout(() => targetCard.classList.remove('highlight-car'), 3200);
        }, 120);
      }
    }
  } catch (err) {
    console.error('loadCars:', err);
    gallery.innerHTML = `<p class="gallery-msg" style="color:var(--danger)">${S.loadError}</p>`;
  }
}

function getCarPrice(car) {
  return Number(car.price ?? car.cmimi ?? 0) || 0;
}

function getCarName(car) {
  return String(car.name || car.emri || '—');
}

function renderGallery() {
  const gallery   = document.getElementById('carGallery');
  const noResults = document.getElementById('noResults');
  const termSpan  = document.getElementById('searchTerm');
  if (!gallery) return;

  if (allCars.length === 0) {
    gallery.innerHTML = `<p class="gallery-msg">${S.noCars}</p>`;
    updateCount(0);
    if (noResults) noResults.style.display = 'none';
    return;
  }

  const words = searchTerm.toLowerCase().trim().split(/\s+/).filter(Boolean);

  let filtered = allCars.filter(car => {
    if (galleryFilter === 'available' && car.unavailable === true) return false;
    if (words.length > 0) {
      const hay = `${getCarName(car)} ${car.transmission || ''} ${translateSpec('transmission', car.transmission)} ${car.fuel || ''} ${translateSpec('fuel', car.fuel)} ${car.seats || ''} ${translateSpec('seats', car.seats)}`.toLowerCase();
      if (!words.every(w => hay.includes(w))) return false;
    }
    return true;
  });

  if (gallerySort === 'price-asc') {
    filtered = [...filtered].sort((a, b) => getCarPrice(a) - getCarPrice(b));
  } else if (gallerySort === 'price-desc') {
    filtered = [...filtered].sort((a, b) => getCarPrice(b) - getCarPrice(a));
  }

  gallery.innerHTML = '';
  filtered.forEach((car, idx) => {
    const card = buildCarCard(car);
    card.style.animationDelay = `${Math.min(idx * 55, 380)}ms`;
    gallery.appendChild(card);
  });

  updateCount(filtered.length);

  if (noResults) {
    const showEmpty = filtered.length === 0;
    noResults.style.display = showEmpty ? 'block' : 'none';
    if (termSpan) termSpan.textContent = searchTerm || (galleryFilter === 'available' ? (lang === 'al' ? 'të disponueshme' : 'available') : '');
  }
}

function updateCount(n) {
  const el = document.getElementById('carCount');
  if (el) el.textContent = `${n} ${n === 1 ? S.carWord : S.carsWord}`;
}

window.setGalleryFilter = function(f) {
  galleryFilter = f;
  document.querySelectorAll('.filter-pill[data-gfilter]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.gfilter === f);
  });
  renderGallery();
};

window.setGallerySort = function(val) {
  gallerySort = val || 'newest';
  renderGallery();
};

// ─────────────────────────────────────────────────────────────
//  8. BUILD CAR CARD (XSS-safe, no inline quote injection)
// ─────────────────────────────────────────────────────────────
function buildCarCard(car) {
  const carName  = getCarName(car);
  const carPrice = getCarPrice(car);
  const images   = Array.isArray(car.images) ? car.images : (car.image ? [car.image] : []);
  const unavailable = car.unavailable === true;

  const card = document.createElement('article');
  card.className    = 'carCard';
  card.dataset.id   = car.id;
  card.dataset.name = carName.toLowerCase();

  // Slider HTML
  let sliderHtml = '';
  if (images.length > 0) {
    let isNew = false;
    if (car.timestamp && typeof car.timestamp.toDate === 'function') {
      try { isNew = (Date.now() - car.timestamp.toDate().getTime()) < 259200000; } catch (_) {}
    }

    const imgsHtml = images.map((src, i) => `
      <img src="${esc(src)}"
           class="carImg${i === 0 ? ' active' : ''}"
           data-index="${i}"
           alt="${esc(carName)} ${i + 1}"
           loading="lazy">
    `).join('');

    const navHtml = images.length > 1 ? `
      <button type="button" class="prev" aria-label="Previous">&#8249;</button>
      <button type="button" class="next" aria-label="Next">&#8250;</button>
      <div class="dots-container">
        ${images.map((_, i) => `<div class="dot${i === 0 ? ' active' : ''}" data-dot="${i}"></div>`).join('')}
      </div>
    ` : '';

    sliderHtml = `
      <div class="slider" id="slider-${esc(car.id)}">
        <button type="button" class="share-btn" title="Share" aria-label="Share">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3">
            <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
          </svg>
        </button>
        ${isNew ? '<span class="new-badge">NEW</span>' : ''}
        ${imgsHtml}
        ${navHtml}
      </div>`;
  } else {
    sliderHtml = `
      <div class="slider" style="display:flex;align-items:center;justify-content:center;">
        <span style="font-size:3rem;">🚗</span>
      </div>`;
  }

  // Optional specs chips (localized AL / EN)
  const specItems = [];
  if (car.transmission) specItems.push(`⚙️ ${esc(translateSpec('transmission', car.transmission))}`);
  if (car.fuel)         specItems.push(`⛽ ${esc(translateSpec('fuel', car.fuel))}`);
  if (car.seats)        specItems.push(`💺 ${esc(translateSpec('seats', car.seats))}`);
  const specsHtml = specItems.length
    ? `<div class="car-specs">${specItems.map(s => `<span class="spec-chip">${s}</span>`).join('')}</div>`
    : '';

  // Admin controls (NO Reserve button when logged in as admin!)
  const adminHtml = currentUser ? `
    <div class="admin-controls">
      <button type="button" class="adm-btn adm-toggle ${unavailable ? 'unavail' : 'avail'}" data-action="toggle">
        ${unavailable ? S.unavailBtn : S.availBtn}
      </button>
      <button type="button" class="adm-btn adm-edit" data-action="edit">${S.editPriceBtn}</button>
      <button type="button" class="adm-btn adm-delete" data-action="delete">${S.deleteBtn}</button>
    </div>` : '';

  const actionHtml = currentUser
    ? ''
    : (unavailable
        ? `<div class="unavail-badge">${S.unavailableBadge}</div>`
        : `<button type="button" class="reserve-btn">${S.reserveBtn}</button>`);

  const statusPill = `<span class="status-dot-pill ${unavailable ? 'unavail' : 'avail'}">${unavailable ? S.unavailPill : S.availPill}</span>`;

  card.innerHTML = `
    ${sliderHtml}
    <div class="card-body ${unavailable ? 'card-unavail' : ''}">
      <div class="card-title-row">
        <h3>${esc(carName)}</h3>
        ${statusPill}
      </div>
      <div class="price-tag">€${carPrice} <span>${S.perDay}</span></div>
      ${specsHtml}
      ${adminHtml}
      ${actionHtml}
    </div>`;

  // Wire safe event listeners
  const sliderEl = card.querySelector('.slider');
  if (sliderEl) {
    sliderEl.querySelector('.share-btn')?.addEventListener('click', e => {
      e.stopPropagation();
      window.shareCar(car.id, carName);
    });
    sliderEl.querySelector('.prev')?.addEventListener('click', e => {
      e.stopPropagation();
      slideSlider(sliderEl, -1);
    });
    sliderEl.querySelector('.next')?.addEventListener('click', e => {
      e.stopPropagation();
      slideSlider(sliderEl, 1);
    });
    sliderEl.querySelectorAll('.dot').forEach(dot => {
      dot.addEventListener('click', e => {
        e.stopPropagation();
        goToSliderIndex(sliderEl, Number(dot.dataset.dot));
      });
    });
    sliderEl.querySelectorAll('.carImg').forEach(img => {
      img.addEventListener('click', () => {
        window.openImageModal(car.id, Number(img.dataset.index));
      });
    });
    if (images.length > 1) addSwipe(sliderEl);
  }

  card.querySelector('.reserve-btn')?.addEventListener('click', () => {
    window.openModal(car.id, carName, carPrice);
  });

  if (currentUser) {
    card.querySelector('[data-action="toggle"]')?.addEventListener('click', () => window.toggleAvail(car.id, unavailable));
    card.querySelector('[data-action="edit"]')?.addEventListener('click', () => window.openEditCarModal(car.id));
    card.querySelector('[data-action="delete"]')?.addEventListener('click', () => window.deleteCar(car.id));
  }

  return card;
}

function slideSlider(sliderEl, dir) {
  const imgs = sliderEl.querySelectorAll('.carImg');
  if (imgs.length < 2) return;
  const dots = sliderEl.querySelectorAll('.dot');
  let cur = [...imgs].findIndex(i => i.classList.contains('active'));
  if (cur < 0) cur = 0;
  imgs[cur].classList.remove('active');
  dots[cur]?.classList.remove('active');
  cur = (cur + dir + imgs.length) % imgs.length;
  imgs[cur].classList.add('active');
  dots[cur]?.classList.add('active');
}

function goToSliderIndex(sliderEl, idx) {
  const imgs = sliderEl.querySelectorAll('.carImg');
  const dots = sliderEl.querySelectorAll('.dot');
  imgs.forEach((img, i) => {
    img.classList.toggle('active', i === idx);
    dots[i]?.classList.toggle('active', i === idx);
  });
}

function addSwipe(sliderEl) {
  let sx = 0;
  sliderEl.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  sliderEl.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 40) slideSlider(sliderEl, dx < 0 ? 1 : -1);
  });
}

// ─────────────────────────────────────────────────────────────
//  9. SEARCH BAR WIRING
// ─────────────────────────────────────────────────────────────
function initSearch() {
  const si  = document.getElementById('searchInput');
  const btn = document.getElementById('searchBtn');
  if (!si) return;

  const onCarsPage = !!document.getElementById('carGallery');

  if (onCarsPage) {
    si.addEventListener('input', () => {
      searchTerm = si.value;
      renderGallery();
    });
  }

  function doSearch() {
    const val = si.value.trim();
    if (onCarsPage) {
      searchTerm = val;
      renderGallery();
    } else {
      window.location.href = val
        ? `cars.html?search=${encodeURIComponent(val)}`
        : 'cars.html';
    }
  }

  si.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(); });
  btn?.addEventListener('click', doSearch);
}

// ─────────────────────────────────────────────────────────────
//  10. LIGHTBOX (PC arrows + keyboard + mobile swipe)
// ─────────────────────────────────────────────────────────────
let lightboxCar = null;
let lightboxIdx = 0;

function getLightboxImages() {
  if (!lightboxCar) return [];
  return Array.isArray(lightboxCar.images) ? lightboxCar.images : (lightboxCar.image ? [lightboxCar.image] : []);
}

window.openImageModal = function(carId, idx) {
  lightboxCar = allCars.find(c => c.id === carId) || null;
  if (!lightboxCar) return;
  lightboxIdx = idx || 0;
  renderLightbox();
  const m = document.getElementById('imageModal');
  if (m) { m.style.display = 'flex'; document.body.style.overflow = 'hidden'; }
};

function renderLightbox() {
  const imgs = getLightboxImages();
  const mi = document.getElementById('modalImg');
  if (mi) mi.src = imgs[lightboxIdx] || '';

  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');
  const showNav = imgs.length > 1 ? 'flex' : 'none';
  if (prevBtn) prevBtn.style.display = showNav;
  if (nextBtn) nextBtn.style.display = showNav;

  const dc = document.getElementById('modalDotsContainer');
  if (dc) {
    dc.innerHTML = '';
    imgs.forEach((_, i) => {
      const dot = document.createElement('div');
      dot.className = `modal-dot${i === lightboxIdx ? ' active' : ''}`;
      dot.addEventListener('click', () => { lightboxIdx = i; renderLightbox(); });
      dc.appendChild(dot);
    });
  }
}

window.lightboxStep = function(dir) {
  const imgs = getLightboxImages();
  if (imgs.length < 2) return;
  lightboxIdx = (lightboxIdx + dir + imgs.length) % imgs.length;
  renderLightbox();
};

window.closeImageModal = function() {
  const m = document.getElementById('imageModal');
  if (m) m.style.display = 'none';
  document.body.style.overflow = '';
  lightboxCar = null;
};

function initModalsAndKeys() {
  // Lightbox backdrop click & swipe
  const imgModal = document.getElementById('imageModal');
  imgModal?.addEventListener('click', e => {
    if (e.target === imgModal) window.closeImageModal();
  });

  const lbc = document.querySelector('.image-modal-content');
  if (lbc) {
    let sx = 0;
    lbc.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    lbc.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) window.lightboxStep(dx < 0 ? 1 : -1);
    });
  }

  // Reservation modal backdrop click
  const resModal = document.getElementById('reservationModal');
  resModal?.addEventListener('click', e => {
    if (e.target === resModal) closeModal();
  });
  document.getElementById('closeModal')?.addEventListener('click', closeModal);

  // Edit car modal & Contract modal backdrop click
  const editModal = document.getElementById('editCarModal');
  editModal?.addEventListener('click', e => {
    if (e.target === editModal) window.closeEditCarModal();
  });
  const contractModal = document.getElementById('contractModal');
  contractModal?.addEventListener('click', e => {
    if (e.target === contractModal) window.closeContractModal();
  });

  // Global keyboard shortcuts
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeModal();
      window.closeEditCarModal();
      window.closeContractModal();
      window.closeImageModal();
      closeDrawer();
    } else if (lightboxCar && e.key === 'ArrowRight') {
      window.lightboxStep(1);
    } else if (lightboxCar && e.key === 'ArrowLeft') {
      window.lightboxStep(-1);
    }
  });
}

// ─────────────────────────────────────────────────────────────
//  11. RESERVATION MODAL
// ─────────────────────────────────────────────────────────────
let selId = null, selName = '', selPrice = 0, lastConfirmCode = '';

async function loadBookedDatesForCar(carId) {
  const box = document.getElementById('bookedDatesNotice');
  if (!box) return;
  box.className = 'booked-dates-box';
  box.textContent = S.bookedLoading;

  const today = new Date().toISOString().split('T')[0];
  const ranges = [];
  const collect = (snap) => {
    snap.forEach(d => {
      const o = d.data();
      if (orderStatusKey(o.status) === 'cancelled') return;
      if (o.nisja && o.kthimi && o.kthimi >= today) {
        const key = `${o.nisja}|${o.kthimi}`;
        if (!ranges.some(r => r.key === key)) ranges.push({ key, nisja: o.nisja, kthimi: o.kthimi });
      }
    });
  };

  try {
    collect(await getDocs(query(collection(db, 'bookings_public'), where('carId', '==', carId))));
  } catch (_) {}
  if (ranges.length === 0) {
    try {
      collect(await getDocs(query(collection(db, 'orders'), where('carId', '==', carId))));
    } catch (_) {}
  }

  if (ranges.length === 0) {
    box.className = 'booked-dates-box all-free';
    box.textContent = S.bookedNone;
    return;
  }

  ranges.sort((a, b) => a.nisja.localeCompare(b.nisja));
  box.className = 'booked-dates-box has-bookings';
  box.innerHTML = `<strong>${S.bookedTitle}</strong><div class="booked-pill-list">${ranges
    .map(r => `<span class="booked-pill">${esc(r.nisja)} → ${esc(r.kthimi)}</span>`)
    .join('')}</div>`;
}

function updateAddressVisibility() {
  const loc = document.getElementById('pickupLocation')?.value || '';
  const wrap = document.getElementById('customAddressWrap');
  const inp  = document.getElementById('customAddress');
  if (!wrap) return;
  const needsExtra = loc.includes('Adresë') || loc.includes('Rinas');
  wrap.style.display = needsExtra ? 'flex' : 'none';
  if (inp) {
    if (loc.includes('Rinas')) {
      inp.placeholder = lang === 'al' ? 'Nr. i fluturimit (opsionale, psh. W4 3812)' : 'Flight number (optional, e.g. W4 3812)';
    } else {
      inp.placeholder = lang === 'al' ? 'Shkruaj hotelin, rrugën ose zonën e dorëzimit' : 'Enter hotel name, street, or delivery area';
    }
  }
}

window.openModal = function(carId, carName, price) {
  selId = carId;
  selName = carName;
  selPrice = Number(price) || 0;
  lastConfirmCode = '';

  const today = new Date().toISOString().split('T')[0];
  setText('modalCarName', carName);
  setText('totalPrice', `${S.totalLabel} €0`);
  setText('calculatedDays', '0');
  setVal('fullName', '');
  setVal('clientPhone', '');
  setVal('startDate', '');
  setVal('endDate', '');
  setVal('pickupTime', '10:00');
  setVal('pickupLocation', 'Zyra jonë (Falas)');
  setVal('customAddress', '');
  setVal('paymentMethod', 'Cash në dorëzim');
  const termsEl = document.getElementById('acceptTerms');
  if (termsEl) termsEl.checked = false;
  updateAddressVisibility();

  const startEl = document.getElementById('startDate');
  const endEl   = document.getElementById('endDate');
  if (startEl) startEl.min = today;
  if (endEl)   endEl.min   = today;

  const cb = document.getElementById('confirmCodeBox');
  if (cb) cb.style.display = 'none';

  const btn = document.getElementById('confirmOrder');
  if (btn) {
    btn.style.display = 'block';
    btn.disabled = false;
    btn.textContent = S.confirmBtn;
  }
  const closeDoneBtn = document.getElementById('closeAfterBooking');
  if (closeDoneBtn) closeDoneBtn.style.display = 'none';

  const m = document.getElementById('reservationModal');
  if (m) { m.style.display = 'flex'; document.body.style.overflow = 'hidden'; }

  trackEvent('reserveClicks');
  loadBookedDatesForCar(carId);
};

function closeModal() {
  const m = document.getElementById('reservationModal');
  if (m && m.style.display !== 'none') {
    m.style.display = 'none';
    document.body.style.overflow = '';
  }
}
window.closeReservationModal = closeModal;

function initDatePickers() {
  const startEl = document.getElementById('startDate');
  const endEl   = document.getElementById('endDate');
  if (!startEl || !endEl) return;

  startEl.addEventListener('change', () => {
    if (startEl.value) {
      const minEnd = nextDayISO(startEl.value);
      endEl.min = minEnd;
      if (endEl.value && endEl.value <= startEl.value) {
        endEl.value = minEnd;
      }
    }
    calcDays();
  });
  endEl.addEventListener('change', calcDays);
}

function calcDays() {
  const s = document.getElementById('startDate')?.value;
  const e = document.getElementById('endDate')?.value;
  if (!s || !e) {
    setText('calculatedDays', '0');
    setText('totalPrice', `${S.totalLabel} €0`);
    return;
  }
  const d = Math.round((new Date(e + 'T00:00:00') - new Date(s + 'T00:00:00')) / 86400000);
  setText('calculatedDays', d > 0 ? String(d) : '0');
  setText('totalPrice', `${S.totalLabel} €${d > 0 ? d * selPrice : 0}`);
}

function generateConfirmCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'RENT-';
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

window.copyConfirmCode = function() {
  if (!lastConfirmCode) return;
  navigator.clipboard?.writeText(lastConfirmCode)
    .then(() => showToast(S.toastCodeCopied))
    .catch(() => showToast(lastConfirmCode));
};

// ─────────────────────────────────────────────────────────────
//  12. SUBMIT RESERVATION (with privacy-safe bookings_public sync)
// ─────────────────────────────────────────────────────────────
async function hasDateClash(carId, nisja, kthimi) {
  const checkSnap = (snap) => {
    let clash = false;
    snap.forEach(d => {
      const o = d.data();
      if (orderStatusKey(o.status) === 'cancelled') return;
      if (o.nisja && o.kthimi && nisja < o.kthimi && kthimi > o.nisja) clash = true;
    });
    return clash;
  };

  // 1. Try privacy-safe public bookings collection first
  try {
    const pubSnap = await getDocs(query(collection(db, 'bookings_public'), where('carId', '==', carId)));
    if (checkSnap(pubSnap)) return true;
  } catch (_) {}

  // 2. Backwards-compatible fallback to orders (if rules still allow it)
  try {
    const ordSnap = await getDocs(query(collection(db, 'orders'), where('carId', '==', carId)));
    if (checkSnap(ordSnap)) return true;
  } catch (_) {}

  return false;
}

window.procesiRezervimit = async function() {
  const emri     = document.getElementById('fullName')?.value.trim();
  const telefoni = document.getElementById('clientPhone')?.value.trim();
  const nisja    = document.getElementById('startDate')?.value;
  const kthimi   = document.getElementById('endDate')?.value;
  const ora      = document.getElementById('pickupTime')?.value || '10:00';
  const vendi    = document.getElementById('pickupLocation')?.value || 'Zyra jonë (Falas)';
  const adresa   = document.getElementById('customAddress')?.value.trim() || '';
  const pagesa   = document.getElementById('paymentMethod')?.value || 'Cash në dorëzim';
  const termsOk  = document.getElementById('acceptTerms')?.checked ?? true;

  if (!emri || !telefoni || !nisja || !kthimi) { showToast(S.toastFillAll); return; }
  if (vendi.includes('Adresë') && !adresa) { showToast(S.toastFillAll); return; }
  if (!termsOk) { showToast(S.toastAcceptTerms); return; }

  const dite = Math.round((new Date(kthimi + 'T00:00:00') - new Date(nisja + 'T00:00:00')) / 86400000);
  if (dite <= 0) { showToast(S.toastBadDates); return; }

  const totali      = dite * selPrice;
  const confirmCode = generateConfirmCode();

  const btn = document.getElementById('confirmOrder');
  if (btn) { btn.disabled = true; btn.textContent = S.sendingBtn; }

  if (await hasDateClash(selId, nisja, kthimi)) {
    showToast(S.toastDoubleBooked);
    if (btn) { btn.disabled = false; btn.textContent = S.confirmBtn; }
    return;
  }

  try {
    // 1. Save full private booking in 'orders' (including time, delivery location, payment method)
    await addDoc(collection(db, 'orders'), {
      carId: selId,
      makina: selName,
      cmimi: selPrice,
      emri,
      telefoni,
      nisja,
      kthimi,
      ora,
      vendi,
      adresa,
      pagesa,
      dite,
      totali,
      confirmCode,
      status: 'në pritje',
      timestamp: serverTimestamp()
    });

    // 2. Save privacy-safe public tracking/availability doc (no phone, name, or address)
    try {
      await setDoc(doc(db, 'bookings_public', confirmCode), {
        carId: selId,
        makina: selName,
        nisja,
        kthimi,
        dite,
        totali,
        confirmCode,
        status: 'në pritje',
        timestamp: serverTimestamp()
      });
    } catch (_) {}

    lastConfirmCode = confirmCode;

    // Update Confirmation UI
    const cb = document.getElementById('confirmCodeBox');
    setText('confirmCodeDisplay', confirmCode);
    setText('codeLabelText', S.codeLabel);
    setText('codeSubText', S.codeSub);
    setText('docReminderNote', S.docReminder);
    setText('copyCodeBtn', S.copyCodeBtn);

    const locText = adresa ? `${vendi} (${adresa})` : vendi;
    const waBtn = document.getElementById('waClientConfirm');
    if (waBtn) {
      const waMsg = lang === 'al'
        ? `Përshëndetje MakinaMeQera! Sapo bëra një rezervim:\n` +
          `🚗 Makina: ${selName}\n` +
          `📅 Datat: ${nisja} (${ora}) → ${kthimi} (${dite} ditë)\n` +
          `📍 Marrja: ${locText}\n` +
          `💳 Pagesa: ${pagesa}\n` +
          `💰 Totali: €${totali}\n` +
          `🔑 Kodi: ${confirmCode}\n` +
          `👤 Emri: ${emri}\n\n` +
          `Bashkëngjitur po dërgoj foton e ID/Pasaportës dhe Patentës për kontratën.`
        : `Hello MakinaMeQera! I just made a booking:\n` +
          `🚗 Car: ${selName}\n` +
          `📅 Dates: ${nisja} (${ora}) → ${kthimi} (${dite} days)\n` +
          `📍 Pickup: ${locText}\n` +
          `💳 Payment: ${pagesa}\n` +
          `💰 Total: €${totali}\n` +
          `🔑 Code: ${confirmCode}\n` +
          `👤 Name: ${emri}\n\n` +
          `Sending my ID/Passport & Driving Licence photos below for the rental contract.`;
      waBtn.href = `https://wa.me/${OWNER_WHATSAPP}?text=${encodeURIComponent(waMsg)}`;
      waBtn.textContent = S.waConfirmBtn;
    }

    if (cb) cb.style.display = 'block';
    if (btn) btn.style.display = 'none';

    const closeDoneBtn = document.getElementById('closeAfterBooking');
    if (closeDoneBtn) {
      closeDoneBtn.textContent = S.closeBtn;
      closeDoneBtn.style.display = 'inline-flex';
    }

    showToast(S.toastReserved(confirmCode));
    trackEvent('bookings');
  } catch (err) {
    console.error('Reservation error:', err);
    showToast(S.toastSaveErr);
    if (btn) { btn.disabled = false; btn.textContent = S.confirmBtn; }
  }
};

// ─────────────────────────────────────────────────────────────
//  13. TRACK ORDER (Privacy-safe + legacy fallback, XSS-safe)
// ─────────────────────────────────────────────────────────────
let lastTrackState = null;

function renderTrackResult(scrollIntoCenter = false) {
  const res = document.getElementById('trackResult');
  if (!res || !lastTrackState) return;

  res.style.display = 'block';

  if (lastTrackState.type === 'noCode') {
    res.className = 'not-found';
    res.textContent = S.trackNoCode;
  } else if (lastTrackState.type === 'searching') {
    res.className = '';
    res.textContent = S.trackSearching;
  } else if (lastTrackState.type === 'notFound') {
    res.className = 'not-found';
    res.innerHTML = S.trackNotFound(lastTrackState.code);
  } else if (lastTrackState.type === 'error') {
    res.className = 'not-found';
    res.textContent = S.trackErrSearch;
  } else if (lastTrackState.type === 'found') {
    const data = lastTrackState.data;
    const code = lastTrackState.code;
    const key = orderStatusKey(data.status);
    const emoji = key === 'confirmed' ? '✅' : key === 'cancelled' ? '❌' : '⏳';
    const statusLabel = S.statusText[key] || esc(data.status || '—');
    const L = S.statusLabels;

    res.className = 'found';
    res.innerHTML = `
      <div>${emoji} <strong>${esc(code)}</strong></div>
      <div>🚗 <strong>${L.car}:</strong> ${esc(data.makina || '—')}</div>
      <div>📅 <strong>${L.dates}:</strong> ${esc(data.nisja || '—')} → ${esc(data.kthimi || '—')}${data.dite ? ` (${esc(data.dite)} ${L.days.toLowerCase()})` : ''}</div>
      <div>💰 <strong>${L.total}:</strong> €${esc(data.totali ?? '—')}</div>
      <div>📌 <strong>${L.status}:</strong> ${esc(statusLabel)}</div>
    `;
  }

  if (scrollIntoCenter) {
    setTimeout(() => {
      res.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  }
}

window.trackOrder = async function() {
  const input = document.getElementById('trackInput');
  const res   = document.getElementById('trackResult');
  if (!input || !res) return;

  const code = input.value.trim().toUpperCase();
  if (!code) {
    lastTrackState = { type: 'noCode' };
    renderTrackResult(true);
    return;
  }

  lastTrackState = { type: 'searching' };
  renderTrackResult(false);

  try {
    let data = null;

    // 1. Direct lookup in privacy-safe 'bookings_public/{code}'
    try {
      const pubDoc = await getDoc(doc(db, 'bookings_public', code));
      if (pubDoc.exists()) data = pubDoc.data();
    } catch (_) {}

    // 2. Fallback to 'orders' for older bookings created before bookings_public
    if (!data) {
      try {
        const snap = await getDocs(query(collection(db, 'orders'), where('confirmCode', '==', code)));
        if (!snap.empty) data = snap.docs[0].data();
      } catch (_) {}
    }

    if (!data) {
      lastTrackState = { type: 'notFound', code };
      renderTrackResult(true);
      return;
    }

    lastTrackState = { type: 'found', code, data };
    renderTrackResult(true);
  } catch (err) {
    console.error('trackOrder:', err);
    lastTrackState = { type: 'error' };
    renderTrackResult(true);
  }
};

document.getElementById('trackInput')?.addEventListener('keydown', e => {
  if (e.key === 'Enter') window.trackOrder();
});

// ─────────────────────────────────────────────────────────────
//  14. ADMIN — ADD / DELETE / TOGGLE / EDIT CAR
//      Kompreson fotot në browser dhe nëse Firebase Storage është
//      i bllokuar (p.sh. HTTP 402 pa billing), i ruan direkt në
//      Firestore 100% falas!
// ─────────────────────────────────────────────────────────────
function compressImage(file, maxWidth = 1000, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Leximi i fotos dështoi'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Formati i fotos nuk mbështetet'));
      img.onload = () => {
        let w = img.width;
        let h = img.height;
        if (w > maxWidth) {
          h = Math.round((h * maxWidth) / w);
          w = maxWidth;
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        canvas.toBlob(
          blob => resolve({ blob, dataUrl }),
          'image/jpeg',
          quality
        );
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

window.addCar = async function() {
  if (!currentUser) { showToast(S.toastUnauth); return; }

  const name         = document.getElementById('carName')?.value.trim();
  const price        = parseFloat(document.getElementById('carPrice')?.value);
  const transmission = document.getElementById('carTransmission')?.value.trim() || '';
  const fuel         = document.getElementById('carFuel')?.value.trim() || '';
  const seats        = document.getElementById('carSeats')?.value.trim() || '';
  const fi           = document.getElementById('carFile');
  const files        = fi?.files;

  if (!name || isNaN(price) || price <= 0 || !files || files.length === 0) {
    showToast(S.toastFillAll);
    return;
  }

  const maxPhotos = Math.min(files.length, 6);
  const pc = document.getElementById('uploadProgressContainer');
  const pb = document.getElementById('uploadProgressBar');
  const pt = document.getElementById('progressText');
  if (pc) pc.style.display = 'block';
  if (pt) pt.style.display = 'block';

  try {
    // 1. Kompreso fotot në klient (shpejt dhe me peshë të vogël)
    const targetWidth   = maxPhotos >= 4 ? 760 : 960;
    const targetQuality = maxPhotos >= 4 ? 0.68 : 0.78;
    const prepared = [];

    for (let i = 0; i < maxPhotos; i++) {
      if (pt) pt.textContent = lang === 'al'
        ? `Duke përpunuar foton ${i + 1}/${maxPhotos}...`
        : `Processing photo ${i + 1}/${maxPhotos}...`;
      if (pb) pb.style.width = `${Math.round(((i + 1) / (maxPhotos * 2)) * 100)}%`;
      prepared.push(await compressImage(files[i], targetWidth, targetQuality));
    }

    // 2. Provo Firebase Storage (me timeout të shpejtë 5s); nëse dështon
    //    (p.sh. HTTP 402 pa billing), përdor direkt data URLs në Firestore (falas).
    let urls = [];
    let storageFailed = storageUnavailable;

    for (let i = 0; i < prepared.length; i++) {
      if (storageFailed) break;
      try {
        const ref  = sRef(storage, `cars/${Date.now()}_${i}.jpg`);
        const task = uploadBytesResumable(ref, prepared[i].blob, { contentType: 'image/jpeg' });
        const url  = await new Promise((resolve, reject) => {
          const timer = setTimeout(() => {
            try { task.cancel(); } catch (_) {}
            reject(new Error('storage/timeout'));
          }, 5500);
          task.on('state_changed',
            s => {
              const p = Math.round((s.bytesTransferred / Math.max(s.totalBytes, 1)) * 100);
              if (pb) pb.style.width = `${50 + Math.round(p / 2)}%`;
              if (pt) pt.textContent = `${S.uploading(p)} (${i + 1}/${prepared.length})`;
            },
            err => { clearTimeout(timer); reject(err); },
            async () => {
              clearTimeout(timer);
              try { resolve(await getDownloadURL(task.snapshot.ref)); }
              catch (e) { reject(e); }
            }
          );
        });
        urls.push(url);
      } catch (storageErr) {
        console.warn('Firebase Storage unavailable, saving compressed images in Firestore:', storageErr?.code || storageErr);
        storageFailed = true;
        storageUnavailable = true;
        urls = [];
      }
    }

    if (storageFailed || urls.length === 0) {
      // Kontrollo limitin 1MB të Firestore; nëse tejkalohet, rikompreso pak më shumë
      let dataUrls = prepared.map(p => p.dataUrl);
      const totalBytes = () => dataUrls.reduce((acc, s) => acc + s.length, 0);
      if (totalBytes() > 820000) {
        dataUrls = [];
        for (let i = 0; i < maxPhotos; i++) {
          const smaller = await compressImage(files[i], 640, 0.58);
          dataUrls.push(smaller.dataUrl);
        }
      }
      urls = dataUrls;
      if (pb) pb.style.width = '90%';
      if (pt) pt.textContent = lang === 'al' ? 'Duke ruajtur makinën...' : 'Saving car...';
    }

    const carDoc = {
      name,
      price,
      images: urls,
      unavailable: false,
      timestamp: serverTimestamp()
    };
    if (transmission) carDoc.transmission = transmission;
    if (fuel)         carDoc.fuel = fuel;
    if (seats)        carDoc.seats = seats;

    await addDoc(collection(db, 'cars'), carDoc);
    if (pb) pb.style.width = '100%';
    showToast(S.toastAdded(name));

    setVal('carName', '');
    setVal('carPrice', '');
    setVal('carTransmission', '');
    setVal('carFuel', '');
    setVal('carSeats', '');
    fi.value = '';
    if (pc) pc.style.display = 'none';
    if (pt) pt.style.display = 'none';
    if (pb) pb.style.width   = '0%';
    await loadCars();
    window.setDashTab('fleet');
  } catch (err) {
    console.error('addCar:', err);
    const code = err?.code ? ` (${err.code})` : '';
    showToast(`${S.toastUploadErr}${code}`);
    if (pc) pc.style.display = 'none';
    if (pt) pt.style.display = 'none';
  }
};

window.deleteCar = async function(carId) {
  if (!currentUser) return;
  if (!confirm(S.confirmDelete)) return;

  const car = allCars.find(c => c.id === carId);
  try {
    await deleteDoc(doc(db, 'cars', carId));

    // Best-effort cleanup of uploaded Storage images
    const imgs = car ? (Array.isArray(car.images) ? car.images : (car.image ? [car.image] : [])) : [];
    for (const url of imgs) {
      if (typeof url === 'string' && url.includes('firebasestorage')) {
        try { await deleteObject(sRef(storage, url)); } catch (_) {}
      }
    }

    showToast(S.toastDeleted);
    await loadCars();
    window.setDashTab('fleet');
  } catch (err) {
    console.error('deleteCar:', err);
    showToast(S.toastDelErr);
  }
};

window.toggleAvail = async function(carId, currentlyUnavailable) {
  if (!currentUser) return;
  const newVal = !currentlyUnavailable;
  const msg = newVal
    ? (lang === 'al' ? 'E shënuar si E PADISPONUESHME' : 'Marked as UNAVAILABLE')
    : (lang === 'al' ? 'E shënuar si E DISPONUESHME'   : 'Marked as AVAILABLE');
  try {
    await updateDoc(doc(db, 'cars', carId), { unavailable: newVal });
    showToast('✅ ' + msg);
    await loadCars();
    window.setDashTab('fleet');
  } catch (err) {
    console.error('toggleAvail:', err);
    showToast('❌ Gabim!');
  }
};

let editingCarId = null;

window.openEditCarModal = function(carId) {
  if (!currentUser) return;
  const car = allCars.find(c => c.id === carId);
  if (!car) return;
  editingCarId = carId;
  setVal('editCarName', getCarName(car));
  setVal('editCarPrice', String(getCarPrice(car)));
  setVal('editCarTransmission', car.transmission || '');
  setVal('editCarFuel', car.fuel || '');
  setVal('editCarSeats', car.seats || '');
  const m = document.getElementById('editCarModal');
  if (m) { m.style.display = 'flex'; document.body.style.overflow = 'hidden'; }
};

window.closeEditCarModal = function() {
  const m = document.getElementById('editCarModal');
  if (m && m.style.display !== 'none') {
    m.style.display = 'none';
    document.body.style.overflow = '';
  }
  editingCarId = null;
};

window.saveCarEdit = async function() {
  if (!currentUser || !editingCarId) return;
  const name         = document.getElementById('editCarName')?.value.trim();
  const price        = parseFloat(document.getElementById('editCarPrice')?.value);
  const transmission = document.getElementById('editCarTransmission')?.value.trim() || '';
  const fuel         = document.getElementById('editCarFuel')?.value.trim() || '';
  const seats        = document.getElementById('editCarSeats')?.value.trim() || '';

  if (!name || isNaN(price) || price <= 0) {
    showToast(lang === 'al' ? '⚠️ Plotëso emrin dhe çmimin e saktë!' : '⚠️ Enter valid name & price!');
    return;
  }

  try {
    await updateDoc(doc(db, 'cars', editingCarId), {
      name,
      price,
      transmission,
      fuel,
      seats
    });
    showToast(lang === 'al' ? '✅ Makina u përditësua!' : '✅ Car updated!');
    window.closeEditCarModal();
    await loadCars();
    window.setDashTab('fleet');
  } catch (err) {
    console.error('saveCarEdit:', err);
    showToast('❌ Gabim gjatë ruajtjes!');
  }
};

window.shareCar = function(carId, carName) {
  const url = `${location.origin}${location.pathname}?car=${encodeURIComponent(carId)}`;
  if (navigator.share) {
    navigator.share({ title: carName, url }).catch(() => {});
  } else {
    navigator.clipboard?.writeText(url).catch(() => {});
    showToast(S.toastCopied);
  }
};

// ─────────────────────────────────────────────────────────────
//  15. ADMIN — ORDERS DASHBOARD
// ─────────────────────────────────────────────────────────────
let orderFilter = 'all';
let orderSearch = '';

window.loadOrders = async function() {
  const list = document.getElementById('ordersList');
  if (!list) return;
  if (!currentUser) {
    list.innerHTML = '<p class="gallery-msg">Hyr si admin për të parë porositë.</p>';
    return;
  }
  list.innerHTML = '<p class="gallery-msg">⌛ Duke ngarkuar porositë...</p>';
  try {
    let snap;
    try {
      snap = await getDocs(query(collection(db, 'orders'), orderBy('timestamp', 'desc')));
    } catch (_) {
      snap = await getDocs(collection(db, 'orders'));
    }
    allOrders = [];
    snap.forEach(d => allOrders.push({ id: d.id, ...d.data() }));
    renderOrders();
  } catch (err) {
    console.error('loadOrders:', err);
    list.innerHTML = '<p class="gallery-msg">❌ Gabim gjatë ngarkimit të porosive.</p>';
  }
};

window.setOrderFilter = function(f) {
  orderFilter = f;
  document.querySelectorAll('.ord-filter-btn[data-filter]').forEach(b =>
    b.classList.toggle('active', b.dataset.filter === f)
  );
  renderOrders();
};

window.filterOrders = function(v) {
  orderSearch = (v || '').toLowerCase();
  renderOrders();
};

function waPhone(raw) {
  let d = String(raw || '').replace(/\D/g, '');
  if (!d) return '';
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('0')) d = '355' + d.slice(1);
  else if (d.length === 9 && d.startsWith('6')) d = '355' + d;
  return d;
}

function waLink(o) {
  const phone = waPhone(o.telefoni);
  if (!phone) return '';
  const stKey = orderStatusKey(o.status);
  const statusTxt = stKey === 'confirmed'
    ? 'Rezervimi juaj është konfirmuar. ✅'
    : stKey === 'cancelled'
      ? 'Rezervimi juaj është anuluar. ❌'
      : 'Rezervimi juaj është në pritje. ⏳';
  const msg = `Përshëndetje ${o.emri || ''}! Jam nga MakinaMeQera. ${statusTxt} ` +
    `Makina: ${o.makina || '—'}, datat: ${o.nisja || '—'} → ${o.kthimi || '—'} ` +
    `(${o.dite || '?'} ditë), totali: €${o.totali ?? '—'}, kodi: ${o.confirmCode || '—'}.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}

function renderOrders() {
  const list  = document.getElementById('ordersList');
  const stats = document.getElementById('orderStats');
  if (!list) return;

  const filtered = allOrders.filter(o => {
    if (orderFilter !== 'all' && orderStatusKey(o.status) !== orderFilter) return false;
    if (orderSearch) {
      const hay = `${o.makina || ''} ${o.emri || ''} ${o.telefoni || ''} ${o.confirmCode || ''}`.toLowerCase();
      if (!hay.includes(orderSearch)) return false;
    }
    return true;
  });

  updateDashboardKPIs();

  if (filtered.length === 0) {
    list.innerHTML = '<p class="gallery-msg">Nuk ka porosi për këtë filtër.</p>';
    return;
  }

  list.innerHTML = `<div class="orders-grid">${filtered.map(o => {
    const key   = orderStatusKey(o.status);
    const badge = key === 'confirmed' ? '✅ Konfirmuar' : key === 'cancelled' ? '❌ Anuluar' : '⏳ Në pritje';
    const wa    = waLink(o);
    const waBtn = wa ? `<a class="wa-btn" href="${wa}" target="_blank" rel="noopener">💬 WhatsApp</a>` : '';
    const oid   = esc(o.id);
    const code  = esc(o.confirmCode || '');
    const timeStr = o.ora ? ` (${esc(o.ora)})` : '';
    const locStr  = o.vendi ? `<div>📍 ${esc(o.vendi)}${o.adresa ? ` · ${esc(o.adresa)}` : ''}</div>` : '';
    const payStr  = o.pagesa ? `<div>💳 ${esc(o.pagesa)}</div>` : '';
    const docStr  = (o.docId || o.plate) ? `<div>🪪 ID: ${esc(o.docId || '—')} · 🚘 Targa: ${esc(o.plate || '—')}</div>` : '';
    return `
      <div class="order-card">
        <div class="order-head">
          <strong>${esc(o.makina || '—')}</strong>
          <span class="order-badge ${key}">${badge}</span>
        </div>
        <div>👤 ${esc(o.emri || '—')} · 📞 <a href="tel:${esc(o.telefoni || '')}">${esc(o.telefoni || '—')}</a></div>
        <div>📅 ${esc(o.nisja || '—')}${timeStr} → ${esc(o.kthimi || '—')} · ${esc(o.dite || '?')} ditë · 💰 €${esc(o.totali ?? '—')}</div>
        ${locStr}
        ${payStr}
        ${docStr}
        <div>🔑 Kodi: <strong>${code || '—'}</strong></div>
        <div class="order-actions">
          <button type="button" onclick="setOrderStatus('${oid}','konfirmuar','${code}')">✅ Konfirmo</button>
          <button type="button" onclick="setOrderStatus('${oid}','anuluar','${code}')">❌ Anulo</button>
          <button type="button" onclick="setOrderStatus('${oid}','në pritje','${code}')">⏳ Në pritje</button>
          <button type="button" class="contract-btn" onclick="openContractModal('${oid}')">📄 Kontrata</button>
          <button type="button" onclick="deleteOrder('${oid}','${code}')">🗑️ Fshi</button>
          ${waBtn}
        </div>
      </div>`;
  }).join('')}</div>`;
}

window.setOrderStatus = async function(orderId, status, confirmCode) {
  if (!currentUser) { showToast(S.toastUnauth); return; }
  try {
    await updateDoc(doc(db, 'orders', orderId), { status });
    if (confirmCode) {
      try { await updateDoc(doc(db, 'bookings_public', confirmCode), { status }); } catch (_) {}
    }
    showToast('✅ Statusi u ndryshua: ' + status);
    await loadOrders();
  } catch (err) {
    console.error('setOrderStatus:', err);
    showToast(S.toastSaveErr);
  }
};

window.deleteOrder = async function(orderId, confirmCode) {
  if (!currentUser) { showToast(S.toastUnauth); return; }
  if (!confirm('Jeni i sigurt që doni të fshini këtë porosi?')) return;
  try {
    await deleteDoc(doc(db, 'orders', orderId));
    if (confirmCode) {
      try { await deleteDoc(doc(db, 'bookings_public', confirmCode)); } catch (_) {}
    }
    showToast('🗑️ Porosia u fshi!');
    await loadOrders();
  } catch (err) {
    console.error('deleteOrder:', err);
    showToast(S.toastDelErr);
  }
};

function renderFeaturedCars() {
  const wrap = document.getElementById('featuredCars');
  if (!wrap) return;
  const picks = allCars.filter(c => c.unavailable !== true).slice(0, 4);
  const list  = picks.length > 0 ? picks : allCars.slice(0, 4);

  if (list.length === 0) {
    const sec = document.getElementById('featuredSection');
    if (sec) sec.style.display = 'none';
    return;
  }

  wrap.innerHTML = '';
  list.forEach((car, idx) => {
    const carName  = getCarName(car);
    const carPrice = getCarPrice(car);
    const images   = Array.isArray(car.images) ? car.images : (car.image ? [car.image] : []);
    const unavailable = car.unavailable === true;

    const card = document.createElement('article');
    card.className = 'carCard';
    card.style.animationDelay = `${idx * 75}ms`;

    const imgHtml = images.length > 0
      ? `<img src="${esc(images[0])}" class="carImg active" alt="${esc(carName)}" loading="lazy">`
      : `<div style="height:100%;display:flex;align-items:center;justify-content:center;font-size:3rem;">🚗</div>`;

    const specItems = [];
    if (car.transmission) specItems.push(`⚙️ ${esc(translateSpec('transmission', car.transmission))}`);
    if (car.fuel)         specItems.push(`⛽ ${esc(translateSpec('fuel', car.fuel))}`);
    if (car.seats)        specItems.push(`💺 ${esc(translateSpec('seats', car.seats))}`);
    const specsHtml = specItems.length
      ? `<div class="car-specs">${specItems.map(s => `<span class="spec-chip">${s}</span>`).join('')}</div>`
      : '';

    const ctaText = lang === 'al' ? '🚗 Shiko & Rezervo' : '🚗 View & Book';
    card.innerHTML = `
      <div class="slider">${imgHtml}</div>
      <div class="card-body">
        <div class="card-title-row">
          <h3>${esc(carName)}</h3>
          <span class="status-dot-pill ${unavailable ? 'unavail' : 'avail'}">${unavailable ? S.unavailPill : S.availPill}</span>
        </div>
        <div class="price-tag">€${carPrice} <span>${S.perDay}</span></div>
        ${specsHtml}
        <a href="cars.html?car=${encodeURIComponent(car.id)}" class="reserve-btn" style="text-decoration:none;text-align:center;">${ctaText}</a>
      </div>`;
    wrap.appendChild(card);
  });
}

function initScrollReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('in-view'));
    return;
  }
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  els.forEach(el => obs.observe(el));
}

// ─────────────────────────────────────────────────────────────
//  15B. ADMIN — DIGITAL RENTAL CONTRACT GENERATOR + SIGNATURE
// ─────────────────────────────────────────────────────────────
let contractOrder = null;
let sigHasInk = false;

function initSignaturePad() {
  const canvas = document.getElementById('sigCanvas');
  if (!canvas || canvas.dataset.wired) return;
  canvas.dataset.wired = '1';
  const ctx = canvas.getContext('2d');
  let drawing = false;

  const resizeCanvas = () => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width > 0) {
      canvas.width  = Math.round(rect.width * 2);
      canvas.height = Math.round(rect.height * 2);
      ctx.setTransform(2, 0, 0, 2, 0, 0);
      ctx.lineWidth   = 2.2;
      ctx.lineCap     = 'round';
      ctx.lineJoin    = 'round';
      ctx.strokeStyle = '#0f172a';
    }
  };
  canvas._resize = resizeCanvas;

  const getPos = (e) => {
    const r = canvas.getBoundingClientRect();
    const pt = e.touches ? e.touches[0] : e;
    return { x: pt.clientX - r.left, y: pt.clientY - r.top };
  };

  const start = (e) => {
    e.preventDefault();
    drawing = true;
    sigHasInk = true;
    const p = getPos(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  };
  const move = (e) => {
    if (!drawing) return;
    e.preventDefault();
    const p = getPos(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  };
  const end = () => { drawing = false; };

  canvas.addEventListener('mousedown', start);
  canvas.addEventListener('mousemove', move);
  window.addEventListener('mouseup', end);
  canvas.addEventListener('touchstart', start, { passive: false });
  canvas.addEventListener('touchmove', move, { passive: false });
  canvas.addEventListener('touchend', end);
}

window.clearSignature = function() {
  const canvas = document.getElementById('sigCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  sigHasInk = false;
};

window.openContractModal = function(orderId) {
  if (!currentUser) return;
  const o = allOrders.find(x => x.id === orderId);
  if (!o) return;
  contractOrder = o;

  const locFull = o.vendi ? `${o.vendi}${o.adresa ? ` (${o.adresa})` : ''}` : 'Zyra jonë';
  const sum = document.getElementById('contractSummary');
  if (sum) {
    sum.innerHTML = `
      <div><strong>Kodi:</strong> ${esc(o.confirmCode || '—')} &nbsp;·&nbsp; <strong>Makina:</strong> ${esc(o.makina || '—')}</div>
      <div><strong>Klienti:</strong> ${esc(o.emri || '—')} &nbsp;·&nbsp; <strong>Tel:</strong> ${esc(o.telefoni || '—')}</div>
      <div><strong>Periudha:</strong> ${esc(o.nisja || '—')} (${esc(o.ora || '10:00')}) → ${esc(o.kthimi || '—')} (${esc(o.dite || '?')} ditë)</div>
      <div><strong>Dorëzimi:</strong> ${esc(locFull)} &nbsp;·&nbsp; <strong>Pagesa:</strong> ${esc(o.pagesa || 'Cash në dorëzim')}</div>
      <div><strong>Totali:</strong> €${esc(o.totali ?? '—')}</div>
    `;
  }

  setVal('cDocId',   o.docId     || '');
  setVal('cLicense', o.licenseNo || '');
  setVal('cPlate',   o.plate     || '');
  setVal('cDeposit', o.deposit   ?? '100');
  setVal('cFuelKm',  o.fuelKm    || 'Full / 0 km');

  const m = document.getElementById('contractModal');
  if (m) { m.style.display = 'flex'; document.body.style.overflow = 'hidden'; }

  initSignaturePad();
  const canvas = document.getElementById('sigCanvas');
  if (canvas && canvas._resize) canvas._resize();
  sigHasInk = false;
};

window.closeContractModal = function() {
  const m = document.getElementById('contractModal');
  if (m && m.style.display !== 'none') {
    m.style.display = 'none';
    document.body.style.overflow = '';
  }
  contractOrder = null;
};

window.saveContractDetails = async function() {
  if (!currentUser || !contractOrder) return;
  const docId     = document.getElementById('cDocId')?.value.trim() || '';
  const licenseNo = document.getElementById('cLicense')?.value.trim() || '';
  const plate     = document.getElementById('cPlate')?.value.trim().toUpperCase() || '';
  const deposit   = document.getElementById('cDeposit')?.value.trim() || '0';
  const fuelKm    = document.getElementById('cFuelKm')?.value.trim() || '';

  try {
    await updateDoc(doc(db, 'orders', contractOrder.id), { docId, licenseNo, plate, deposit, fuelKm });
    Object.assign(contractOrder, { docId, licenseNo, plate, deposit, fuelKm });
    showToast('💾 Të dhënat e kontratës u ruajtën!');
    renderOrders();
  } catch (err) {
    console.error('saveContractDetails:', err);
    showToast('❌ Gabim gjatë ruajtjes!');
  }
};

window.printContractPDF = function() {
  if (!contractOrder) return;
  const o = contractOrder;
  const docId     = document.getElementById('cDocId')?.value.trim() || '___________________';
  const licenseNo = document.getElementById('cLicense')?.value.trim() || '___________________';
  const plate     = document.getElementById('cPlate')?.value.trim().toUpperCase() || '___________';
  const deposit   = document.getElementById('cDeposit')?.value.trim() || '0';
  const fuelKm    = document.getElementById('cFuelKm')?.value.trim() || '___________';
  const locFull   = o.vendi ? `${o.vendi}${o.adresa ? ` (${o.adresa})` : ''}` : 'Zyra jonë';
  const todayStr  = new Date().toLocaleDateString('sq-AL');

  const canvas = document.getElementById('sigCanvas');
  const sigImg = (canvas && sigHasInk)
    ? `<img src="${canvas.toDataURL('image/png')}" style="max-height:70px;display:block;margin:6px auto 0;">`
    : '<div style="height:52px;"></div>';

  const win = window.open('', '_blank');
  if (!win) { showToast('⚠️ Lejo pop-up për të printuar PDF!'); return; }

  win.document.write(`<!DOCTYPE html>
<html lang="sq">
<head>
  <meta charset="UTF-8">
  <title>Kontratë Qiraje — ${esc(o.confirmCode || '')}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; color: #111827; max-width: 780px; margin: 20px auto; padding: 24px; line-height: 1.55; }
    .hdr { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #1d4ed8; padding-bottom: 12px; margin-bottom: 18px; }
    .hdr h1 { margin: 0; font-size: 22px; color: #1d4ed8; }
    .hdr p  { margin: 3px 0 0; font-size: 13px; color: #4b5563; }
    .meta { text-align: right; font-size: 13px; }
    h2 { font-size: 15px; text-transform: uppercase; letter-spacing: 0.8px; color: #1d4ed8; margin: 18px 0 8px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 14px; font-size: 14px; }
    td { border: 1px solid #d1d5db; padding: 8px 11px; }
    td.lbl { width: 34%; background: #f3f4f6; font-weight: 700; color: #1f2937; }
    .terms { font-size: 12.5px; color: #374151; background: #f9fafb; border: 1px solid #e5e7eb; padding: 12px 15px; border-radius: 8px; }
    .terms li { margin-bottom: 5px; }
    .sigs { display: flex; justify-content: space-between; gap: 30px; margin-top: 34px; }
    .sig-box { flex: 1; text-align: center; }
    .sig-line { border-top: 1px solid #111827; padding-top: 6px; font-size: 13px; font-weight: 700; margin-top: 6px; }
    .no-print { margin-top: 24px; text-align: center; }
    .no-print button { padding: 11px 24px; background: #1d4ed8; color: #fff; border: none; border-radius: 999px; font-size: 14px; font-weight: 700; cursor: pointer; }
    @media print { .no-print { display: none; } body { margin: 0; padding: 12px; } }
  </style>
</head>
<body>
  <div class="hdr">
    <div>
      <h1>🚗 MakinaMeQera — Kontratë Qiraje</h1>
      <p>Rent-a-Car Albania · Tel/WhatsApp: +355 67 584 1006 · avnihasa40@gmail.com</p>
    </div>
    <div class="meta">
      <div><strong>Nr. Kontrate:</strong> ${esc(o.confirmCode || '—')}</div>
      <div><strong>Data:</strong> ${esc(todayStr)}</div>
    </div>
  </div>

  <h2>1. Të dhënat e Qiramarrësit (Klienti)</h2>
  <table>
    <tr><td class="lbl">Emri &amp; Mbiemri</td><td>${esc(o.emri || '—')}</td></tr>
    <tr><td class="lbl">Telefoni / WhatsApp</td><td>${esc(o.telefoni || '—')}</td></tr>
    <tr><td class="lbl">Nr. Karte Identiteti / Pasaporte</td><td>${esc(docId)}</td></tr>
    <tr><td class="lbl">Nr. Leje Drejtimi (Patenta)</td><td>${esc(licenseNo)}</td></tr>
  </table>

  <h2>2. Të dhënat e Automjetit &amp; Qirasë</h2>
  <table>
    <tr><td class="lbl">Automjeti</td><td>${esc(o.makina || '—')} &nbsp; (Targa: <strong>${esc(plate)}</strong>)</td></tr>
    <tr><td class="lbl">Data &amp; Ora e Marrjes</td><td>${esc(o.nisja || '—')} · Ora ${esc(o.ora || '10:00')}</td></tr>
    <tr><td class="lbl">Data e Kthimit</td><td>${esc(o.kthimi || '—')} (${esc(o.dite || '?')} ditë)</td></tr>
    <tr><td class="lbl">Vendi i Dorëzimit</td><td>${esc(locFull)}</td></tr>
    <tr><td class="lbl">Karburanti &amp; Kilometrazhi</td><td>${esc(fuelKm)}</td></tr>
    <tr><td class="lbl">Çmimi Total &amp; Pagesa</td><td><strong>€${esc(o.totali ?? '—')}</strong> · ${esc(o.pagesa || 'Cash në dorëzim')}</td></tr>
    <tr><td class="lbl">Depozita e Garancisë</td><td><strong>€${esc(deposit)}</strong> (kthehet në dorëzim pa dëmtime)</td></tr>
  </table>

  <h2>3. Kushtet Kryesore / Rental Terms</h2>
  <ol class="terms">
    <li>Qiramarrësi deklaron se ka moshën minimale 21 vjeç dhe posedon patentë të vlefshme prej të paktën 2 vitesh.</li>
    <li>Automjeti dorëzohet në gjendje të rregullt teknike dhe duhet të kthehet me të njëjtin nivel karburanti si në marrje.</li>
    <li>Çdo gjobë rrugore, parkim i paligjshëm ose dëm i shkaktuar nga pakujdesia gjatë periudhës së qirasë është përgjegjësi e qiramarrësit.</li>
    <li>Ndalohet dhënia e automjetit personave të tretë të paautorizuar dhe dalja jashtë territorit pa miratim me shkrim.</li>
    <li>Depozita e garancisë kthehet e plotë në momentin e kthimit të automjetit në gjendjen fillestare.</li>
  </ol>

  <div class="sigs">
    <div class="sig-box">
      <div style="height:52px;"></div>
      <div class="sig-line">Qiradhënësi (MakinaMeQera)</div>
    </div>
    <div class="sig-box">
      ${sigImg}
      <div class="sig-line">Qiramarrësi (${esc(o.emri || 'Klienti')})</div>
    </div>
  </div>

  <div class="no-print">
    <button onclick="window.print()">🖨️ Printo / Ruaj si PDF</button>
  </div>
</body>
</html>`);
  win.document.close();
  setTimeout(() => { try { win.print(); } catch (_) {} }, 350);
};

// ─────────────────────────────────────────────────────────────
//  15C. MINI-ANALYTICS & SITE TRIAL / LICENSE SWITCH
// ─────────────────────────────────────────────────────────────
let cachedAnalytics = { visits: 0, reserveClicks: 0, whatsappClicks: 0, bookings: 0 };

function todayISO() {
  return new Date().toISOString().split('T')[0];
}

async function trackEvent(metric) {
  if (currentUser) return; // Mos numëro klikimet e adminit
  const allowed = ['visits', 'reserveClicks', 'whatsappClicks', 'bookings'];
  if (!allowed.includes(metric)) return;

  const day = todayISO();
  const payload = { [metric]: increment(1), lastUpdated: serverTimestamp() };
  try {
    await setDoc(doc(db, 'analytics', 'summary'), payload, { merge: true });
  } catch (_) {}
  try {
    await setDoc(doc(db, 'analytics_daily', day), { ...payload, date: day }, { merge: true });
  } catch (_) {}
}

function initAnalyticsTracking() {
  // 1. Numëro 1 vizitë unike për sesion (pas 1s që të dimë nëse është admin)
  setTimeout(() => {
    if (currentUser) return;
    if (!sessionStorage.getItem('mmq_session_counted')) {
      sessionStorage.setItem('mmq_session_counted', '1');
      trackEvent('visits');
    }
  }, 1100);

  // 2. Numëro klikimet në çdo buton WhatsApp
  document.addEventListener('click', e => {
    const link = e.target.closest?.('a[href*="wa.me"]');
    if (link && !currentUser) trackEvent('whatsappClicks');
  });
}

window.loadAnalytics = async function() {
  if (!currentUser) return;
  const tbody = document.getElementById('dailyStatsBody');
  try {
    const sumSnap = await getDoc(doc(db, 'analytics', 'summary'));
    const d = sumSnap.exists() ? sumSnap.data() : {};
    const visits   = Number(d.visits || 0);
    const reserve  = Number(d.reserveClicks || 0);
    const whatsapp = Number(d.whatsappClicks || 0);
    const bookings = Number(d.bookings || allOrders.length || 0);
    cachedAnalytics = { visits, reserveClicks: reserve, whatsappClicks: whatsapp, bookings };

    setText('statVisits', String(visits));
    setText('statReserve', String(reserve));
    setText('statWhatsapp', String(whatsapp));
    setText('statBookings', String(bookings));

    const conv = visits > 0 ? Math.round(((whatsapp + bookings) / visits) * 100) : 0;
    setText('statConv', `${conv}%`);

    if (tbody) {
      let dailySnap;
      try {
        dailySnap = await getDocs(collection(db, 'analytics_daily'));
      } catch (_) { dailySnap = null; }

      const rows = [];
      dailySnap?.forEach(docSnap => rows.push({ id: docSnap.id, ...docSnap.data() }));
      rows.sort((a, b) => (b.date || b.id).localeCompare(a.date || a.id));
      const last14 = rows.slice(0, 14);

      if (last14.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:14px;">Ende nuk ka të dhëna ditore.</td></tr>';
      } else {
        tbody.innerHTML = last14.map(r => `
          <tr>
            <td><strong>${esc(r.date || r.id)}</strong></td>
            <td>${Number(r.visits || 0)}</td>
            <td>${Number(r.reserveClicks || 0)}</td>
            <td>${Number(r.whatsappClicks || 0)}</td>
            <td>${Number(r.bookings || 0)}</td>
          </tr>
        `).join('');
      }
    }
  } catch (err) {
    console.warn('loadAnalytics:', err);
  }
};

window.copyAnalyticsReport = function() {
  const rev = allOrders
    .filter(o => orderStatusKey(o.status) === 'confirmed')
    .reduce((s, o) => s + (Number(o.totali) || 0), 0);
  const totalOrders = allOrders.length;
  const a = cachedAnalytics;
  const report =
    `📊 Raporti i Performancës — MakinaMeQera\n` +
    `────────────────────────\n` +
    `👁️ Vizitorë në faqe: ${a.visits}\n` +
    `🚗 Klikime "Rezervo Tani": ${a.reserveClicks}\n` +
    `💬 Klikime në WhatsApp: ${a.whatsappClicks}\n` +
    `✅ Rezervime Online: ${Math.max(a.bookings, totalOrders)}\n` +
    `💰 Vlera e konfirmuar: €${rev}\n` +
    `────────────────────────\n` +
    `Data e raportit: ${todayISO()}`;

  navigator.clipboard?.writeText(report)
    .then(() => showToast('📋 Raporti u kopjua! Gati për WhatsApp.'))
    .catch(() => showToast('⚠️ Kopjimi nuk u lejua nga browseri.'));
};

async function checkSiteLicense() {
  try {
    const snap = await getDoc(doc(db, 'siteConfig', 'license'));
    if (!snap.exists()) return;
    const cfg = snap.data() || {};

    // Shfaq statusin e provës te Dashboard-i i adminit nëse ka expiresAt
    const badge = document.getElementById('licenseStatusBadge');
    if (badge) {
      if (cfg.expiresAt) {
        badge.textContent = `⏳ Prova aktive deri: ${cfg.expiresAt}`;
        badge.style.display = 'inline-block';
      } else {
        badge.textContent = '✅ Licencë Aktive';
        badge.style.display = 'inline-block';
      }
    }

    const isExpired = typeof cfg.expiresAt === 'string' && cfg.expiresAt.length === 10 && todayISO() > cfg.expiresAt;
    const isPaused  = cfg.active === false || isExpired;
    if (!isPaused) return;

    const title   = cfg.pauseTitle   || '⏳ Periudha e provës përfundoi';
    const message = cfg.pauseMessage || 'Kjo faqe është momentalisht e pauzuar. Kontaktoni ofruesin e shërbimit për aktivizimin e plotë.';
    const phone   = cfg.contactPhone || '+355 67 584 1006';
    const waNum   = waPhone(phone) || OWNER_WHATSAPP;

    const overlay = document.createElement('div');
    overlay.id = 'trialPausedOverlay';
    overlay.className = 'license-overlay';
    overlay.innerHTML = `
      <div class="license-card">
        <div style="font-size:2.8rem;margin-bottom:10px;">🔒</div>
        <h2>${esc(title)}</h2>
        <p>${esc(message)}</p>
        <a href="https://wa.me/${esc(waNum)}?text=${encodeURIComponent('Përshëndetje! Dua të aktivizoj faqen MakinaMeQera.')}"
           target="_blank" rel="noopener" class="btn btn-whatsapp" style="width:100%;">
          💬 Kontakto në WhatsApp (${esc(phone)})
        </a>
      </div>`;
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';
  } catch (_) {}
}

// ─────────────────────────────────────────────────────────────
//  16. INIT
// ─────────────────────────────────────────────────────────────
document.getElementById('pickupLocation')?.addEventListener('change', updateAddressVisibility);
initHamburger();
initSecretLogo();
initSearch();
initDatePickers();
initModalsAndKeys();
initScrollReveal();
initAnalyticsTracking();
checkSiteLicense();
applyLanguage();
loadCars();
