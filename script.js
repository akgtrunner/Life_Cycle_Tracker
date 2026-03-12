/* ===========================
   script.js — Life Clock
   =========================== */

const CIRCUMFERENCE = 2 * Math.PI * 108;

const QUOTES = [
  '"The impediment to action advances action. What stands in the way becomes the way." — Marcus Aurelius',
  '"You could leave life right now. Let that determine what you do and say and think." — Marcus Aurelius',
  '"Do not act as if you had ten thousand years to live." — Marcus Aurelius',
  '"Time is a river made of the events which happen, and its current is strong." — Marcus Aurelius',
  '"The time you enjoy wasting is not wasted time." — Bertrand Russell',
  '"Waste no more time arguing about what a good man should be. Be one." — Marcus Aurelius',
  '"Lost time is never found again." — Benjamin Franklin',
  '"How we spend our days is, of course, how we spend our lives." — Annie Dillard',
];

const DAYS_OF_WEEK = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
];

let DOB = null;
let LIFESPAN = 75;
let NAME = '';
let tickerInterval = null;

/* ========== SETUP ========== */

function startLife() {
  const dobVal  = document.getElementById('dob-input').value;
  const lsVal   = parseInt(document.getElementById('lifespan-input').value);
  const nameVal = document.getElementById('name-input').value.trim();

  if (!dobVal) {
    alert('Please enter your date of birth.');
    return;
  }

  DOB      = new Date(dobVal);
  LIFESPAN = lsVal;
  NAME     = nameVal || 'Friend';

  localStorage.setItem('lc_dob',      dobVal);
  localStorage.setItem('lc_lifespan', lsVal);
  localStorage.setItem('lc_name',     NAME);

  document.getElementById('setup-modal').style.display = 'none';
  document.getElementById('header-name').textContent = `Welcome, ${NAME}. Every second counts.`;

  buildYearGrid();
  setDailyQuote();
  startTicker();
}

function resetLife() {
  localStorage.clear();
  location.reload();
}

/* ========== YEAR DOT GRID ========== */

function buildYearGrid() {
  const grid   = document.getElementById('year-grid');
  grid.innerHTML = '';

  const now    = new Date();
  const ageNow = (now - DOB) / (365.25 * 24 * 3600 * 1000);

  for (let y = 0; y < LIFESPAN; y++) {
    const dot = document.createElement('div');
    dot.className = 'year-dot';
    dot.setAttribute('data-year', `Year ${y + 1}`);

    if (y < Math.floor(ageNow))     dot.classList.add('lived');
    else if (y === Math.floor(ageNow)) dot.classList.add('current');
    else                             dot.classList.add('unlived');

    grid.appendChild(dot);
  }
}

/* ========== DAILY QUOTE ========== */

function setDailyQuote() {
  const idx = new Date().getDate() % QUOTES.length;
  document.getElementById('daily-quote').textContent = QUOTES[idx];
}

/* ========== HELPERS ========== */

function fmt(n) {
  return Math.floor(n).toLocaleString();
}

function pad2(n) {
  return String(Math.floor(n)).padStart(2, '0');
}

/* ========== MAIN TICK (runs every second) ========== */

