(() => {
  "use strict";

  // 2D Animal Roster (large emojis flipped right toward the finish line)
  const ANIMALS = [
    { emoji: "🐎", name: "Ngựa" },
    { emoji: "🐆", name: "Báo" },
    { emoji: "🐇", name: "Thỏ" },
    { emoji: "🐢", name: "Rùa" },
    { emoji: "🐕", name: "Chó" },
    { emoji: "🐈", name: "Mèo" },
    { emoji: "🦊", name: "Cáo" },
    { emoji: "🦌", name: "Hươu" },
    { emoji: "🦘", name: "Chuột túi" },
    { emoji: "🦓", name: "Ngựa vằn" },
    { emoji: "🐅", name: "Hổ" },
    { emoji: "🐘", name: "Voi" },
    { emoji: "🦒", name: "Hươu cao cổ" },
    { emoji: "🐧", name: "Chim cánh cụt" },
    { emoji: "🦆", name: "Vịt" },
    { emoji: "🦅", name: "Đại bàng" },
    { emoji: "🐝", name: "Ong" },
    { emoji: "🦀", name: "Cua" },
    { emoji: "🦖", name: "Khủng long" },
    { emoji: "🐪", name: "Lạc đà" },
    { emoji: "🦏", name: "Tê giác" },
    { emoji: "🦬", name: "Bò rừng" },
    { emoji: "🦙", name: "Lạc đà không bướu" },
    { emoji: "🐿️", name: "Sóc" },
    { emoji: "🦔", name: "Nhím" },
    { emoji: "🐊", name: "Cá sấu" },
    { emoji: "🦢", name: "Thiên nga" },
    { emoji: "🦩", name: "Hồng hạc" },
    { emoji: "🐓", name: "Gà trống" },
  ];

  const SAMPLE_NAMES = [
    "Minh Anh",
    "Hoàng Nam",
    "Thu Hà",
    "Gia Bảo",
    "Khánh Linh",
    "Đức Mạnh",
    "Ngọc Trâm",
    "Quốc Việt",
  ];

  const WEATHER_THEMES = [
    { id: "sunny", label: "☀️ Nắng rực rỡ", intro: "Trời nắng đẹp, điều kiện đường đua lý tưởng!" },
    { id: "rainy", label: "🌧️ Trời mưa", intro: "Cơn mưa bất chợt khiến đường đua thêm kịch tính!" },
    { id: "snowy", label: "❄️ Tuyết rơi", intro: "Tuyết trắng phủ đầy sân đua, các tay đua giữ thăng bằng!" },
    { id: "night", label: "🌙 Đêm trăng", intro: "Cuộc đua đêm huyền ảo dưới ánh trăng tròn!" },
    { id: "windy", label: "💨 Gió lớn", intro: "Gió thổi mạnh qua sân đua, lá bay rợp trời!" },
    { id: "tornado", label: "🌪️ Lốc xoáy", intro: "Lốc xoáy xuất hiện! Các tay đua bứt tốc vượt bão!" },
    { id: "storm", label: "⛈️ Bão sấm sét", intro: "Bão giông kèm sấm sét rền vang trên đường đua!" },
  ];

  // DOM Elements
  const namesInput = document.getElementById("namesInput");
  const dropZone = document.getElementById("dropZone");
  const countBadge = document.getElementById("countBadge");
  const sampleBtn = document.getElementById("sampleBtn");
  const dedupeBtn = document.getElementById("dedupeBtn");
  const clearBtn = document.getElementById("clearBtn");
  const durationSelect = document.getElementById("durationSelect");
  const weatherSelect = document.getElementById("weatherSelect");
  const dedupeOnStart = document.getElementById("dedupeOnStart");
  const startRaceBtn = document.getElementById("startRaceBtn");
  const quickStartBtn = document.getElementById("quickStartBtn");
  const skipRaceBtn = document.getElementById("skipRaceBtn");
  const raceAgainBtn = document.getElementById("raceAgainBtn");

  const raceStatusBadge = document.getElementById("raceStatusBadge");
  const raceBracketSelect = document.getElementById("raceBracketSelect");
  const raceEventSelect = document.getElementById("raceEventSelect");
  const weatherBadge = document.getElementById("weatherBadge");
  const commentaryText = document.getElementById("commentaryText");
  const trackViewport = document.getElementById("trackViewport");
  const weatherParticles = document.getElementById("weatherParticles");
  const countdownOverlay = document.getElementById("countdownOverlay");
  const countdownText = document.getElementById("countdownText");
  const emptyTrackState = document.getElementById("emptyTrackState");
  const raceTrack = document.getElementById("raceTrack");
  const lanesContainer = document.getElementById("lanesContainer");

  const resultsList = document.getElementById("resultsList");
  const resultsSubtitle = document.getElementById("resultsSubtitle");
  const resultsActions = document.getElementById("resultsActions");
  const copyListBtn = document.getElementById("copyListBtn");
  const copyNamesOnlyBtn = document.getElementById("copyNamesOnlyBtn");
  const exportCsvBtn = document.getElementById("exportCsvBtn");
  const exportPdfBtn = document.getElementById("exportPdfBtn");
  const confettiCanvas = document.getElementById("confettiCanvas");
  const toastEl = document.getElementById("toast");

  // State
  let soundEnabled = true;
  let audioCtx = null;
  let isRacing = false;
  let countdownTimer = null;
  let rafId = null;
  let racers = [];
  let finishedOrder = [];
  let toastTimer = null;
  let currentLeaderIdx = -1;
  let lastCommentaryAt = 0;
  let lastGallopSoundAt = 0;
  let finalSprintAnnounced = false;
  let currentWeatherId = null;
  let tornadoEl = null;
  let tornadoState = { x: 0.3, y: 50, vx: 0.24, vy: 26 };
  let bigGustEl = null;
  let gustState = { active: false, x: -0.15, y: 50, speed: 0.6 };
  let stormFlashEl = null;
  let stormBoltEl = null;

  function applyRandomWeather(isInitial = false) {
    const selectedMode = weatherSelect ? weatherSelect.value : "random";
    let chosen;
    if (selectedMode && selectedMode !== "random") {
      chosen = WEATHER_THEMES.find((w) => w.id === selectedMode) || WEATHER_THEMES[0];
    } else {
      const pool = isInitial
        ? WEATHER_THEMES
        : WEATHER_THEMES.filter((w) => w.id !== currentWeatherId);
      chosen = pool[Math.floor(secureRandom() * pool.length)];
    }
    currentWeatherId = chosen.id;
    tornadoEl = null;
    bigGustEl = null;
    gustState.active = false;
    stormFlashEl = null;
    stormBoltEl = null;

    trackViewport.classList.remove(
      "weather-sunny",
      "weather-rainy",
      "weather-snowy",
      "weather-night",
      "weather-windy",
      "weather-tornado",
      "weather-storm"
    );
    trackViewport.classList.add(`weather-${chosen.id}`);
    weatherBadge.textContent = chosen.label;

    weatherParticles.innerHTML = "";
    if (chosen.id === "rainy") {
      spawnRain(65);
    } else if (chosen.id === "snowy") {
      for (let i = 0; i < 45; i++) {
        const flake = document.createElement("span");
        flake.className = "snow-flake";
        flake.textContent = "❄";
        flake.style.left = `${(Math.random() * 100).toFixed(1)}%`;
        flake.style.fontSize = `${(0.65 + Math.random() * 0.75).toFixed(2)}rem`;
        flake.style.animationDuration = `${(3.2 + Math.random() * 3.0).toFixed(2)}s`;
        flake.style.animationDelay = `${(-Math.random() * 4).toFixed(2)}s`;
        weatherParticles.appendChild(flake);
      }
    } else if (chosen.id === "night") {
      const moon = document.createElement("div");
      moon.className = "night-moon";
      weatherParticles.appendChild(moon);

      for (let i = 0; i < 38; i++) {
        const star = document.createElement("span");
        star.className = "night-star";
        star.style.left = `${(Math.random() * 100).toFixed(1)}%`;
        star.style.top = `${(Math.random() * 28).toFixed(1)}%`;
        star.style.animationDuration = `${(1.2 + Math.random() * 2.0).toFixed(2)}s`;
        star.style.animationDelay = `${(-Math.random() * 2).toFixed(2)}s`;
        weatherParticles.appendChild(star);
      }
    } else if (chosen.id === "windy") {
      spawnWind(22, 16);
      const gust = document.createElement("div");
      gust.className = "big-gust";
      gust.textContent = "💨💨";
      weatherParticles.appendChild(gust);
      bigGustEl = gust;
    } else if (chosen.id === "tornado") {
      spawnWind(18, 14);
      const funnel = document.createElement("span");
      funnel.className = "tornado-funnel";
      funnel.textContent = "🌪️";
      tornadoState = { x: 0.28, y: 48, vx: 0.25, vy: 28 };
      funnel.style.left = `${(tornadoState.x * 100).toFixed(1)}%`;
      funnel.style.top = `${tornadoState.y.toFixed(1)}%`;
      weatherParticles.appendChild(funnel);
      tornadoEl = funnel;
    } else if (chosen.id === "storm") {
      spawnRain(85);
      const flash = document.createElement("div");
      flash.className = "storm-flash";
      weatherParticles.appendChild(flash);
      stormFlashEl = flash;

      const bolt = document.createElement("span");
      bolt.className = "storm-bolt";
      bolt.textContent = "⚡";
      weatherParticles.appendChild(bolt);
      stormBoltEl = bolt;
    }

    return chosen;
  }

  function spawnRain(count) {
    for (let i = 0; i < count; i++) {
      const drop = document.createElement("span");
      drop.className = "rain-drop";
      drop.style.left = `${(Math.random() * 105).toFixed(1)}%`;
      drop.style.animationDuration = `${(0.5 + Math.random() * 0.4).toFixed(2)}s`;
      drop.style.animationDelay = `${(-Math.random() * 1.2).toFixed(2)}s`;
      weatherParticles.appendChild(drop);
    }
  }

  function spawnWind(streakCount, leafCount) {
    for (let i = 0; i < streakCount; i++) {
      const streak = document.createElement("span");
      streak.className = "wind-streak";
      streak.style.top = `${(8 + Math.random() * 86).toFixed(1)}%`;
      streak.style.width = `${(60 + Math.random() * 90).toFixed(0)}px`;
      streak.style.animationDuration = `${(1.1 + Math.random() * 0.9).toFixed(2)}s`;
      streak.style.animationDelay = `${(-Math.random() * 2).toFixed(2)}s`;
      weatherParticles.appendChild(streak);
    }
    const leaves = ["🍃", "🍂", "🌿"];
    for (let i = 0; i < leafCount; i++) {
      const leaf = document.createElement("span");
      leaf.className = "wind-leaf";
      leaf.textContent = leaves[i % leaves.length];
      leaf.style.top = `${(10 + Math.random() * 80).toFixed(1)}%`;
      leaf.style.animationDuration = `${(1.6 + Math.random() * 1.2).toFixed(2)}s`;
      leaf.style.animationDelay = `${(-Math.random() * 2.5).toFixed(2)}s`;
      weatherParticles.appendChild(leaf);
    }
  }

  // Cryptographically strong random float in [0, 1)
  function secureRandom() {
    if (window.crypto && window.crypto.getRandomValues) {
      const buf = new Uint32Array(1);
      window.crypto.getRandomValues(buf);
      return buf[0] / 4294967296;
    }
    return Math.random();
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(secureRandom() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function parseNames(raw, removeEmpty = true) {
    const lines = raw.split(/\r?\n/).map((line) => line.trim());
    return removeEmpty ? lines.filter(Boolean) : lines;
  }

  function updateCountBadge() {
    const names = parseNames(namesInput.value, true);
    const ev = typeof getSelectedRaceEvent === "function" ? getSelectedRaceEvent() : null;
    const unit = ev && ev.isTeam ? "đội" : "VĐV";
    countBadge.textContent = `${names.length} ${unit}`;
    try {
      localStorage.setItem("knvv_race_names", namesInput.value);
    } catch {}
    if (!isRacing) {
      if (names.length >= 2) {
        buildTrack(names);
        setStatus("idle", "Sẵn sàng");
      } else {
        raceTrack.hidden = true;
        emptyTrackState.hidden = false;
      }
    }
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  // Web Audio API Sound Effects
  function ensureAudio() {
    if (!soundEnabled) return null;
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        audioCtx = new AudioContext();
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration = 0.12, type = "sine", volume = 0.12, delay = 0) {
    const ctx = ensureAudio();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playWinnerFanfare() {
    playTone(523.25, 0.14, "triangle", 0.15, 0);
    playTone(659.25, 0.14, "triangle", 0.15, 0.11);
    playTone(783.99, 0.16, "triangle", 0.16, 0.22);
    playTone(1046.5, 0.35, "triangle", 0.18, 0.34);
  }

  function playFinishTick(rank) {
    if (rank === 1) {
      playWinnerFanfare();
    } else if (rank <= 3) {
      playTone(660 + (4 - rank) * 60, 0.12, "triangle", 0.1);
    } else {
      playTone(440 + Math.min(rank, 15) * 12, 0.07, "sine", 0.06);
    }
  }

  // Confetti effect (top rain OR 2 bottom-corner cannons!)
  function launchConfetti(mode = "top") {
    const ctx = confettiCanvas.getContext("2d");
    if (!ctx) return;
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;

    const colors = ["#38bdf8", "#facc15", "#e11d48", "#22d3ee", "#a855f7", "#ffffff"];
    let pieces;

    if (mode === "corners") {
      const w = confettiCanvas.width;
      const h = confettiCanvas.height;
      pieces = [];
      for (let i = 0; i < 80; i++) {
        // Left bottom cannon
        pieces.push({
          x: 20 + Math.random() * 30,
          y: h - 10,
          w: 7 + Math.random() * 6,
          h: 9 + Math.random() * 7,
          vx: 4 + Math.random() * 9,
          vy: -(11 + Math.random() * 10),
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.28,
          color: colors[Math.floor(Math.random() * colors.length)],
        });
        // Right bottom cannon
        pieces.push({
          x: w - 20 - Math.random() * 30,
          y: h - 10,
          w: 7 + Math.random() * 6,
          h: 9 + Math.random() * 7,
          vx: -(4 + Math.random() * 9),
          vy: -(11 + Math.random() * 10),
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.28,
          color: colors[Math.floor(Math.random() * colors.length)],
        });
      }
    } else {
      pieces = Array.from({ length: 110 }, () => ({
        x: Math.random() * confettiCanvas.width,
        y: -20 - Math.random() * 180,
        w: 6 + Math.random() * 6,
        h: 8 + Math.random() * 8,
        vx: (Math.random() - 0.5) * 4,
        vy: 2.5 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.2,
        color: colors[Math.floor(Math.random() * colors.length)],
      }));
    }

    const gravity = mode === "corners" ? 0.28 : 0.06;
    let frame = 0;
    function step() {
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      let active = 0;
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += gravity;
        p.rot += p.vRot;
        if (p.y < confettiCanvas.height + 40) {
          active++;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      }
      frame++;
      if (active > 0 && frame < 230) {
        requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      }
    }
    requestAnimationFrame(step);
  }

  function setStatus(state, text) {
    raceStatusBadge.className = `status-pill status-${state}`;
    raceStatusBadge.textContent = text;
  }

  function setControlsDisabled(disabled) {
    namesInput.disabled = disabled;
    sampleBtn.disabled = disabled;
    dedupeBtn.disabled = disabled;
    clearBtn.disabled = disabled;
    durationSelect.disabled = disabled;
    weatherSelect.disabled = disabled;
    raceBracketSelect.disabled = disabled;
    raceEventSelect.disabled = disabled;
    dedupeOnStart.disabled = disabled;
    startRaceBtn.disabled = disabled;
    quickStartBtn.disabled = disabled;
  }

  function buildTrack(names) {
    const shuffledAnimals = shuffleArray(ANIMALS);
    // Fair Fisher-Yates permutation of racer indices for finish order
    const finishOrderIndices = shuffleArray(names.map((_, idx) => idx));
    const rankByIndex = new Array(names.length);
    finishOrderIndices.forEach((racerIdx, rankIdx) => {
      rankByIndex[racerIdx] = rankIdx; // 0-indexed rank
    });

    const totalDurationSec = Number(durationSelect.value) || 18;
    const minFinish = totalDurationSec * 0.84;
    const maxFinish = totalDurationSec;

    // Generate monotonically increasing finish times for ranks 0..N-1
    // Keep top finishers closer together for exciting photo finishes
    const rankTimes = [];
    let current = minFinish;
    const span = maxFinish - minFinish;
    const weights = Array.from({ length: names.length }, (_, r) =>
      r <= 2 ? 0.22 + secureRandom() * 0.35 : 0.45 + secureRandom()
    );
    const weightSum = weights.reduce((a, b) => a + b, 0);

    for (let r = 0; r < names.length; r++) {
      if (r === 0) {
        rankTimes.push(current);
      } else {
        current += (weights[r] / weightSum) * span;
        rankTimes.push(current);
      }
    }

    lanesContainer.innerHTML = "";
    trackViewport.scrollLeft = 0;

    // Expand track height automatically for larger rosters (e.g. ~25+ racers)
    const dynamicHeight = names.length <= 12
      ? 560
      : Math.min(820, 560 + (names.length - 12) * 18);
    trackViewport.style.height = `${dynamicHeight}px`;

    racers = names.map((name, idx) => {
      const animal = shuffledAnimals[idx % shuffledAnimals.length];
      const targetRank = rankByIndex[idx];
      const finishTimeSec = rankTimes[targetRank];

      const topPct = names.length === 1 ? 50 : 10 + (idx / (names.length - 1)) * 81;

      const racerEl = document.createElement("div");
      racerEl.className = "racer";
      racerEl.style.top = `${topPct.toFixed(2)}%`;
      racerEl.style.zIndex = String(10 + idx);
      racerEl.innerHTML = `
        <div class="racer-nametag" title="${escapeHtml(name)}">${escapeHtml(name)}</div>
        <div class="racer-body">
          <span class="racer-crown" aria-hidden="true">👑</span>
          <span class="racer-fx" aria-hidden="true">💨</span>
          <span class="racer-sprite" title="${animal.name}">${animal.emoji}</span>
          <span class="racer-rank-pill"></span>
        </div>
        <div class="racer-shadow" aria-hidden="true"></div>
      `;

      lanesContainer.appendChild(racerEl);

      return {
        idx,
        name,
        animal,
        targetRank,
        finishTimeMs: finishTimeSec * 1000,
        topPct,
        progress: 0,
        knockOffset: 0,
        slipUntil: 0,
        freezeUntil: 0,
        knockUntil: 0,
        scaredUntil: 0,
        gustBoostUntil: 0,
        gustCooldownUntil: 0,
        tornadoCooldownUntil: 0,
        finished: false,
        actualRank: null,
        el: racerEl,
        fxEl: racerEl.querySelector(".racer-fx"),
        rankPillEl: racerEl.querySelector(".racer-rank-pill"),
        // Stronger wave parameters for dramatic mid-race overtakes
        amp1: 0.09 + secureRandom() * 0.08,
        freq1: (3 + Math.floor(secureRandom() * 3)) * Math.PI,
        phase1: secureRandom() * Math.PI * 2,
        amp2: 0.05 + secureRandom() * 0.05,
        freq2: (5 + Math.floor(secureRandom() * 4)) * Math.PI,
        phase2: secureRandom() * Math.PI * 2,
      };
    });

    emptyTrackState.hidden = true;
    raceTrack.hidden = false;
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function resetResultsUI(totalCount) {
    finishedOrder = [];
    resultsList.innerHTML = `<li class="results-empty">Đang chờ các con vật về đích (0/${totalCount})...</li>`;
    resultsSubtitle.textContent = `0 / ${totalCount} đã về đích`;
    resultsActions.hidden = true;
  }

  function appendResultItem(racer) {
    if (finishedOrder.length === 1) {
      resultsList.innerHTML = "";
    }

    const rank = racer.actualRank;
    const li = document.createElement("li");
    li.className = `result-item${rank <= 3 ? ` rank-${rank}` : ""}`;

    const medal = rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : rank;
    const timeStr = (racer.finishTimeMs / 1000).toFixed(2) + "s";

    li.innerHTML = `
      <span class="result-rank">${medal}</span>
      <span class="result-animal" title="${racer.animal.name}">${racer.animal.emoji}</span>
      <span class="result-name" title="${escapeHtml(racer.name)}">${escapeHtml(racer.name)}</span>
      <span class="result-time">${timeStr}</span>
    `;

    resultsList.appendChild(li);
    resultsSubtitle.textContent = `${finishedOrder.length} / ${racers.length} đã về đích`;
  }

  function markRacerFinished(racer) {
    if (racer.finished) return;
    racer.finished = true;
    racer.progress = 1;
    racer.el.style.left = "100%";
    racer.el.classList.remove("running", "is-boosting", "is-slipped", "is-frozen", "is-knocked", "is-scared", "is-gust-boosted");

    finishedOrder.push(racer);
    const rank = finishedOrder.length;
    racer.actualRank = rank;

    racer.el.classList.add("finished", `rank-${rank}`);
    racer.rankPillEl.textContent = rank === 1 ? "🏆 #1" : `#${rank}`;

    appendResultItem(racer);
    playFinishTick(rank);

    if (rank === 1) {
      racers.forEach((r) => r.el.classList.toggle("is-leader", r === racer));
      commentaryText.textContent = `🏆 ${racer.animal.emoji} ${racer.name} đã xuất sắc cán đích ĐẦU TIÊN!`;
      launchConfetti();
    } else if (rank === 2) {
      commentaryText.textContent = `🥈 ${racer.animal.emoji} ${racer.name} về đích ở vị trí thứ 2!`;
    } else if (rank === 3) {
      commentaryText.textContent = `🥉 ${racer.animal.emoji} ${racer.name} giành hạng 3!`;
    }
  }

  function finishRaceCompletely() {
    isRacing = false;
    cancelAnimationFrame(rafId);
    raceTrack.classList.remove("is-racing");
    skipRaceBtn.hidden = true;
    raceAgainBtn.hidden = false;
    setControlsDisabled(false);
    setStatus("done", "Hoàn tất!");
    resultsSubtitle.textContent = "Đây sẽ là số thứ tự thi của các VĐV";
    resultsActions.hidden = false;
    if (finishedOrder.length > 0) {
      const winner = finishedOrder[0];
      commentaryText.textContent = `🎉 Cuộc đua kết thúc! Quán quân: ${winner.animal.emoji} ${winner.name} (${(winner.finishTimeMs / 1000).toFixed(2)}s)`;
    }
  }

  function startAnimationLoop() {
    const startTs = performance.now();
    let prevTs = startTs;
    currentLeaderIdx = -1;
    lastCommentaryAt = 0;
    lastGallopSoundAt = 0;
    finalSprintAnnounced = false;

    let nextWeatherEventAt = startTs + 1900;

    raceTrack.classList.add("is-racing");
    racers.forEach((r) => r.el.classList.add("running"));
    commentaryText.textContent = "🚦 Các tay đua đã rời vạch xuất phát!";

    function frame(now) {
      const elapsed = now - startTs;
      const dt = Math.max(1, now - prevTs);
      const dtSec = dt / 1000;
      prevTs = now;
      let allDone = true;

      // Subtle rhythmic gallop tick
      if (now - lastGallopSoundAt > 240 && finishedOrder.length < racers.length) {
        lastGallopSoundAt = now;
        playTone(150 + Math.random() * 40, 0.03, "triangle", 0.025);
      }

      // Move tornado actively across the field
      if (currentWeatherId === "tornado" && tornadoEl) {
        tornadoState.x += tornadoState.vx * dtSec;
        tornadoState.y += tornadoState.vy * dtSec;
        if (tornadoState.x > 0.84) {
          tornadoState.x = 0.84;
          tornadoState.vx = -Math.abs(tornadoState.vx);
        } else if (tornadoState.x < 0.12) {
          tornadoState.x = 0.12;
          tornadoState.vx = Math.abs(tornadoState.vx);
        }
        if (tornadoState.y > 82) {
          tornadoState.y = 82;
          tornadoState.vy = -Math.abs(tornadoState.vy);
        } else if (tornadoState.y < 18) {
          tornadoState.y = 18;
          tornadoState.vy = Math.abs(tornadoState.vy);
        }
        tornadoEl.style.left = `${(tornadoState.x * 100).toFixed(1)}%`;
        tornadoEl.style.top = `${tornadoState.y.toFixed(1)}%`;
      }

      // Move big gust wave in windy weather
      if (currentWeatherId === "windy" && bigGustEl && gustState.active) {
        gustState.x += gustState.speed * dtSec;
        bigGustEl.style.left = `${(gustState.x * 100).toFixed(1)}%`;
        bigGustEl.style.top = `${gustState.y.toFixed(1)}%`;
        if (gustState.x > 1.15) {
          gustState.active = false;
          bigGustEl.classList.remove("is-active");
        }
      }

      // Trigger occasional rain slip, snow freeze, big wind gust, or thunderstorm lightning
      if (
        (currentWeatherId === "rainy" ||
          currentWeatherId === "snowy" ||
          currentWeatherId === "windy" ||
          currentWeatherId === "storm") &&
        now >= nextWeatherEventAt
      ) {
        nextWeatherEventAt = now + 2400 + Math.random() * 1700;
        const candidates = racers.filter((r) => {
          if (r.finished) return false;
          const u = elapsed / r.finishTimeMs;
          return u > 0.14 && u < 0.78 && now > r.slipUntil && now > r.freezeUntil && now > r.scaredUntil;
        });

        if (currentWeatherId === "windy" && bigGustEl && !gustState.active) {
          gustState = {
            active: true,
            x: -0.08,
            y: 18 + Math.random() * 64,
            speed: 0.56 + Math.random() * 0.14,
          };
          bigGustEl.classList.add("is-active");
          playTone(380, 0.18, "sine", 0.04);
        } else if (currentWeatherId === "storm" && stormFlashEl && stormBoltEl && candidates.length > 0) {
          const strikeX = 18 + Math.random() * 66;
          stormBoltEl.style.left = `${strikeX.toFixed(1)}%`;
          stormFlashEl.classList.add("is-striking");
          stormBoltEl.classList.add("is-striking");
          setTimeout(() => {
            if (stormFlashEl) stormFlashEl.classList.remove("is-striking");
            if (stormBoltEl) stormBoltEl.classList.remove("is-striking");
          }, 260);
          playTone(85, 0.28, "sawtooth", 0.08);

          const count = Math.min(candidates.length, Math.random() < 0.55 ? 2 : 1);
          const picked = shuffleArray(candidates).slice(0, count);
          picked.forEach((v) => {
            v.scaredUntil = now + 1150;
            v.fxEl.textContent = "😱";
          });
          lastCommentaryAt = now;
          const namesStr = picked.map((v) => `${v.animal.emoji} ${v.name}`).join(" & ");
          commentaryText.textContent = `⛈️ ĐOÀNG! Sét đánh làm ${namesStr} giật mình run sợ đứng khựng lại!`;
        } else if (candidates.length > 0 && (currentWeatherId === "rainy" || currentWeatherId === "snowy")) {
          const victim = candidates[Math.floor(secureRandom() * candidates.length)];
          if (currentWeatherId === "rainy") {
            victim.slipUntil = now + 1150;
            victim.fxEl.textContent = "💫";
            lastCommentaryAt = now;
            commentaryText.textContent = `🌧️ Ối! ${victim.animal.emoji} ${victim.name} bị trượt chân ngã choáng váng!`;
            playTone(260, 0.12, "sawtooth", 0.05);
          } else {
            victim.freezeUntil = now + 1550;
            victim.fxEl.textContent = "❄️";
            lastCommentaryAt = now;
            commentaryText.textContent = `❄️ Brrr! ${victim.animal.emoji} ${victim.name} bị đóng băng, chờ giã đông!`;
            playTone(980, 0.12, "sine", 0.05);
          }
        }
      }

      const pendingFinish = [];
      let leadProgress = -1;
      let leadRacer = null;

      for (const racer of racers) {
        if (racer.finished) continue;

        const u = Math.min(1, elapsed / racer.finishTimeMs);
        if (u >= 1) {
          pendingFinish.push(racer);
        } else {
          allDone = false;

          // Tornado knockback collision
          if (
            currentWeatherId === "tornado" &&
            u < 0.85 &&
            now > racer.tornadoCooldownUntil &&
            Math.abs(racer.progress - tornadoState.x) < 0.08 &&
            Math.abs(racer.topPct - tornadoState.y) < 22
          ) {
            racer.knockOffset = Math.max(-0.14, racer.knockOffset - 0.065);
            racer.knockUntil = now + 650;
            racer.tornadoCooldownUntil = now + 2600;
            racer.fxEl.textContent = "🌀";
            if (now - lastCommentaryAt > 900) {
              lastCommentaryAt = now;
              commentaryText.textContent = `🌪️ ${racer.animal.emoji} ${racer.name} bị lốc xoáy thổi bật lùi lại!`;
            }
            playTone(320, 0.1, "triangle", 0.05);
          }

          // Big wind gust forward boost collision
          if (
            currentWeatherId === "windy" &&
            gustState.active &&
            u < 0.86 &&
            now > racer.gustCooldownUntil &&
            Math.abs(racer.progress - gustState.x) < 0.08 &&
            Math.abs(racer.topPct - gustState.y) < 20
          ) {
            racer.knockOffset = Math.min(0.14, racer.knockOffset + 0.065);
            racer.gustBoostUntil = now + 750;
            racer.gustCooldownUntil = now + 2600;
            racer.fxEl.textContent = "💨";
            if (now - lastCommentaryAt > 900) {
              lastCommentaryAt = now;
              commentaryText.textContent = `💨 Cơn gió lớn đẩy ${racer.animal.emoji} ${racer.name} tiến vọt về gần đích!`;
            }
            playTone(580, 0.09, "sine", 0.05);
          }

          const isSlipped = now < racer.slipUntil && u < 0.9;
          const isFrozen = now < racer.freezeUntil && u < 0.9;
          const isScared = now < racer.scaredUntil && u < 0.9;
          const isKnocked = now < racer.knockUntil;
          const isGustBoosted = now < racer.gustBoostUntil;

          racer.el.classList.toggle("is-slipped", isSlipped);
          racer.el.classList.toggle("is-frozen", isFrozen);
          racer.el.classList.toggle("is-scared", isScared);
          racer.el.classList.toggle("is-knocked", isKnocked);
          racer.el.classList.toggle("is-gust-boosted", isGustBoosted);

          if (isSlipped || isFrozen || isScared) {
            racer.el.classList.remove("is-boosting");
          } else {
            // Smooth curve + dramatic sinusoidal lead changes that vanish at u=0 and u=1
            const envelope = Math.sin(Math.PI * u);
            const wave =
              envelope *
              (racer.amp1 * Math.sin(racer.freq1 * u + racer.phase1) +
                racer.amp2 * Math.sin(racer.freq2 * u + racer.phase2));

            // Decay knockOffset smoothly back toward 0 so final finish order remains fair
            racer.knockOffset *= Math.pow(0.22, dtSec);
            if (u > 0.9) racer.knockOffset *= 0.6;

            const rawTarget = u + wave + racer.knockOffset;
            const candidate = isKnocked || racer.knockOffset < -0.015
              ? Math.min(0.992, Math.max(0.01, rawTarget))
              : Math.min(0.992, Math.max(racer.progress, rawTarget));

            const velocity = (candidate - racer.progress) / dtSec;
            racer.progress = candidate;
            racer.el.style.left = `${(candidate * 100).toFixed(2)}%`;

            // Show turbo boost FX when surging faster than average pace
            const avgPace = 1000 / racer.finishTimeMs;
            const isBoosting = !isKnocked && velocity > avgPace * 1.32 && u > 0.08;
            racer.el.classList.toggle("is-boosting", isBoosting);
            if (isBoosting) {
              racer.fxEl.textContent = u > 0.72 ? "🔥" : "💨";
            }
          }

          if (racer.progress > leadProgress) {
            leadProgress = racer.progress;
            leadRacer = racer;
          }
        }
      }

      // Live leader crown & dramatic commentary (before first finisher crosses)
      if (leadRacer && finishedOrder.length === 0) {
        if (leadRacer.idx !== currentLeaderIdx) {
          const hadPrevious = currentLeaderIdx !== -1;
          currentLeaderIdx = leadRacer.idx;
          racers.forEach((r) => r.el.classList.toggle("is-leader", r.idx === currentLeaderIdx));

          if (hadPrevious && now - lastCommentaryAt > 1100) {
            lastCommentaryAt = now;
            commentaryText.textContent = `⚡ ${leadRacer.animal.emoji} ${leadRacer.name} vừa bứt phá vươn lên dẫn đầu!`;
            playTone(620, 0.08, "sine", 0.05);
          }
        }

        if (!finalSprintAnnounced && leadProgress >= 0.78) {
          finalSprintAnnounced = true;
          lastCommentaryAt = now;
          commentaryText.textContent = `🔥 100m nước rút cuối cùng! ${leadRacer.animal.emoji} ${leadRacer.name} đang giữ vị trí #1!`;
        }
      }

      if (pendingFinish.length > 0) {
        pendingFinish.sort((a, b) => a.finishTimeMs - b.finishTimeMs);
        for (const r of pendingFinish) {
          markRacerFinished(r);
        }
      }

      if (allDone && finishedOrder.length === racers.length) {
        finishRaceCompletely();
      } else {
        rafId = requestAnimationFrame(frame);
      }
    }

    rafId = requestAnimationFrame(frame);
  }

  function runCountdownAndStart() {
    let count = 3;
    countdownOverlay.hidden = false;
    countdownText.textContent = String(count);
    playTone(520, 0.11, "sine", 0.12);

    countdownTimer = setInterval(() => {
      count--;
      if (count > 0) {
        countdownText.textContent = String(count);
        // Re-trigger pop animation
        countdownText.style.animation = "none";
        void countdownText.offsetWidth;
        countdownText.style.animation = "";
        playTone(520, 0.11, "sine", 0.12);
      } else if (count === 0) {
        countdownText.textContent = "XUẤT PHÁT!";
        countdownText.style.animation = "none";
        void countdownText.offsetWidth;
        countdownText.style.animation = "";
        playTone(880, 0.22, "triangle", 0.16);
      } else {
        clearInterval(countdownTimer);
        countdownOverlay.hidden = true;
        setStatus("racing", "Đang đua...");
        skipRaceBtn.hidden = false;
        startAnimationLoop();
      }
    }, 650);
  }

  function startRace() {
    if (isRacing) return;

    const names = parseNames(namesInput.value, dedupeOnStart.checked);
    if (names.length < 2) {
      showToast("Vui lòng nhập ít nhất 2 tên để bắt đầu đua!");
      namesInput.focus();
      return;
    }

    ensureAudio();
    isRacing = true;
    clearInterval(countdownTimer);
    cancelAnimationFrame(rafId);

    setControlsDisabled(true);
    quickStartBtn.hidden = true;
    raceAgainBtn.hidden = true;
    skipRaceBtn.hidden = true;
    setStatus("racing", "Chuẩn bị...");

    const weather = applyRandomWeather(false);
    commentaryText.textContent = weather.intro;

    buildTrack(names);
    resetResultsUI(names.length);
    runCountdownAndStart();
  }

  function skipToFinish() {
    if (!isRacing) return;
    clearInterval(countdownTimer);
    countdownOverlay.hidden = true;
    cancelAnimationFrame(rafId);

    const remaining = racers
      .filter((r) => !r.finished)
      .sort((a, b) => a.targetRank - b.targetRank);

    for (const r of remaining) {
      markRacerFinished(r);
    }
    trackViewport.scrollLeft = trackViewport.scrollWidth;
    finishRaceCompletely();
  }

  // Event Listeners
  namesInput.addEventListener("input", updateCountBadge);

  sampleBtn.addEventListener("click", () => {
    namesInput.value = SAMPLE_NAMES.join("\n");
    updateCountBadge();
    showToast("Đã tải danh sách mẫu 8 người!");
  });

  dedupeBtn.addEventListener("click", () => {
    const names = parseNames(namesInput.value, true);
    const seen = new Set();
    const unique = [];
    for (const n of names) {
      const key = n.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(n);
      }
    }
    const removed = names.length - unique.length;
    namesInput.value = unique.join("\n");
    updateCountBadge();
    showToast(removed > 0 ? `Đã lọc bỏ ${removed} tên trùng.` : "Không có tên trùng lặp.");
  });

  clearBtn.addEventListener("click", () => {
    namesInput.value = "";
    updateCountBadge();
    namesInput.focus();
  });

  weatherSelect.addEventListener("change", () => {
    if (isRacing) return;
    const weather = applyRandomWeather(true);
    commentaryText.textContent =
      weatherSelect.value === "random"
        ? "🎲 Chế độ thời tiết ngẫu nhiên — mỗi lượt đua sẽ đổi cảnh!"
        : weather.intro;
  });

  startRaceBtn.addEventListener("click", startRace);
  quickStartBtn.addEventListener("click", startRace);
  raceAgainBtn.addEventListener("click", startRace);
  skipRaceBtn.addEventListener("click", skipToFinish);

  // Drag & Drop .txt / .csv files
  ["dragenter", "dragover"].forEach((evtName) => {
    dropZone.addEventListener(evtName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!isRacing) dropZone.classList.add("drag-over");
    });
  });

  ["dragleave", "drop"].forEach((evtName) => {
    dropZone.addEventListener(evtName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropZone.classList.remove("drag-over");
    });
  });

  dropZone.addEventListener("drop", (e) => {
    if (isRacing) return;
    const file = e.dataTransfer?.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const isCsv = file.name.toLowerCase().endsWith(".csv");
      const extracted = text
        .split(/\r?\n/)
        .map((line) => {
          const val = isCsv ? line.split(",")[0] : line;
          return val.replace(/^["']|["']$/g, "").trim();
        })
        .filter(Boolean);

      namesInput.value = extracted.join("\n");
      updateCountBadge();
      showToast(`Đã nhập ${extracted.length} tên từ ${file.name}`);
    };
    reader.readAsText(file, "UTF-8");
  });

  // ===== Race Brackets & Events (Bảng A, ...) =====
  const RACE_BRACKETS = [
    {
      id: "bang_a",
      label: "Bảng A",
      events: [
        {
          id: "a_ngu_mon_quyen_nam",
          label: "Đơn luyện Nam - Ngũ Môn Quyền",
          names: [
            "Nguyễn Tiến Lộc",
            "Nguyễn Chí Nam",
            "Bùi Tuấn Anh",
            "Phạm Khánh Duy",
            "Đoàn Đăng Khoa",
            "Nguyễn Đình Kiên",
            "Vương Xuân Thọ",
            "Nguyễn Tiến Minh",
            "Nguyễn Đình Tùng",
          ],
        },
        {
          id: "a_tu_tuong_con_phap_nam",
          label: "Đơn luyện Nam - Tứ Tượng Côn Pháp",
          names: [
            "Nguyễn Tiến Lộc",
            "Nguyễn Việt Anh",
            "Đỗ Nguyễn Quang Sơn",
            "Hoàng Tuấn Anh",
            "Phạm Khánh Duy",
            "Dương Tuấn Đạt",
            "Nguyễn Quý Hòa",
            "Đinh Quang Minh",
            "Trần Khắc Việt",
          ],
        },
        {
          id: "a_long_ho_quyen_nu",
          label: "Đơn luyện Nữ - Long Hổ Quyền",
          names: [
            "Phạm Ngọc Ánh",
            "Nguyễn Thị Phương Thanh",
            "Nguyễn Thị Thu Quỳnh",
            "Nguyễn Diệu Châu",
            "Khương Gia Linh",
            "Vương Thị Bích Ngọc",
          ],
        },
        {
          id: "a_luong_nghi_kiem_phap_nu",
          label: "Đơn luyện Nữ - Tinh Hoa Lưỡng Nghi Kiếm Pháp",
          names: ["Cấn Hằng Nga", "Vũ Thị Kim Oanh"],
        },
        {
          id: "a_dong_doi_nam",
          label: "Quyền Đồng Đội Nam - Long Hổ Quyền",
          isTeam: true,
          names: ["FPL Hải Phòng", "Rooster Squad", "FPOLY Hà Nội", "3 chú gián", "Mr Mmm"],
        },
        {
          id: "a_dong_doi_nu",
          label: "Quyền Đồng Đội Nữ - Thập Tự Quyền",
          isTeam: true,
          names: ["FPL VĨNH PHÚC", "FPT PHOENIX", "FPOLY", "Tam Đa", "Em xinh say HaloHola"],
        },
        {
          id: "a_vo_nhac",
          label: "Võ Nhạc",
          isTeam: true,
          names: ["VMAC", "HolaPeace"],
        },
      ],
    },
    {
      id: "bang_b",
      label: "Bảng B",
      events: [
        {
          id: "b_nhap_mon_quyen_dong_doi",
          label: "Quyền Đồng Đội - Nhập Môn Quyền",
          isTeam: true,
          names: [
            "Tùng Bách Mộc",
            "FPS VĨNH PHÚC",
            "Hắc Long",
            "FPT Polyschool Hà Nam",
            "FPS Nam Định",
            "Bunny Hola",
            "Vovinam FPT Bắc Ninh 3",
            "Ong Mật",
            "Ong Vang",
            "Nặc nô",
            "VMAC Long Vân",
            "Trường THPT FPT Tây Hà Nội 1",
            "Trường THPT FPT Tây Hà Nội 2",
            "FPS Bắc Giang",
            "Powderpuff girls",
            "FSCBG",
            "Vovinam Hana 3",
            "Hola Warriors",
            "THPT FPT Hải Phòng",
          ],
        },
        {
          id: "b_vo_nhac",
          label: "Võ Nhạc",
          isTeam: true,
          names: [
            "Ong Chúa",
            "FPS Bắc GIang",
            "pipapipo",
            "Trường THPT FPT Tây Hà Nội 1",
            "Vovinam Hana 3",
            "Hola Bang Bang",
            "Vườn Hồng 10B3",
            "THPT FPT Hải Phòng",
          ],
        },
      ],
    },
    {
      id: "bang_c",
      label: "Bảng C",
      events: [
        {
          id: "c_nhap_mon_quyen_dong_doi",
          label: "Quyền Đồng Đội - Nhập Môn Quyền",
          isTeam: true,
          names: [
            "Vovinam FPT Bắc Ninh 2",
            "Vovinam FSC THA",
            "FSCBG",
            "Tam ca 877",
            "Tam ca lớp 7A",
            "Vui là chính",
            "À đây là 6A1",
            "Tam ca 866",
            "À đây là 6G1",
            "Đội này chill",
            "Tam ca lớp 8A",
            "Ba bông hoa nhỏ",
            "Vovinam Hana 2",
            "THPT FPT Hải Phòng",
          ],
        },
        {
          id: "c_vo_nhac",
          label: "Võ Nhạc",
          isTeam: true,
          names: [
            "Vovinam FPT Bắc Ninh 2",
            "Vovinam FSC THA",
            "Hội quán Đông Quan",
            "Vovinam Hana 2",
            "THPT FPT Hải Phòng",
          ],
        },
      ],
    },
    {
      id: "bang_d",
      label: "Bảng D",
      events: [
        {
          id: "d_khoi_quyen_dong_doi",
          label: "Quyền Đồng Đội - Khởi Quyền",
          isTeam: true,
          names: [
            "Vovinam FPT Bắc Ninh 1",
            "Vovinam FSC Thanh Hóa",
            "FSCBG",
            "Mầm non võ thuật",
            "Võ sĩ nhí",
            "Biệt đội siêu quậy",
            "À đây là 3A1",
            "Nhỏ mà có võ",
            "Khỉ con lon ton",
            "À đây là 5A1",
            "Vovinam Hana 1",
          ],
        },
        {
          id: "d_vo_nhac",
          label: "Võ Nhạc",
          isTeam: true,
          names: [
            "Vovinam FPT Bắc Ninh 1",
            "Vovinam FSC Thanh Hóa",
            "FSCBG",
            "Em bé Đông Quan",
            "Vovinam Hana 1",
          ],
        },
      ],
    },
  ];

  function getSelectedRaceBracket() {
    return RACE_BRACKETS.find((b) => b.id === raceBracketSelect.value) || RACE_BRACKETS[0];
  }

  function getSelectedRaceEvent() {
    const bracket = getSelectedRaceBracket();
    return bracket.events.find((ev) => ev.id === raceEventSelect.value) || bracket.events[0];
  }

  function getSelectedRaceTitle() {
    const bracket = getSelectedRaceBracket();
    const ev = getSelectedRaceEvent();
    return bracket && ev ? `${bracket.label} — ${ev.label}` : "";
  }

  function populateRaceEvents(bracketId, preferredEventId = null) {
    const bracket = RACE_BRACKETS.find((b) => b.id === bracketId) || RACE_BRACKETS[0];
    raceEventSelect.innerHTML = "";
    bracket.events.forEach((ev) => {
      const opt = document.createElement("option");
      opt.value = ev.id;
      opt.textContent = ev.label;
      raceEventSelect.appendChild(opt);
    });
    if (preferredEventId && bracket.events.some((ev) => ev.id === preferredEventId)) {
      raceEventSelect.value = preferredEventId;
    } else if (bracket.events.length > 0) {
      raceEventSelect.value = bracket.events[0].id;
    }
  }

  function applySelectedRaceEvent(showNotice = true) {
    const ev = getSelectedRaceEvent();
    if (!ev) return;
    namesInput.value = ev.names.join("\n");
    updateCountBadge();
    try {
      localStorage.setItem("knvv_race_bracket_id", raceBracketSelect.value);
      localStorage.setItem("knvv_race_event_id", raceEventSelect.value);
    } catch {}
    if (showNotice) {
      showToast(`Đã nạp ${ev.names.length} tên (${ev.label})`);
    }
  }

  RACE_BRACKETS.forEach((b) => {
    const opt = document.createElement("option");
    opt.value = b.id;
    opt.textContent = b.label;
    raceBracketSelect.appendChild(opt);
  });

  raceBracketSelect.addEventListener("change", () => {
    if (isRacing) return;
    populateRaceEvents(raceBracketSelect.value);
    applySelectedRaceEvent(true);
  });

  raceEventSelect.addEventListener("change", () => {
    if (isRacing) return;
    applySelectedRaceEvent(true);
  });

  // Export & Copy
  copyListBtn.addEventListener("click", async () => {
    if (!finishedOrder.length) return;
    const groupTitle = getSelectedRaceTitle();
    const lines = finishedOrder.map((r) => `${r.actualRank}. ${r.name}`);
    const text = groupTitle ? `${groupTitle}\n${lines.join("\n")}` : lines.join("\n");
    try {
      await navigator.clipboard.writeText(text);
      showToast("Đã sao chép danh sách theo thứ tự 1 → " + finishedOrder.length);
    } catch {
      showToast("Không thể truy cập clipboard.");
    }
  });

  copyNamesOnlyBtn.addEventListener("click", async () => {
    if (!finishedOrder.length) return;
    const text = finishedOrder.map((r) => r.name).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      showToast("Đã sao chép danh sách tên!");
    } catch {
      showToast("Không thể truy cập clipboard.");
    }
  });

  exportCsvBtn.addEventListener("click", () => {
    if (!finishedOrder.length) return;
    const header = "Thứ tự,Tên,Con vật,Thời gian (giây)\n";
    const rows = finishedOrder
      .map((r) => {
        const safeName = `"${r.name.replace(/"/g, '""')}"`;
        return `${r.actualRank},${safeName},${r.animal.name},${(r.finishTimeMs / 1000).toFixed(2)}`;
      })
      .join("\n");
    const blob = new Blob(["\uFEFF" + header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ket-qua-duong-dua.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Đã tải xuống ket-qua-duong-dua.csv");
  });

  // Mode Navigation & Combat Mode Elements
  const backHomeBtn = document.getElementById("backHomeBtn");
  const heroScrollHint = document.getElementById("heroScrollHint");
  const homeModeView = document.getElementById("homeModeView");
  const raceModeView = document.getElementById("raceModeView");
  const combatModeView = document.getElementById("combatModeView");
  const chooseCombatBtn = document.getElementById("chooseCombatBtn");
  const chooseRaceBtn = document.getElementById("chooseRaceBtn");

  const combatGroupSelect = document.getElementById("combatGroupSelect");
  const combatStatusBadge = document.getElementById("combatStatusBadge");
  const createBoxesBtn = document.getElementById("createBoxesBtn");
  const revealAllBoxesBtn = document.getElementById("revealAllBoxesBtn");
  const reshuffleBoxesBtn = document.getElementById("reshuffleBoxesBtn");
  const combatCommentaryText = document.getElementById("combatCommentaryText");
  const blindBoxArena = document.getElementById("blindBoxArena");

  const combatDropZone = document.getElementById("combatDropZone");
  const combatNamesInput = document.getElementById("combatNamesInput");
  const combatCountBadge = document.getElementById("combatCountBadge");
  const combatSampleBtn = document.getElementById("combatSampleBtn");
  const combatDedupeBtn = document.getElementById("combatDedupeBtn");
  const combatClearBtn = document.getElementById("combatClearBtn");
  const combatStartBtn = document.getElementById("combatStartBtn");

  const combatResultsSubtitle = document.getElementById("combatResultsSubtitle");
  const combatResultsActions = document.getElementById("combatResultsActions");
  const combatCopyBtn = document.getElementById("combatCopyBtn");
  const combatExportCsvBtn = document.getElementById("combatExportCsvBtn");
  const combatExportPdfBtn = document.getElementById("combatExportPdfBtn");
  const combatResultsList = document.getElementById("combatResultsList");

  function printResultsAsPdf({ title, groupName, columns, rows }) {
    const logoUrl = new URL("logo.png", window.location.href).href;
    const nowStr = new Date().toLocaleString("vi-VN");
    const safeTitle = escapeHtml(title);
    const safeGroup = groupName ? escapeHtml(groupName) : "Chưa đặt tên bảng đấu";

    const thHtml = columns.map((col) => `<th>${escapeHtml(col)}</th>`).join("");
    const trHtml = rows
      .map(
        (row) =>
          `<tr class="${row.highlight ? "row-highlight" : ""}">${row.cells
            .map((c) => `<td>${escapeHtml(String(c))}</td>`)
            .join("")}</tr>`
      )
      .join("");

    const docHtml = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <title>${safeTitle}</title>
  <style>
    @page { size: A4; margin: 16mm; }
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      color: #0f172a;
      margin: 0;
      padding: 0;
    }
    .pdf-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 2px solid #0284c7;
      padding-bottom: 12px;
      margin-bottom: 16px;
    }
    .pdf-logo {
      height: 54px;
      width: auto;
      background: #060a14;
      padding: 6px 12px;
      border-radius: 8px;
    }
    .pdf-title-wrap { text-align: right; }
    .pdf-title {
      margin: 0;
      font-size: 18px;
      font-weight: 800;
      color: #0369a1;
      text-transform: uppercase;
    }
    .pdf-sub {
      margin: 4px 0 0;
      font-size: 12px;
      color: #475569;
    }
    .pdf-meta {
      display: flex;
      justify-content: space-between;
      background: #f1f5f9;
      border-radius: 8px;
      padding: 10px 14px;
      margin-bottom: 16px;
      font-size: 13px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
    }
    th, td {
      border: 1px solid #cbd5e1;
      padding: 8px 10px;
      text-align: left;
    }
    th {
      background: #0f172a;
      color: #f8fafc;
      font-weight: 700;
    }
    tr:nth-child(even) td {
      background: #f8fafc;
    }
    tr.row-highlight td {
      background: #fef9c3;
      font-weight: 700;
    }
  </style>
</head>
<body>
  <div class="pdf-header">
    <img src="${logoUrl}" alt="FPT Khơi Nguồn Võ Việt" class="pdf-logo" />
    <div class="pdf-title-wrap">
      <h1 class="pdf-title">${safeTitle}</h1>
      <p class="pdf-sub">FPT Khơi Nguồn Võ Việt 2026</p>
    </div>
  </div>
  <div class="pdf-meta">
    <div><strong>Bảng đấu:</strong> ${safeGroup}</div>
    <div><strong>Thời gian xuất:</strong> ${escapeHtml(nowStr)}</div>
  </div>
  <table>
    <thead><tr>${thHtml}</tr></thead>
    <tbody>${trHtml}</tbody>
  </table>
</body>
</html>`;

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const frameDoc = iframe.contentWindow.document;
    frameDoc.open();
    frameDoc.write(docHtml);
    frameDoc.close();

    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
      setTimeout(() => iframe.remove(), 1500);
    }, 350);
  }

  exportPdfBtn.addEventListener("click", () => {
    if (!finishedOrder.length) return;
    const groupTitle = getSelectedRaceTitle();
    printResultsAsPdf({
      title: "Kết quả thứ tự thi đấu - Quyền & Võ nhạc",
      groupName: groupTitle,
      columns: ["Thứ tự", "Họ và tên", "Con vật", "Thời gian (giây)"],
      rows: finishedOrder.map((r) => ({
        highlight: r.actualRank === 1,
        cells: [r.actualRank, r.name, r.animal.name, (r.finishTimeMs / 1000).toFixed(2)],
      })),
    });
  });

  // Init: restore saved bracket/event or default to Bảng A first event
  try {
    const savedBracketId = localStorage.getItem("knvv_race_bracket_id");
    const savedEventId = localStorage.getItem("knvv_race_event_id");
    const saved = localStorage.getItem("knvv_race_names");
    const validBracketId = RACE_BRACKETS.some((b) => b.id === savedBracketId)
      ? savedBracketId
      : RACE_BRACKETS[0].id;
    raceBracketSelect.value = validBracketId;
    populateRaceEvents(validBracketId, savedEventId);

    if (saved !== null && saved.trim().length > 0) {
      namesInput.value = saved;
    } else {
      const ev = getSelectedRaceEvent();
      namesInput.value = ev ? ev.names.join("\n") : SAMPLE_NAMES.join("\n");
    }
  } catch {
    raceBracketSelect.value = RACE_BRACKETS[0].id;
    populateRaceEvents(RACE_BRACKETS[0].id);
    const ev = getSelectedRaceEvent();
    namesInput.value = ev ? ev.names.join("\n") : SAMPLE_NAMES.join("\n");
  }
  applyRandomWeather(true);
  updateCountBadge();

  // ===== Mode Switching & Scroll-Driven Hero =====
  let currentMode = "home";

  function updateHeroScroll() {
    if (currentMode !== "home") return;
    const maxScroll = 240;
    const p = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    document.body.style.setProperty("--hero-p", p.toFixed(4));
    document.body.classList.toggle("hero-revealed", p > 0.35);
  }

  window.addEventListener("scroll", () => {
    if (currentMode === "home") {
      requestAnimationFrame(updateHeroScroll);
    }
  }, { passive: true });

  if (heroScrollHint) {
    heroScrollHint.addEventListener("click", () => {
      window.scrollTo({ top: 260, behavior: "smooth" });
    });
  }

  function switchView(mode) {
    currentMode = mode;
    const isHome = mode === "home";
    document.body.classList.toggle("on-home", isHome);
    if (!isHome) {
      document.body.classList.remove("hero-revealed");
      document.body.style.removeProperty("--hero-p");
    }
    homeModeView.hidden = !isHome;
    if (heroScrollHint) heroScrollHint.hidden = !isHome;
    raceModeView.hidden = mode !== "race";
    combatModeView.hidden = mode !== "combat";
    backHomeBtn.hidden = isHome;
    window.scrollTo({ top: 0, behavior: "auto" });
    if (isHome) {
      updateHeroScroll();
    }
  }

  // Initialize landing hero state
  switchView("home");

  chooseRaceBtn.addEventListener("click", () => switchView("race"));
  chooseCombatBtn.addEventListener("click", () => switchView("combat"));
  backHomeBtn.addEventListener("click", () => {
    if (isRacing) {
      clearInterval(countdownTimer);
      cancelAnimationFrame(rafId);
      countdownOverlay.hidden = true;
      isRacing = false;
      setControlsDisabled(false);
      quickStartBtn.hidden = false;
      skipRaceBtn.hidden = true;
      raceAgainBtn.hidden = true;
      raceTrack.classList.remove("is-racing");
      setStatus("idle", "Sẵn sàng");
    }
    switchView("home");
  });

  // ===== Combat Mode: Blind Box Pairing & Official Brackets =====
  const COMBAT_BRACKETS = [
    {
      id: "nam_55_60",
      label: "Đối kháng nam - Hạng cân 55–60kg",
      names: [
        "Nguyễn Tấn Dũng",
        "Bùi Công Nam",
        "Bùi Bảo Nam",
        "Nguyễn Công Hiếu",
        "Nguyễn Bằng Giang",
        "Đỗ Quốc Đại",
        "Nguyễn Ngọc Anh",
        "Đức Thọ Hoàng",
        "Phạm Tuấn Tú",
        "Lê Quang Lợi",
        "Trần Nam Tiến",
        "Ngô Quang Anh",
        "Hoàng Văn Tý",
        "Phạm Tùng Lâm",
        "Nguyễn Công Nam",
        "Vũ Hải Phong",
        "Nguyễn Duy Khánh",
        "Nguyễn Quang Minh",
        "Trương Văn Hải",
        "Vũ Đức Duy",
        "Bùi Anh Tuấn",
        "Nguyễn Thế Hiệp",
        "Nguyễn Đức Thiên",
        "Lê Công Tây",
        "Đinh Quang Minh",
        "Hoàng Hải Minh",
        "Nguyễn Văn Nhật",
        "Nguyễn Đình Tùng",
        "Đặng Khánh Hưng",
      ],
    },
    {
      id: "nam_60_65",
      label: "Đối kháng nam - Hạng cân 60–65kg",
      names: [
        "Ngô Đức Hiệp",
        "Bùi Bảo Đức",
        "Đặng Tuấn Anh",
        "Nguyễn Phú Khang",
        "Phạm Anh Tuấn",
        "Phạm Minh Ngọc",
        "Nguyễn Đình Đạt",
        "Dương Minh",
        "Trần Kắc Dũng",
        "Nguyễn Thanh Hải",
        "Đỗ Nguyễn Quang Sơn",
        "Nông Khánh Hưng",
        "Đỗ Hoàng Khắc Đoàn",
        "Trần Nguyên Anh",
        "Đinh Xuân Sơn",
        "Trần Hoàng Long",
        "Nguyễn Đức Cường",
        "Trần Xuân Duy",
      ],
    },
    {
      id: "nam_65_70",
      label: "Đối kháng nam - Hạng cân 65–70kg",
      names: [
        "Lê Duy",
        "Nguyễn Đỗ Việt Quang",
        "Nguyễn Đức Việt",
        "Lê Khả Thành",
        "Trần Tiến Anh",
        "Nguyễn Thành Nam",
        "Vũ Hoàng Anh",
        "Nguyễn Ngọc Đại",
        "Trần Tiến Dũng",
        "Đỗ Tuấn Thắng",
      ],
    },
    {
      id: "nu_45_50",
      label: "Đối kháng nữ - Hạng cân 45–50kg",
      names: [
        "Hà Khánh Huyền",
        "Vũ Thị Phương Anh",
        "Đỗ Hải Minh",
        "Vũ Thị Hiền Mai",
        "Hồ Ngọc Diệp",
        "Nguyễn Quỳnh Chi",
        "Nguyễn Phương Uyên",
        "Cầm Thị Thùy Linh",
        "Cấn Hằng Nga",
        "Đỗ Thị Huyền Trang",
      ],
    },
    {
      id: "nu_50_55",
      label: "Đối kháng nữ - Hạng cân 50–55kg",
      names: [
        "Nguyễn Thị Hồng Nhung",
        "Phạm Ngọc Ánh",
        "Ngô Thị Hải Hằng",
        "Lê Thị Lan Anh",
        "Nguyễn Thị Hằng",
      ],
    },
  ];

  let combatBoxes = []; // { id, type: 'secret' | 'pair', title, fighters: string[], opened: boolean, el: HTMLElement }
  let combatSecretOpened = true;

  function getSelectedCombatBracketLabel() {
    if (!combatGroupSelect || !combatGroupSelect.value) return "";
    const found = COMBAT_BRACKETS.find((b) => b.id === combatGroupSelect.value);
    return found ? found.label : "";
  }

  COMBAT_BRACKETS.forEach((b) => {
    const opt = document.createElement("option");
    opt.value = b.id;
    opt.textContent = b.label;
    combatGroupSelect.appendChild(opt);
  });

  combatGroupSelect.addEventListener("change", () => {
    const bracket = COMBAT_BRACKETS.find((b) => b.id === combatGroupSelect.value);
    try {
      localStorage.setItem("knvv_combat_bracket_id", combatGroupSelect.value);
    } catch {}

    if (bracket) {
      combatNamesInput.value = bracket.names.join("\n");
      updateCombatCount();
      combatBoxes = [];
      blindBoxArena.innerHTML = `
        <div class="blindbox-empty">
          <div class="empty-animals" aria-hidden="true">🎁 🥊 ⚜️</div>
          <p>Đã nạp <strong>${bracket.names.length} thí sinh</strong> của bảng <strong>${escapeHtml(bracket.label)}</strong>. Nhấn <strong>🎁 Tạo hộp mù!</strong> để bắt đầu.</p>
        </div>
      `;
      combatStatusBadge.className = "status-pill status-idle";
      combatStatusBadge.textContent = "Sẵn sàng";
      createBoxesBtn.hidden = false;
      revealAllBoxesBtn.hidden = true;
      reshuffleBoxesBtn.hidden = true;
      combatCommentaryText.textContent = `🏆 Đã chọn bảng: ${bracket.label}. Nhấn "Tạo hộp mù!" để chia cặp đấu.`;
      updateCombatResultsUI();
      showToast(`Đã nạp ${bracket.names.length} thí sinh!`);
    }
  });

  function updateCombatCount() {
    const names = parseNames(combatNamesInput.value, true);
    combatCountBadge.textContent = `${names.length} VĐV`;
    try {
      localStorage.setItem("knvv_combat_names", combatNamesInput.value);
    } catch {}
  }

  combatNamesInput.addEventListener("input", updateCombatCount);

  combatSampleBtn.addEventListener("click", () => {
    combatNamesInput.value = [...SAMPLE_NAMES, "Thảo Vy"].join("\n");
    updateCombatCount();
    showToast("Đã tải danh sách mẫu 9 người (có Hộp Mù Secret)!");
  });

  combatDedupeBtn.addEventListener("click", () => {
    const names = parseNames(combatNamesInput.value, true);
    const seen = new Set();
    const unique = [];
    for (const n of names) {
      const key = n.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(n);
      }
    }
    const removed = names.length - unique.length;
    combatNamesInput.value = unique.join("\n");
    updateCombatCount();
    showToast(removed > 0 ? `Đã lọc bỏ ${removed} tên trùng.` : "Không có tên trùng lặp.");
  });

  combatClearBtn.addEventListener("click", () => {
    combatNamesInput.value = "";
    updateCombatCount();
    combatNamesInput.focus();
  });

  // Drag & drop for combat textarea
  ["dragenter", "dragover"].forEach((evt) => {
    combatDropZone.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      combatDropZone.classList.add("drag-over");
    });
  });
  ["dragleave", "drop"].forEach((evt) => {
    combatDropZone.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      combatDropZone.classList.remove("drag-over");
    });
  });
  combatDropZone.addEventListener("drop", (e) => {
    const file = e.dataTransfer?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const isCsv = file.name.toLowerCase().endsWith(".csv");
      const extracted = text
        .split(/\r?\n/)
        .map((line) => (isCsv ? line.split(",")[0] : line).replace(/^["']|["']$/g, "").trim())
        .filter(Boolean);
      combatNamesInput.value = extracted.join("\n");
      updateCombatCount();
      showToast(`Đã nhập ${extracted.length} tên từ ${file.name}`);
    };
    reader.readAsText(file, "UTF-8");
  });

  function updateCombatResultsUI() {
    const openedBoxes = combatBoxes.filter((b) => b.opened);
    const total = combatBoxes.length;
    combatResultsSubtitle.textContent = `${openedBoxes.length} / ${total} hộp đã mở`;

    if (openedBoxes.length === 0) {
      combatResultsList.innerHTML = `<li class="results-empty">Kết quả từng cặp đấu (và Hộp Mù Secret nếu lẻ) sẽ hiện tại đây sau khi bạn mở hộp.</li>`;
      combatResultsActions.hidden = true;
      return;
    }

    combatResultsList.innerHTML = "";
    openedBoxes.forEach((box) => {
      const li = document.createElement("li");
      if (box.type === "secret") {
        li.className = "result-item combat-result-secret";
        li.innerHTML = `
          <span class="result-rank">⚜️</span>
          <span class="result-name"><strong>Hộp Mù Secret (Đặc cách):</strong> ${escapeHtml(box.fighters[0])}</span>
        `;
      } else {
        li.className = "result-item";
        li.innerHTML = `
          <span class="result-rank">${box.pairIndex}</span>
          <span class="result-name">${escapeHtml(box.fighters[0])} <span style="color:#fb7185;font-weight:800;">🆚</span> ${escapeHtml(box.fighters[1])}</span>
        `;
      }
      combatResultsList.appendChild(li);
    });

    if (openedBoxes.length === total) {
      combatStatusBadge.className = "status-pill status-done";
      combatStatusBadge.textContent = "Đã mở hết!";
      combatResultsActions.hidden = false;
      revealAllBoxesBtn.hidden = true;
      combatCommentaryText.textContent = "🎉 Tất cả hộp mù đã được mở! Danh sách cặp đấu đã hoàn tất.";
    } else {
      combatResultsActions.hidden = false;
    }
  }

  function openSingleBox(box, skipSuspense = false) {
    if (box.opened || box.isOpening) return;
    if (box.type === "pair" && !combatSecretOpened) {
      showToast("Số lượng lẻ — hãy mở Hộp Mù Secret ở trên trước nhé!");
      const secretBox = combatBoxes.find((b) => b.type === "secret");
      if (secretBox && secretBox.el) {
        secretBox.el.classList.remove("is-shaking");
        void secretBox.el.offsetWidth;
        secretBox.el.classList.add("is-shaking");
      }
      return;
    }

    box.isOpening = true;
    const hintEl = box.el.querySelector(".box-tap-hint");
    const useSuspense = box.type === "secret" && !skipSuspense;

    if (useSuspense) {
      box.el.classList.add("is-suspense");
      if (hintEl) hintEl.textContent = "⏳ Đang mở khóa hộp bí mật...";
      combatCommentaryText.textContent =
        "⚜️ Đang mở Hộp Mù Secret... Ai sẽ là người may mắn tiến thẳng vào vòng trong?!";

      // Rising suspense drumbeat ticks
      for (let step = 0; step < 8; step++) {
        playTone(300 + step * 55, 0.07, "triangle", 0.07, step * 0.22);
      }

      // Phase 2 (~0.95s): Open lid & launch flying mystery card hovering in mid-air
      setTimeout(() => {
        box.el.classList.remove("is-suspense");
        box.el.classList.add("is-lid-opening");
        const cardEl = box.el.querySelector(".secret-flying-card");
        if (cardEl) cardEl.textContent = "❓ ??? ❓";
        if (hintEl) hintEl.textContent = "Sẽ là ai đây?";
        playTone(660, 0.14, "sine", 0.11);
      }, 950);

      // Phase 3 (~2.2s): Reveal winner name on hovering card + fire 2 bottom-corner confetti cannons!
      setTimeout(() => {
        box.isOpening = false;
        box.el.classList.remove("is-lid-opening");
        box.opened = true;
        box.el.classList.add("is-opened");
        combatSecretOpened = true;

        const titleEl = box.el.querySelector(".box-title");
        const cardEl = box.el.querySelector(".secret-flying-card");
        if (titleEl) titleEl.textContent = "⚜️ Hộp Mù Secret · Tiến thẳng vòng trong";
        if (cardEl) cardEl.textContent = `🌟 ${box.fighters[0]}`;
        if (hintEl) hintEl.textContent = "Chúc mừng bạn!";

        combatCommentaryText.textContent = `⚜️ Hộp Mù Secret đã mở! ${box.fighters[0]} tiến thẳng vào vòng trong! Giờ hãy mở các hộp cặp đấu bên dưới.`;
        playWinnerFanfare();
        launchConfetti("corners");
        updateCombatResultsUI();
      }, 2200);
      return;
    }

    // Pair box: snappy lid-opening chest animation (~380ms, no 2s delay)
    box.el.classList.add("is-pair-opening");
    if (hintEl) hintEl.textContent = "Đang mở hộp...";
    playTone(box.type === "secret" ? 784 : 587, 0.12, "triangle", 0.14);

    setTimeout(() => {
      box.isOpening = false;
      box.el.classList.remove("is-shaking", "is-suspense", "is-lid-opening", "is-pair-opening");
      box.opened = true;
      box.el.classList.add("is-opened");

      if (box.type === "secret") {
        combatSecretOpened = true;
        const titleEl = box.el.querySelector(".box-title");
        const cardEl = box.el.querySelector(".secret-flying-card");
        if (titleEl) titleEl.textContent = "⚜️ Hộp Mù Secret · Tiến thẳng vòng trong";
        if (cardEl) cardEl.textContent = `🌟 ${box.fighters[0]}`;
        if (hintEl) hintEl.textContent = "Chúc mừng bạn!";
        combatCommentaryText.textContent = `⚜️ Hộp Mù Secret đã mở! ${box.fighters[0]} tiến thẳng vào vòng trong!`;
        playWinnerFanfare();
        launchConfetti("corners");
      } else {
        box.el.innerHTML = `
          <span class="box-title">🥊 ${box.title}</span>
          <div class="box-matchup">
            <span class="box-fighter">${escapeHtml(box.fighters[0])}</span>
            <span class="box-vs">VS</span>
            <span class="box-fighter">${escapeHtml(box.fighters[1])}</span>
          </div>
        `;
        combatCommentaryText.textContent = `🥊 ${box.title}: ${box.fighters[0]} đối đầu ${box.fighters[1]}!`;
        playTone(880, 0.15, "triangle", 0.12);
      }

      updateCombatResultsUI();
    }, 280);
  }

  function createBlindBoxes() {
    const names = parseNames(combatNamesInput.value, true);
    if (names.length < 2) {
      showToast("Vui lòng nhập ít nhất 2 tên để chia cặp!");
      combatNamesInput.focus();
      return;
    }

    ensureAudio();
    const shuffled = shuffleArray(names);
    combatBoxes = [];
    blindBoxArena.innerHTML = "";

    const hasOdd = shuffled.length % 2 === 1;
    combatSecretOpened = !hasOdd;

    if (hasOdd) {
      const secretWinner = shuffled.shift();
      const secretStage = document.createElement("div");
      secretStage.className = "secret-box-stage";

      const hint = document.createElement("div");
      hint.className = "secret-stage-hint";
      hint.textContent = `⚠️ Có ${names.length} thí sinh (số lẻ) — Mở hộp mù secret để tìm thí sinh may mắn tiến thẳng vào vòng trong!`;
      secretStage.appendChild(hint);

      const secretEl = document.createElement("button");
      secretEl.type = "button";
      secretEl.className = "blind-box is-secret";
      secretEl.innerHTML = `
        <span class="box-title">⚜️ Hộp Mù Secret</span>
        <div class="secret-chest" aria-hidden="true">
          <div class="secret-glow-beam"></div>
          <div class="secret-flying-card">❓ ??? ❓</div>
          <div class="secret-lid"></div>
          <div class="secret-base">⚜️</div>
        </div>
        <span class="box-tap-hint">Bấm để mở hộp bí mật</span>
      `;

      const secretBox = {
        id: "secret",
        type: "secret",
        title: "Hộp Mù Secret",
        fighters: [secretWinner],
        opened: false,
        el: secretEl,
      };
      secretEl.addEventListener("click", () => openSingleBox(secretBox));
      combatBoxes.push(secretBox);
      secretStage.appendChild(secretEl);
      blindBoxArena.appendChild(secretStage);
    }

    const grid = document.createElement("div");
    grid.className = "pair-boxes-grid";

    for (let i = 0; i < shuffled.length; i += 2) {
      const pairIndex = i / 2 + 1;
      const title = `Cặp đấu ${pairIndex}`;
      const boxEl = document.createElement("button");
      boxEl.type = "button";
      boxEl.className = "blind-box";
      boxEl.innerHTML = `
        <span class="box-title">🥊 ${title}</span>
        <div class="pair-chest" aria-hidden="true">
          <div class="pair-glow-beam"></div>
          <div class="pair-lid"></div>
          <div class="pair-base">🥊</div>
        </div>
        <span class="box-tap-hint">Bấm để mở cặp</span>
      `;

      const pairBox = {
        id: `pair_${pairIndex}`,
        type: "pair",
        pairIndex,
        title,
        fighters: [shuffled[i], shuffled[i + 1]],
        opened: false,
        el: boxEl,
      };
      boxEl.addEventListener("click", () => openSingleBox(pairBox));
      combatBoxes.push(pairBox);
      grid.appendChild(boxEl);
    }

    blindBoxArena.appendChild(grid);

    combatStatusBadge.className = "status-pill status-racing";
    combatStatusBadge.textContent = "Đang bốc thăm";
    createBoxesBtn.hidden = true;
    revealAllBoxesBtn.hidden = false;
    reshuffleBoxesBtn.hidden = false;

    combatCommentaryText.textContent = hasOdd
      ? `⚜️ Đã tạo 1 hộp mù Secret + ${shuffled.length / 2} hộp mù cặp đấu. Hãy mở hộp mù Secret trước!`
      : `🎁 Đã tạo ${shuffled.length / 2} hộp mù cặp đấu! Bấm vào từng hộp để mở.`;

    updateCombatResultsUI();
    playTone(660, 0.14, "triangle", 0.12);
  }

  createBoxesBtn.addEventListener("click", createBlindBoxes);
  combatStartBtn.addEventListener("click", createBlindBoxes);
  reshuffleBoxesBtn.addEventListener("click", createBlindBoxes);

  revealAllBoxesBtn.addEventListener("click", () => {
    const unopened = combatBoxes.filter((b) => !b.opened);
    if (!unopened.length) return;
    // Open secret first, then pairs sequentially
    const ordered = [
      ...unopened.filter((b) => b.type === "secret"),
      ...unopened.filter((b) => b.type === "pair"),
    ];
    ordered.forEach((box, i) => {
      setTimeout(() => {
        if (box.type === "secret") combatSecretOpened = true;
        openSingleBox(box, true);
      }, i * 320);
    });
  });

  combatCopyBtn.addEventListener("click", async () => {
    const opened = combatBoxes.filter((b) => b.opened);
    if (!opened.length) return;
    const groupTitle = getSelectedCombatBracketLabel();
    const lines = opened.map((b) =>
      b.type === "secret"
        ? `⚜️ Hộp Mù Secret (Đặc cách): ${b.fighters[0]}`
        : `${b.pairIndex}. ${b.fighters[0]} vs ${b.fighters[1]}`
    );
    const text = groupTitle ? `${groupTitle}\n${lines.join("\n")}` : lines.join("\n");
    try {
      await navigator.clipboard.writeText(text);
      showToast("Đã sao chép danh sách cặp đấu!");
    } catch {
      showToast("Không thể truy cập clipboard.");
    }
  });

  combatExportCsvBtn.addEventListener("click", () => {
    const opened = combatBoxes.filter((b) => b.opened);
    if (!opened.length) return;
    const header = "Loại/Trận,Thí sinh 1,Thí sinh 2\n";
    const rows = opened
      .map((b) => {
        const f1 = `"${(b.fighters[0] || "").replace(/"/g, '""')}"`;
        const f2 = b.fighters[1] ? `"${b.fighters[1].replace(/"/g, '""')}"` : '""';
        return `"${b.title}",${f1},${f2}`;
      })
      .join("\n");
    const blob = new Blob(["\uFEFF" + header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ket-qua-doi-khang.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Đã tải xuống ket-qua-doi-khang.csv");
  });

  combatExportPdfBtn.addEventListener("click", () => {
    const opened = combatBoxes.filter((b) => b.opened);
    if (!opened.length) return;
    const groupTitle = getSelectedCombatBracketLabel();
    printResultsAsPdf({
      title: "Kết quả bốc thăm ghép cặp - Đối kháng",
      groupName: groupTitle,
      columns: ["Trận / Loại", "Thí sinh 1", "Thí sinh 2"],
      rows: opened.map((b) => ({
        highlight: b.type === "secret",
        cells:
          b.type === "secret"
            ? ["Hộp Mù Secret (Đặc cách vòng trong)", b.fighters[0], "—"]
            : [b.title, b.fighters[0], b.fighters[1]],
      })),
    });
  });

  // Init combat bracket & names
  try {
    const savedBracketId = localStorage.getItem("knvv_combat_bracket_id");
    const savedCombat = localStorage.getItem("knvv_combat_names");
    if (savedBracketId && COMBAT_BRACKETS.some((b) => b.id === savedBracketId)) {
      combatGroupSelect.value = savedBracketId;
      if (savedCombat !== null && savedCombat.trim().length > 0) {
        combatNamesInput.value = savedCombat;
      } else {
        const bracket = COMBAT_BRACKETS.find((b) => b.id === savedBracketId);
        combatNamesInput.value = bracket.names.join("\n");
      }
    } else if (savedCombat !== null && savedCombat.trim().length > 0) {
      combatNamesInput.value = savedCombat;
    } else {
      combatGroupSelect.value = COMBAT_BRACKETS[0].id;
      combatNamesInput.value = COMBAT_BRACKETS[0].names.join("\n");
    }
  } catch {
    combatGroupSelect.value = COMBAT_BRACKETS[0].id;
    combatNamesInput.value = COMBAT_BRACKETS[0].names.join("\n");
  }
  updateCombatCount();
})();
