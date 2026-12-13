/* =========================================================
   Muhammed Easa & Jinsiya Sherin — Wedding Invitation
   Interactive Logic: Gatefold, Petals, Flip Card Calendar,
   Live Countdown, Wishes Guestbook, Ambient Audio Toggle
   ========================================================= */

(function () {
  "use strict";

  const WEDDING_DATE_ISO = "2027-01-04T13:30:00+05:30"; // Monday, 4 Jan 2027, 1:30 PM IST
  const WISHES_STORAGE_KEY = "easa_jinsiya_wedding_wishes_v1";

  /* -------------------------------------------------------
     1. AMBIENT BACKGROUND AUDIO (Web Audio API gentle pad)
        Drop a real MP3 at ./audio/wedding-invitation.mp3 and
        it will automatically play instead of the soft pad.
     ------------------------------------------------------- */
  let isPlaying = false;
  let audioEl = null;
  let audioCtx = null;
  let padTimer = null;
  let masterGain = null;

  const musicBtn = document.getElementById("music-toggle");
  const iconPlay = document.getElementById("icon-play");
  const iconPause = document.getElementById("icon-pause");

  function updateMusicIcon() {
    if (isPlaying) {
      iconPlay.hidden = true;
      iconPause.hidden = false;
      musicBtn.setAttribute("aria-label", "Pause music");
    } else {
      iconPlay.hidden = false;
      iconPause.hidden = true;
      musicBtn.setAttribute("aria-label", "Play music");
    }
  }

  function startSoftAmbientPad() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      if (!audioCtx) {
        audioCtx = new AudioContext();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = 0.04;
        masterGain.connect(audioCtx.destination);
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }
      if (padTimer) return;

      // Gentle pentatonic warm harmonic chords
      const chords = [
        [220.0, 277.18, 329.63, 440.0], // A major
        [196.0, 246.94, 293.66, 392.0], // G major
        [164.81, 220.0, 246.94, 329.63], // E sus4/m7 feel
        [174.61, 220.0, 261.63, 349.23], // F major
      ];
      let step = 0;

      const playChord = () => {
        if (!isPlaying || !audioCtx) return;
        const now = audioCtx.currentTime;
        const freqs = chords[step % chords.length];
        step += 1;

        freqs.forEach((f, idx) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = idx === 0 ? "triangle" : "sine";
          osc.frequency.setValueAtTime(f, now);

          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.exponentialRampToValueAtTime(0.28 / freqs.length, now + 1.2);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 4.4);

          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(now);
          osc.stop(now + 4.6);
        });
      };

      playChord();
      padTimer = window.setInterval(playChord, 4200);
    } catch {
      // Ignore if browser blocks audio
    }
  }

  function stopSoftAmbientPad() {
    if (padTimer) {
      window.clearInterval(padTimer);
      padTimer = null;
    }
    if (audioCtx && audioCtx.state === "running") {
      audioCtx.suspend().catch(() => {});
    }
  }

  function startMusic() {
    if (isPlaying) return;
    isPlaying = true;
    updateMusicIcon();

    // Try optional local MP3 first if present; fall back gracefully to ambient pad
    if (!audioEl) {
      audioEl = new Audio("audio/wedding-invitation.mp3");
      audioEl.loop = true;
      audioEl.volume = 0.45;
      audioEl.addEventListener("error", () => {
        if (isPlaying) startSoftAmbientPad();
      });
    }

    const playPromise = audioEl.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        if (isPlaying) startSoftAmbientPad();
      });
    }
  }

  function stopMusic() {
    isPlaying = false;
    updateMusicIcon();
    if (audioEl) {
      audioEl.pause();
    }
    stopSoftAmbientPad();
  }

  musicBtn.addEventListener("click", () => {
    if (isPlaying) {
      stopMusic();
    } else {
      startMusic();
    }
  });

  /* -------------------------------------------------------
     2. CONTINUOUS FALLING GOLD LEAVES & PETALS
     ------------------------------------------------------- */
  function spawnFallingPetals() {
    const layer = document.getElementById("petals-layer");
    if (!layer) return;

    const count = 18;
    for (let i = 0; i < count; i += 1) {
      const wrapper = document.createElement("div");
      wrapper.className = "falling-leaf";
      wrapper.style.left = `${(i / count) * 100 + Math.random() * 4}%`;
      wrapper.style.animationDuration = `${11 + Math.random() * 10}s`;
      wrapper.style.animationDelay = `${Math.random() * 12}s`;

      const inner = document.createElement("div");
      inner.className = "falling-leaf-inner";
      inner.style.animationDuration = `${2.8 + Math.random() * 2.4}s`;

      const size = 12 + Math.random() * 14;
      const isDiamondPetal = i % 3 === 0;
      const gradId = `petalGrad${i}`;

      if (isDiamondPetal) {
        inner.innerHTML = `
          <svg width="${size}" height="${size * 1.15}" viewBox="0 0 24 28" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="${gradId}" x1="0" y1="0" x2="24" y2="28" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#fdf3d6"/>
                <stop offset="50%" stop-color="#dfba73"/>
                <stop offset="100%" stop-color="#8b6520"/>
              </linearGradient>
            </defs>
            <path d="M12 1C18 8 22 15 12 27C2 15 6 8 12 1Z" fill="url(#${gradId})" fill-opacity="0.88"/>
          </svg>`;
      } else {
        inner.innerHTML = `
          <svg width="${size}" height="${size * 1.1}" viewBox="0 0 32 36" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="${gradId}" x1="0" y1="0" x2="32" y2="36" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#fdf3d6"/>
                <stop offset="45%" stop-color="#dfba73"/>
                <stop offset="80%" stop-color="#a37a30"/>
                <stop offset="100%" stop-color="#5c4314"/>
              </linearGradient>
            </defs>
            <path d="M26 2C12 4 4 14 2 32C16 30 28 20 26 2Z" fill="url(#${gradId})" fill-opacity="0.85"/>
            <path d="M25 3C16 12 10 21 3 31" stroke="#fdf3d6" stroke-width="0.9" stroke-opacity="0.65"/>
          </svg>`;
      }

      wrapper.appendChild(inner);
      layer.appendChild(wrapper);
    }
  }

  /* -------------------------------------------------------
     3. GATEFOLD OVERLAY INTERACTION
     ------------------------------------------------------- */
  const gatefoldOverlay = document.getElementById("gatefold-overlay");
  const gatefoldCard = document.getElementById("gatefold-card");
  let gatefoldOpened = false;

  function openGatefold() {
    if (gatefoldOpened) return;
    gatefoldOpened = true;
    gatefoldCard.classList.add("opening");
    startMusic();

    window.setTimeout(() => {
      gatefoldOverlay.classList.add("dismissed");
      document.body.classList.remove("locked");
    }, 1550);
  }

  gatefoldCard.addEventListener("click", openGatefold);
  gatefoldCard.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openGatefold();
    }
  });

  /* -------------------------------------------------------
     4. SCROLL REVEAL
     ------------------------------------------------------- */
  function setupScrollReveal() {
    const elements = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("in"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    elements.forEach((el) => observer.observe(el));
  }

  /* -------------------------------------------------------
     5. SAVE THE DATE 3D FLIP CARD & JANUARY 2027 CALENDAR
     ------------------------------------------------------- */
  function buildJanuary2027Calendar() {
    const container = document.getElementById("mini-calendar");
    if (!container) return;

    const daysOfWeek = ["S", "M", "T", "W", "T", "F", "S"];
    daysOfWeek.forEach((d) => {
      const cell = document.createElement("div");
      cell.className = "cal-dow";
      cell.textContent = d;
      container.appendChild(cell);
    });

    // January 1, 2027 is Friday (index 5 in Sunday-first grid)
    const firstDayIndex = new Date(2027, 0, 1).getDay();
    const daysInMonth = 31;

    for (let i = 0; i < firstDayIndex; i += 1) {
      const empty = document.createElement("div");
      empty.className = "cal-day cal-day-empty";
      container.appendChild(empty);
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const cell = document.createElement("div");
      cell.className = day === 4 ? "cal-day cal-day-wedding" : "cal-day";
      cell.textContent = String(day);
      if (day === 4) {
        cell.setAttribute("aria-label", "Monday, January 4, 2027 — Wedding Day");
      }
      container.appendChild(cell);
    }
  }

  const flipCardContainer = document.getElementById("flip-card-container");
  function toggleFlipCard() {
    flipCardContainer.classList.toggle("flipped");
  }
  flipCardContainer.addEventListener("click", toggleFlipCard);
  flipCardContainer.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleFlipCard();
    }
  });

  /* -------------------------------------------------------
     6. LIVE COUNTDOWN TIMER
     ------------------------------------------------------- */
  function startCountdown() {
    const targetMs = new Date(WEDDING_DATE_ISO).getTime();
    const elDays = document.getElementById("cd-days");
    const elHours = document.getElementById("cd-hours");
    const elMinutes = document.getElementById("cd-minutes");
    const elSeconds = document.getElementById("cd-seconds");
    const elStatus = document.getElementById("cd-status");

    const pad = (n) => String(n).padStart(2, "0");

    function update() {
      const diff = targetMs - Date.now();
      if (diff <= 0) {
        elDays.textContent = "00";
        elHours.textContent = "00";
        elMinutes.textContent = "00";
        elSeconds.textContent = "00";
        elStatus.hidden = false;
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      elDays.textContent = pad(days);
      elHours.textContent = pad(hours);
      elMinutes.textContent = pad(minutes);
      elSeconds.textContent = pad(seconds);
    }

    update();
    window.setInterval(update, 1000);
  }

  /* -------------------------------------------------------
     7. WISHES & BLESSINGS GUESTBOOK (localStorage)
     ------------------------------------------------------- */
  const defaultWishes = [
    {
      id: "default-1",
      name: "Uncle & Family",
      message: "May Allah bless this beautiful union with endless love, peace, and prosperity. Baarakallaahu lakuma!",
    },
    {
      id: "default-2",
      name: "Friends & Well-Wishers",
      message: "Heartiest congratulations to dearest Easa & Jinsiya! Wishing you both a lifetime of eternal happiness.",
    },
  ];

  function loadWishes() {
    try {
      const raw = localStorage.getItem(WISHES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return defaultWishes.slice();
  }

  function saveWishes(wishes) {
    try {
      localStorage.setItem(WISHES_STORAGE_KEY, JSON.stringify(wishes));
    } catch {
      // Ignore storage errors
    }
  }

  let wishes = loadWishes();
  let editingWishId = null;

  const wishForm = document.getElementById("wish-form");
  const wishNameInput = document.getElementById("wish-name");
  const wishMessageInput = document.getElementById("wish-message");
  const wishSubmitBtn = document.getElementById("wish-submit-btn");
  const wishCancelBtn = document.getElementById("wish-cancel-btn");
  const wishesListEl = document.getElementById("wishes-list");

  function renderWishes() {
    wishesListEl.innerHTML = "";
    wishes.forEach((item) => {
      const card = document.createElement("article");
      card.className = "wish-card";

      const p = document.createElement("p");
      p.className = "wish-text font-serif";
      p.textContent = item.message;

      const meta = document.createElement("div");
      meta.className = "wish-meta";

      const author = document.createElement("span");
      author.className = "wish-author font-cinzel";
      author.textContent = `— ${item.name}`;

      const controls = document.createElement("div");
      controls.className = "wish-controls";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "wish-ctrl-btn font-cinzel";
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", () => {
        editingWishId = item.id;
        wishNameInput.value = item.name;
        wishMessageInput.value = item.message;
        wishSubmitBtn.textContent = "UPDATE WISH";
        wishCancelBtn.hidden = false;
        wishNameInput.focus();
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "wish-ctrl-btn wish-ctrl-delete font-cinzel";
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", () => {
        wishes = wishes.filter((w) => w.id !== item.id);
        saveWishes(wishes);
        if (editingWishId === item.id) {
          resetWishForm();
        }
        renderWishes();
      });

      controls.appendChild(editBtn);
      controls.appendChild(delBtn);
      meta.appendChild(author);
      meta.appendChild(controls);
      card.appendChild(p);
      card.appendChild(meta);
      wishesListEl.appendChild(card);
    });
  }

  function resetWishForm() {
    editingWishId = null;
    wishForm.reset();
    wishSubmitBtn.textContent = "SEND WISH";
    wishCancelBtn.hidden = true;
  }

  wishCancelBtn.addEventListener("click", resetWishForm);

  wishForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = wishNameInput.value.trim();
    const message = wishMessageInput.value.trim();
    if (!name || !message) return;

    if (editingWishId) {
      wishes = wishes.map((w) => (w.id === editingWishId ? { ...w, name, message } : w));
    } else {
      wishes.unshift({
        id: `wish-${Date.now()}`,
        name,
        message,
      });
    }

    saveWishes(wishes);
    renderWishes();
    resetWishForm();
  });

  /* -------------------------------------------------------
     INIT
     ------------------------------------------------------- */
  spawnFallingPetals();
  setupScrollReveal();
  buildJanuary2027Calendar();
  startCountdown();
  renderWishes();
})();