function tick() {
  const now = new Date();

  // --- Live clock ---
  const h = pad2(now.getHours());
  const m = pad2(now.getMinutes());
  const s = pad2(now.getSeconds());
  document.getElementById('live-clock').textContent = `${h} : ${m} : ${s}`;
  document.getElementById('live-date').textContent  =
    `${DAYS_OF_WEEK[now.getDay()]}, ${now.getDate()} ${MONTHS[now.getMonth()]} ${now.getFullYear()}`;

  if (!DOB) return;

  // --- Life percentage ---
  const totalLifeMs = LIFESPAN * 365.25 * 24 * 3600 * 1000;
  const livedMs     = now - DOB;
  const pct         = Math.min((livedMs / totalLifeMs) * 100, 100);

  // Ring animation
  const offset = CIRCUMFERENCE - (pct / 100) * CIRCUMFERENCE;
  document.getElementById('ring-fill').style.strokeDashoffset = offset;
  document.getElementById('big-pct').textContent = pct.toFixed(6) + '%';

  const ageYears = livedMs / (365.25 * 24 * 3600 * 1000);
  const remaining = Math.max(LIFESPAN - ageYears, 0);

  document.getElementById('hero-caption').innerHTML =
    `You are <strong>${ageYears.toFixed(8)} years</strong> old &nbsp;·&nbsp; <strong>${remaining.toFixed(4)} years</strong> remaining`;

  // --- Progress bars ---
  const yearStart = new Date(now.getFullYear(), 0, 1);
  const yearEnd   = new Date(now.getFullYear() + 1, 0, 1);
  const yearPct   = ((now - yearStart) / (yearEnd - yearStart)) * 100;

  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd   = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const monthPct   = ((now - monthStart) / (monthEnd - monthStart)) * 100;

  const dow       = (now.getDay() + 6) % 7;
  const weekStart = new Date(now);
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(now.getDate() - dow);
  const weekPct = ((now - weekStart) / (7 * 86400000)) * 100;

  const dayPct  = ((now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds()) / 86400) * 100;
  const hourPct = ((now.getMinutes() * 60 + now.getSeconds()) / 3600) * 100;
  const minPct  = (now.getSeconds() / 60) * 100;

  const bars = [
    ['year', yearPct],
    ['month', monthPct],
    ['week', weekPct],
    ['day', dayPct],
    ['hour', hourPct],
    ['min', minPct],
  ];

  bars.forEach(([id, p]) => {
    document.getElementById(`bar-${id}`).style.width       = p.toFixed(4) + '%';
    document.getElementById(`pct-${id}`).textContent       = p.toFixed(2) + '%';
  });

  // --- Live counters ---
  const totalSec = livedMs / 1000;
  document.getElementById('t-seconds').textContent = fmt(totalSec);
  document.getElementById('t-minutes').textContent = fmt(totalSec / 60);
  document.getElementById('t-hours').textContent   = fmt(totalSec / 3600);
  document.getElementById('t-days').textContent    = fmt(totalSec / 86400);
  document.getElementById('t-weeks').textContent   = fmt(totalSec / 604800);
  document.getElementById('t-months').textContent  = fmt(ageYears * 12);

  // --- Key stats ---
  const ageInt     = Math.floor(ageYears);
  const ageDecimal = (ageYears - ageInt).toFixed(4);
  document.getElementById('s-age').textContent = `${ageInt}.${ageDecimal.slice(2)} yrs`;

  // Birthday countdown
  const nextBday = new Date(now.getFullYear(), DOB.getMonth(), DOB.getDate());
  if (nextBday <= now) nextBday.setFullYear(now.getFullYear() + 1);
  const daysUntil = Math.ceil((nextBday - now) / 86400000);
  document.getElementById('s-bday').textContent = `${daysUntil} days`;

  document.getElementById('s-remaining').textContent   = remaining.toFixed(2) + ' yrs';
  document.getElementById('s-sunrises').textContent    = fmt(totalSec / 86400);
  document.getElementById('s-heartbeats').textContent  = fmt(totalSec * 1.2);   // ~72 bpm
  document.getElementById('s-breaths').textContent     = fmt(totalSec * 0.267); // ~16/min

  // --- Update year grid dots ---
  const dots = document.querySelectorAll('.year-dot');
  dots.forEach((dot, i) => {
    dot.className = 'year-dot';
    if (i < ageInt)          dot.classList.add('lived');
    else if (i === ageInt)   dot.classList.add('current');
    else                     dot.classList.add('unlived');
  });
}

/* ========== START TICKER ========== */

function startTicker() {
  tick();
  if (tickerInterval) clearInterval(tickerInterval);
  tickerInterval = setInterval(tick, 1000);
}

/* ========== ON PAGE LOAD ========== */

window.addEventListener('DOMContentLoaded', () => {
  const savedDob  = localStorage.getItem('lc_dob');
  const savedLs   = localStorage.getItem('lc_lifespan');
  const savedName = localStorage.getItem('lc_name');

  if (savedDob) {
    // Returning user — load saved data directly
    DOB      = new Date(savedDob);
    LIFESPAN = parseInt(savedLs) || 75;
    NAME     = savedName || 'Friend';

    document.getElementById('setup-modal').style.display = 'none';
    document.getElementById('header-name').textContent = `Welcome back, ${NAME}. Every second counts.`;

    buildYearGrid();
    setDailyQuote();
    startTicker();
  } else {
    // New user — just run the clock while modal is open
    setInterval(() => {
      const now = new Date();
      const h   = pad2(now.getHours());
      const m   = pad2(now.getMinutes());
      const s   = pad2(now.getSeconds());
      document.getElementById('live-clock').textContent = `${h} : ${m} : ${s}`;
    }, 1000);
  }
});
