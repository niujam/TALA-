// ============================================================
//  javascript5.js — Makina me Qera | v4 LIQUID GLASS
//  Firebase project: makina-me-qera-8cec2
// ============================================================

import { initializeApp }              from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, getDoc,
         setDoc, deleteDoc, doc, updateDoc, serverTimestamp,
         query, orderBy, where }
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
    toastBadDates:     "⚠️ Datat nuk janë të vlefshme!",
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
    toastBadDates:     "⚠️ Invalid dates!",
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
      const hay = `${getCarName(car)} ${car.transmission || ''} ${car.fuel || ''}`.toLowerCase();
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
  if (el) el.textContent = `${n} ${S.carsWord}`;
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

  // Optional specs chips
  const specItems = [];
  if (car.transmission) specItems.push(`⚙️ ${esc(car.transmission)}`);
  if (car.fuel)         specItems.push(`⛽ ${esc(car.fuel)}`);
  if (car.seats)        specItems.push(`💺 ${esc(car.seats)}`);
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

  // Edit car modal backdrop click
  const editModal = document.getElementById('editCarModal');
  editModal?.addEventListener('click', e => {
    if (e.target === editModal) window.closeEditCarModal();
  });

  // Global keyboard shortcuts
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeModal();
      window.closeEditCarModal();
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

  if (!emri || !telefoni || !nisja || !kthimi) { showToast(S.toastFillAll); return; }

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
    // 1. Save full private booking in 'orders'
    await addDoc(collection(db, 'orders'), {
      carId: selId,
      makina: selName,
      cmimi: selPrice,
      emri,
      telefoni,
      nisja,
      kthimi,
      dite,
      totali,
      confirmCode,
      status: 'në pritje',
      timestamp: serverTimestamp()
    });

    // 2. Save privacy-safe public tracking/availability doc (no phone or full name)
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
    } catch (_) {
      // If Firestore rules don't include bookings_public yet, don't fail the booking
    }

    lastConfirmCode = confirmCode;

    // Update Confirmation UI
    const cb = document.getElementById('confirmCodeBox');
    setText('confirmCodeDisplay', confirmCode);
    setText('codeLabelText', S.codeLabel);
    setText('codeSubText', S.codeSub);
    setText('copyCodeBtn', S.copyCodeBtn);

    const waBtn = document.getElementById('waClientConfirm');
    if (waBtn) {
      const waMsg = lang === 'al'
        ? `Përshëndetje MakinaMeQera! Sapo bëra një rezervim:\n🚗 Makina: ${selName}\n📅 Datat: ${nisja} → ${kthimi} (${dite} ditë)\n💰 Totali: €${totali}\n🔑 Kodi: ${confirmCode}\n👤 Emri: ${emri}`
        : `Hello MakinaMeQera! I just made a booking:\n🚗 Car: ${selName}\n📅 Dates: ${nisja} → ${kthimi} (${dite} days)\n💰 Total: €${totali}\n🔑 Code: ${confirmCode}\n👤 Name: ${emri}`;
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
  } catch (err) {
    console.error('Reservation error:', err);
    showToast(S.toastSaveErr);
    if (btn) { btn.disabled = false; btn.textContent = S.confirmBtn; }
  }
};

// ─────────────────────────────────────────────────────────────
//  13. TRACK ORDER (Privacy-safe + legacy fallback, XSS-safe)
// ─────────────────────────────────────────────────────────────
window.trackOrder = async function() {
  const input = document.getElementById('trackInput');
  const res   = document.getElementById('trackResult');
  if (!input || !res) return;

  const code = input.value.trim().toUpperCase();
  if (!code) {
    res.style.display = 'block';
    res.className = 'not-found';
    res.textContent = S.trackNoCode;
    return;
  }

  res.style.display = 'block';
  res.className = '';
  res.textContent = S.trackSearching;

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
      res.className = 'not-found';
      res.innerHTML = S.trackNotFound(code);
      return;
    }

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
  } catch (err) {
    console.error('trackOrder:', err);
    res.className = 'not-found';
    res.textContent = S.trackErrSearch;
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
    return `
      <div class="order-card">
        <div class="order-head">
          <strong>${esc(o.makina || '—')}</strong>
          <span class="order-badge ${key}">${badge}</span>
        </div>
        <div>👤 ${esc(o.emri || '—')} · 📞 <a href="tel:${esc(o.telefoni || '')}">${esc(o.telefoni || '—')}</a></div>
        <div>📅 ${esc(o.nisja || '—')} → ${esc(o.kthimi || '—')} · ${esc(o.dite || '?')} ditë · 💰 €${esc(o.totali ?? '—')}</div>
        <div>🔑 Kodi: <strong>${code || '—'}</strong></div>
        <div class="order-actions">
          <button type="button" onclick="setOrderStatus('${oid}','konfirmuar','${code}')">✅ Konfirmo</button>
          <button type="button" onclick="setOrderStatus('${oid}','anuluar','${code}')">❌ Anulo</button>
          <button type="button" onclick="setOrderStatus('${oid}','në pritje','${code}')">⏳ Në pritje</button>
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
    if (car.transmission) specItems.push(`⚙️ ${esc(car.transmission)}`);
    if (car.fuel)         specItems.push(`⛽ ${esc(car.fuel)}`);
    if (car.seats)        specItems.push(`💺 ${esc(car.seats)}`);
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
//  16. INIT
// ─────────────────────────────────────────────────────────────
initHamburger();
initSecretLogo();
initSearch();
initDatePickers();
initModalsAndKeys();
initScrollReveal();
applyLanguage();
loadCars();
