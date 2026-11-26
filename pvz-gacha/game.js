(() => {
  "use strict";

  const VIEW = { width: 1280, height: 720 };
  const MAP = { width: 3000, height: 2000 };
  const PLAY_BOUNDS = { left: 92, top: 92, right: MAP.width - 92, bottom: MAP.height - 92 };
  const ROUND_SECONDS = 35;
  const TAU = Math.PI * 2;

  const CARD_TYPES = {
    function: { label: "功能卡", accent: "#4d9c5e" },
    stat: { label: "数值卡", accent: "#d8852f" },
    battle: { label: "战斗卡", accent: "#d64b3f" },
  };

  const RARITIES = {
    common: { label: "普通", color: "#f4eed8", weight: 70 },
    uncommon: { label: "罕见", color: "#78d67b", weight: 22 },
    rare: { label: "稀有", color: "#6bb8ff", weight: 7 },
    legendary: { label: "传说", color: "#ffd34e", weight: 1 },
  };

  const CARD_DEFS = {
    peashooter: {
      name: "豌豆射手",
      type: "battle",
      rarity: "common",
      art: "assets/sprites/peashooter.webp",
      subtitle: "五株环绕 · 自动索敌",
      effect:
        "生成 <strong>5 株豌豆射手</strong>环绕玩家，持续向最近的僵尸发射豌豆。",
    },
    repeater: {
      name: "双发射手",
      type: "battle",
      rarity: "uncommon",
      art: "assets/sprites/repeater.webp",
      subtitle: "双发豌豆 · 三张合成",
      effect:
        "生成 <strong>5 株双发射手</strong>环绕玩家，每次齐射 <strong>2 颗豌豆</strong>。",
    },
    gatling: {
      name: "机枪射手",
      type: "battle",
      rarity: "rare",
      art: "assets/sprites/gatling.webp",
      subtitle: "五株环绕 · 四连发",
      effect:
        "生成 <strong>5 株机枪射手</strong>环绕玩家，每次齐射 <strong>4 颗豌豆</strong>。",
    },
    threepeater: {
      name: "三发射手",
      type: "battle",
      rarity: "rare",
      art: "assets/sprites/threepeater.webp",
      subtitle: "豌豆联动 · 扇形弹幕",
      effect:
        "生成 <strong>5 株三发射手</strong>。每有一张豌豆类卡牌，每次齐射额外 <strong>+1 发</strong>。",
    },
    torchwood: {
      name: "火炬树桩",
      type: "battle",
      rarity: "rare",
      art: "assets/sprites/torchwood.webp",
      subtitle: "点火 · 伤害翻倍",
      effect:
        "所有豌豆变为火焰豌豆，<strong>伤害 ×2</strong>，并附带小范围溅射。",
    },
    imitater: {
      name: "模仿者",
      type: "battle",
      rarity: "rare",
      art: "assets/sprites/imitater.webp",
      subtitle: "复制左侧卡牌",
      effect:
        "复制左侧相邻卡牌的完整效果。调整卡组顺序，可以改变它模仿的对象。",
    },
    goldimitater: {
      name: "金模仿者",
      type: "battle",
      rarity: "legendary",
      art: "assets/sprites/imitater.webp",
      subtitle: "复制全部上阵卡",
      effect:
        "战备阶段使用：将<strong>所有卡槽中的卡牌</strong>各复制一张到背包，然后消耗自身。",
    },
    goldmarigold: {
      name: "金盏花",
      type: "function",
      rarity: "rare",
      art: "assets/sprites/marigold.webp",
      subtitle: "刷新三张补给 ×2",
      effect:
        "将当前<strong>三张补给卡连续刷新两次</strong>，本次抽卡次数不变，随后消耗。",
    },
    silvermarigold: {
      name: "银盏花",
      type: "function",
      rarity: "common",
      art: "assets/sprites/marigold.webp",
      subtitle: "刷新三张补给 ×1",
      effect:
        "将当前<strong>三张补给卡刷新一次</strong>，本次抽卡次数不变，随后消耗。",
    },
    fertilizer: {
      name: "花肥",
      type: "function",
      rarity: "uncommon",
      art: "assets/sprites/fertilizer.svg",
      subtitle: "获得 1 袋花肥",
      effect:
        "获得 <strong>1 袋花肥</strong>。战备阶段扩容消耗依次为 1、2、3、4 袋。",
    },
    wallnut: {
      name: "坚果",
      type: "stat",
      rarity: "uncommon",
      art: "assets/sprites/wallnut.webp",
      subtitle: "生命上限 +25",
      effect: "生命上限 <strong>+25</strong>，并立即回复 <strong>25 点生命</strong>。",
    },
    sunflower: {
      name: "太阳花",
      type: "battle",
      rarity: "common",
      art: "assets/sprites/sunflower.webp",
      subtitle: "每两回合 +1 抽",
      effect:
        "上阵后每两轮提供 <strong>1 次额外抽卡</strong>。三张太阳花可合成双子向日葵。",
    },
    twinsunflower: {
      name: "双子向日葵",
      type: "battle",
      rarity: "rare",
      art: "assets/sprites/twinsunflower.webp",
      subtitle: "每回合 +1 抽",
      effect:
        "上阵后<strong>每轮提供 1 次额外抽卡</strong>，重复获得可叠加。",
    },
    cherrybomb: {
      name: "樱桃炸弹",
      type: "stat",
      rarity: "rare",
      art: "assets/sprites/cherrybomb.webp",
      subtitle: "全伤害 +25%",
      effect: "所有来源的伤害 <strong>+25%</strong>，重复获得可叠加。",
    },
  };

  const CARD_ORDER = Object.keys(CARD_DEFS);
  const DRAW_POOL = Object.keys(CARD_DEFS);
  const ORBIT_TYPES = new Set(["peashooter", "repeater", "gatling", "threepeater"]);
  const ART_PATHS = Object.fromEntries(CARD_ORDER.map((id) => [id, CARD_DEFS[id].art]));
  ART_PATHS.starfruit = "assets/sprites/starfruit.webp";
  ART_PATHS.zombieWalk = "assets/sprites/zombie-walk.webp";
  ART_PATHS.footballWalk = "assets/sprites/football-walk.webp";

  const ZOMBIE_SHEET = {
    width: 608,
    height: 496,
    frameWidth: 76,
    frameHeight: 124,
    columns: 8,
    frames: 29,
  };

  const FOOTBALL_SHEET = {
    frameWidth: 117,
    frameHeight: 151,
    columns: 7,
    frames: 13,
  };

  const $ = (id) => document.getElementById(id);
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const lerp = (from, to, amount) => from + (to - from) * amount;
  const randomRange = (min, max) => min + Math.random() * (max - min);
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const pick = (array) => array[Math.floor(Math.random() * array.length)];

  const dom = {};
  let canvas;
  let ctx;
  let lawnCanvas;
  let lawnSunlightGradient = null;
  let vignetteGradient = null;
  let dpr = 1;
  let cssWidth = 1280;
  let cssHeight = 720;
  let hudAccumulator = 0;
  let speedMultiplier = 1;
  let renderQualityCap = 2;
  let fpsSampleTime = 0;
  let fpsSampleFrames = 0;
  let lastTime = performance.now();
  let realTime = 0;
  let state = "title";
  let elapsed = 0;
  let roundElapsed = 0;
  let round = 1;
  let runId = 0;
  let cardUid = 1;
  let deck = [];
  let backpack = [];
  let fertilizerBags = 0;
  let permanent = { maxHp: 0, regen: 0, damageMult: 0, slots: 0 };
  let level = 1;
  let xp = 0;
  let pendingXp = 0;
  let stats = null;
  let player = null;
  let camera = { x: MAP.width / 2 - VIEW.width / 2, y: MAP.height / 2 - VIEW.height / 2 };
  let zombies = [];
  let bullets = [];
  let particles = [];
  let floaters = [];
  let orbitPlants = [];
  let ambientZombies = [];
  let orbitAngle = 0;
  let spawnTimer = 0;
  let packTimer = 0;
  let shake = 0;
  let totalKills = 0;
  let totalDamage = 0;
  let totalShots = 0;
  let draft = null;
  let drawNotes = [];
  let toastToken = 0;
  let audioContext = null;
  let soundEnabled = true;
  let lastShootSoundAt = 0;
  let lastHitSoundAt = 0;
  let previousStateBeforePause = "playing";
  const keys = new Set();
  const pointer = { active: false, id: null, x: 0, y: 0 };
  const images = {};

  function cacheDom() {
    const ids = [
      "game-canvas",
      "stage",
      "hud",
      "healthText",
      "healthFill",
      "levelText",
      "xpText",
      "xpFill",
      "luckText",
      "powerText",
      "regenText",
      "slotText",
      "bagText",
      "roundLabel",
      "timeLabel",
      "roundFill",
      "roundStar",
      "killLabel",
      "gameSpeedButton",
      "speedButtonText",
      "deckPanel",
      "deckCount",
      "deckCards",
      "waveBanner",
      "waveBannerText",
      "toast",
      "titleScreen",
      "startButton",
      "howButton",
      "howPanel",
      "draftScreen",
      "draftKicker",
      "draftTitle",
      "draftStep",
      "draftRemaining",
      "offerGrid",
      "skipDrawButton",
      "toPrepButton",
      "draftResultText",
      "prepScreen",
      "prepTitle",
      "prepStats",
      "prepHint",
      "prepSlotCount",
      "prepSlots",
      "recipeList",
      "specialActions",
      "backpackPanel",
      "backpackCount",
      "backpackCards",
      "startNextRoundButton",
      "pauseScreen",
      "pauseDeck",
      "resumeButton",
      "endRunButton",
      "restartFromPauseButton",
      "pauseButton",
      "muteButton",
      "endScreen",
      "endCard",
      "endEyebrow",
      "endTitle",
      "endCopy",
      "resultTime",
      "resultKills",
      "resultDamage",
      "resultCards",
      "resultDeck",
      "restartButton",
      "homeButton",
      "hitVignette",
      "loadingBadge",
    ];
    for (const id of ids) dom[id] = $(id);
    canvas = dom["game-canvas"];
    ctx = canvas.getContext("2d", { alpha: false, desynchronized: true });
  }

  function loadImage(source) {
    return new Promise((resolve) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => resolve(null);
      image.src = source;
    });
  }

  async function loadAssets() {
    const entries = await Promise.all(
      Object.entries(ART_PATHS).map(async ([key, source]) => [key, await loadImage(source)]),
    );
    for (const [key, image] of entries) images[key] = image;
    dom.loadingBadge.classList.add("is-hidden");
    dom.startButton.disabled = false;
  }

  function resizeCanvas() {
    const rect = dom.stage.getBoundingClientRect();
    cssWidth = rect.width || VIEW.width;
    cssHeight = rect.height || VIEW.height;
    const maxPixels = 6000000;
    const budgetRatio = Math.sqrt(maxPixels / Math.max(1, cssWidth * cssHeight));
    dpr = clamp(
      Math.min(window.devicePixelRatio || 1, renderQualityCap, budgetRatio),
      0.35,
      2,
    );
    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
  }

  function seededRandom(seed) {
    let value = seed >>> 0;
    return () => {
      value = (value * 1664525 + 1013904223) >>> 0;
      return value / 4294967296;
    };
  }

  function buildLawn() {
    const buffer = document.createElement("canvas");
    buffer.width = MAP.width;
    buffer.height = MAP.height;
    const brush = buffer.getContext("2d");
    const rand = seededRandom(73921);

    const base = brush.createLinearGradient(0, 0, MAP.width, MAP.height);
    base.addColorStop(0, "#72b94c");
    base.addColorStop(0.48, "#59a43c");
    base.addColorStop(1, "#478c35");
    brush.fillStyle = base;
    brush.fillRect(0, 0, MAP.width, MAP.height);

    for (let y = 0; y < MAP.height; y += 96) {
      brush.fillStyle = y % 192 === 0 ? "rgba(221, 239, 126, 0.055)" : "rgba(20, 74, 28, 0.045)";
      brush.fillRect(0, y, MAP.width, 96);
      brush.strokeStyle = "rgba(38, 100, 34, 0.09)";
      brush.lineWidth = 2;
      brush.beginPath();
      brush.moveTo(0, y + 0.5);
      brush.lineTo(MAP.width, y + 0.5);
      brush.stroke();
    }

    for (let x = 0; x < MAP.width; x += 96) {
      brush.strokeStyle = "rgba(225, 247, 161, 0.035)";
      brush.lineWidth = 1;
      brush.beginPath();
      brush.moveTo(x + 0.5, 0);
      brush.lineTo(x + 0.5, MAP.height);
      brush.stroke();
    }

    for (let i = 0; i < 1500; i += 1) {
      const x = rand() * MAP.width;
      const y = rand() * MAP.height;
      const length = 3 + rand() * 7;
      const lean = -2 + rand() * 4;
      brush.strokeStyle =
        rand() > 0.72 ? "rgba(194, 228, 91, 0.3)" : "rgba(30, 102, 35, 0.22)";
      brush.lineWidth = 0.8 + rand() * 0.7;
      brush.beginPath();
      brush.moveTo(x, y + length);
      brush.quadraticCurveTo(x + lean * 0.4, y + length * 0.45, x + lean, y);
      brush.stroke();
    }

    for (let i = 0; i < 160; i += 1) {
      const x = rand() * MAP.width;
      const y = rand() * MAP.height;
      const radius = 1.5 + rand() * 2.6;
      brush.fillStyle =
        rand() > 0.55 ? "rgba(255, 247, 197, 0.5)" : "rgba(246, 225, 90, 0.42)";
      brush.beginPath();
      brush.arc(x, y, radius, 0, TAU);
      brush.fill();
    }

    for (let i = 0; i < 34; i += 1) {
      const x = 180 + rand() * (MAP.width - 360);
      const y = 160 + rand() * (MAP.height - 320);
      const size = 9 + rand() * 17;
      brush.fillStyle = "rgba(37, 104, 36, 0.14)";
      brush.beginPath();
      brush.ellipse(x, y, size * 1.5, size * 0.55, rand() * Math.PI, 0, TAU);
      brush.fill();
    }

    // Thick hedge frame makes the oversized lawn feel contained.
    const edge = 72;
    brush.save();
    brush.fillStyle = "#315f2d";
    brush.fillRect(0, 0, MAP.width, edge);
    brush.fillRect(0, MAP.height - edge, MAP.width, edge);
    brush.fillRect(0, 0, edge, MAP.height);
    brush.fillRect(MAP.width - edge, 0, edge, MAP.height);
    brush.fillStyle = "rgba(10, 42, 23, 0.34)";
    brush.fillRect(edge, edge, MAP.width - edge * 2, 13);
    brush.fillRect(edge, MAP.height - edge - 13, MAP.width - edge * 2, 13);
    brush.fillRect(edge, edge, 13, MAP.height - edge * 2);
    brush.fillRect(MAP.width - edge - 13, edge, 13, MAP.height - edge * 2);
    brush.restore();

    for (let i = 0; i < 380; i += 1) {
      const side = Math.floor(rand() * 4);
      let x;
      let y;
      if (side < 2) {
        x = rand() * MAP.width;
        y = side === 0 ? rand() * edge : MAP.height - rand() * edge;
      } else {
        x = side === 2 ? rand() * edge : MAP.width - rand() * edge;
        y = rand() * MAP.height;
      }
      brush.fillStyle = `rgba(${28 + Math.floor(rand() * 32)}, ${
        76 + Math.floor(rand() * 42)
      }, 38, 0.5)`;
      brush.beginPath();
      brush.ellipse(x, y, 10 + rand() * 17, 5 + rand() * 9, rand() * TAU, 0, TAU);
      brush.fill();
    }

    lawnCanvas = buffer;
  }

  function makePlayer(x = MAP.width / 2, y = MAP.height / 2) {
    return {
      x,
      y,
      radius: 29,
      vx: 0,
      vy: 0,
      facingX: 1,
      facingY: 0,
      hp: 100,
      maxHp: 100,
      regen: 0.25,
      starTimer: 0.1,
      starAngle: -Math.PI / 2,
      invuln: 0,
      hitPulse: 0,
      dashTimer: 0,
      dashCooldown: 0,
      dashX: 1,
      dashY: 0,
      trailTimer: 0,
    };
  }

  function createCard(id) {
    return { uid: `card-${cardUid++}`, id };
  }

  function cardName(card) {
    return CARD_DEFS[card.id]?.name || "未知卡牌";
  }

  function effectiveCardId(cards, index) {
    const card = cards[index];
    if (!card) return null;
    if (card.id === "goldimitater") return null;
    if (card.id !== "imitater") return card.id;
    for (let i = index - 1; i >= 0; i -= 1) {
      if (cards[i].id !== "imitater") return cards[i].id;
    }
    return null;
  }

  function resolveCardTarget(cards, index) {
    if (cards[index]?.id !== "imitater") return null;
    for (let i = index - 1; i >= 0; i -= 1) {
      if (cards[i].id !== "imitater") return cards[i];
    }
    return null;
  }

  function calculateStats() {
    const next = {
      maxHp: 100 + permanent.maxHp,
      regen: 0.25 + permanent.regen,
      damageMult: 1 + permanent.damageMult,
      slots: 5 + permanent.slots,
      flame: false,
      peaClassCount: 0,
      orbitCounts: { peashooter: 0, repeater: 0, gatling: 0, threepeater: 0 },
    };

    deck.forEach((_, index) => {
      const effectId = effectiveCardId(deck, index);
      if (!effectId) return;
      if (effectId === "torchwood") next.flame = true;
      if (ORBIT_TYPES.has(effectId)) {
        next.orbitCounts[effectId] += 5;
        next.peaClassCount += 1;
      }
    });

    next.slots = clamp(next.slots, 5, 9);
    return next;
  }

  function rebuildOrbitPlants() {
    const nextPlants = [];
    let index = 0;
    deck.forEach((_, cardIndex) => {
      const effectId = effectiveCardId(deck, cardIndex);
      if (!ORBIT_TYPES.has(effectId)) return;
      for (let i = 0; i < 5; i += 1) {
        nextPlants.push({
          type: effectId,
          slot: index,
          x: player.x,
          y: player.y,
          aimX: 1,
          aimY: 0,
          cooldown: randomRange(0.12, 0.75),
          firePulse: 0,
          bobSeed: Math.random() * TAU,
        });
        index += 1;
      }
    });
    orbitPlants = nextPlants;
  }

  function recalculateDeck({ fullHeal = false, preserveRatio = false } = {}) {
    const oldStats = stats;
    const oldMax = player?.maxHp || 100;
    const oldRatio = player ? clamp(player.hp / Math.max(1, oldMax), 0, 1) : 1;
    stats = calculateStats();
    rebuildOrbitPlants();

    if (player) {
      player.maxHp = stats.maxHp;
      player.regen = stats.regen;
      if (fullHeal) player.hp = player.maxHp;
      else if (preserveRatio) player.hp = clamp(stats.maxHp * oldRatio, 1, stats.maxHp);
      else player.hp = clamp(player.hp, 0, player.maxHp);
    }

    updateDeckUI();
    updateHud();
    return oldStats;
  }

  function initAudio() {
    if (audioContext) return;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    audioContext = new AudioCtor();
    audioContext.resume?.().catch(() => {});
  }

  function tone(frequency, duration = 0.08, type = "sine", volume = 0.025, slide = 0) {
    if (!soundEnabled || !audioContext || audioContext.state !== "running") return;
    const now = audioContext.currentTime;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    if (slide) oscillator.frequency.linearRampToValueAtTime(frequency + slide, now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.01);
  }

  function show(element) {
    element?.classList.remove("is-hidden");
    element?.classList.add("fade-in");
  }

  function hide(element) {
    element?.classList.add("is-hidden");
    element?.classList.remove("fade-in");
  }

  function formatTime(seconds) {
    const safe = Math.max(0, Math.ceil(seconds));
    return `${String(Math.floor(safe / 60)).padStart(2, "0")}:${String(safe % 60).padStart(2, "0")}`;
  }

  function xpNeededForLevel(currentLevel) {
    return 25 + (currentLevel - 1) * 20;
  }

  function luckTier() {
    return Math.floor(level / 5);
  }

  function rarityWeight(rarity) {
    const base = RARITIES[rarity].weight;
    if (rarity === "common") return base;
    return base * (1 + luckTier() * 0.18);
  }

  function setDeckVisible(visible) {
    if (visible) show(dom.deckPanel);
    else hide(dom.deckPanel);
  }

  function setHudVisible(visible) {
    if (visible) show(dom.hud);
    else hide(dom.hud);
  }

  function showToast(message, duration = 1600, variant = "") {
    toastToken += 1;
    const token = toastToken;
    dom.toast.textContent = message;
    dom.toast.className = `toast show${variant ? ` ${variant}` : ""}`;
    window.setTimeout(() => {
      if (token === toastToken) dom.toast.className = "toast";
    }, duration);
  }

  function showBonus(message) {
    showToast(message, 1450, "bonus");
  }

  function showWaveBanner(title) {
    dom.waveBannerText.textContent = title;
    dom.waveBanner.classList.remove("show");
    void dom.waveBanner.offsetWidth;
    dom.waveBanner.classList.add("show");
  }

  function getCardAccent(id) {
    return CARD_TYPES[CARD_DEFS[id].type].accent;
  }

  function sortedOrbitCount() {
    return orbitPlants.length;
  }

  function createDeckCardElement(card, options = {}) {
    const definition = CARD_DEFS[card.id];
    const rarity = RARITIES[definition.rarity];
    const element = document.createElement("button");
    element.type = "button";
    element.className = "deck-card";
    element.dataset.uid = card.uid;
    element.dataset.card = card.id;
    element.dataset.rarity = definition.rarity;
    element.style.setProperty("--accent", getCardAccent(card.id));
    element.style.setProperty("--rarity-color", rarity.color);
    element.draggable = Boolean(options.draggable);
    element.title = options.draggable
      ? options.source === "backpack"
        ? "拖到卡槽上阵"
        : "拖动调整顺序，拖到背包可卸下"
      : definition.subtitle;

    const image = document.createElement("img");
    image.className = "deck-card-image";
    image.src = definition.art;
    image.alt = "";
    element.appendChild(image);

    const copy = document.createElement("div");
    copy.className = "deck-card-copy";
    const name = document.createElement("strong");
    name.textContent = definition.name;
    const subtitle = document.createElement("span");
    const index = options.source === "backpack" ? -1 : deck.findIndex((entry) => entry.uid === card.uid);
    const target = index >= 0 ? resolveCardTarget(deck, index) : null;
    subtitle.textContent = target
      ? `${rarity.label} · 模仿 ${cardName(target)}`
      : `${rarity.label} · ${definition.subtitle}`;
    copy.append(name, subtitle);
    element.appendChild(copy);

    const rarityDot = document.createElement("span");
    rarityDot.className = "rarity-dot";
    rarityDot.title = rarity.label;
    element.appendChild(rarityDot);

    if (options.draggable) attachDeckDragEvents(element, options.source || "active");
    return element;
  }

  function updateDeckUI() {
    if (!stats || !dom.deckCards) return;
    dom.deckCards.replaceChildren();
    dom.deckCount.textContent = `${deck.length} / ${stats.slots}`;
    dom.slotText.textContent = `卡槽 ${deck.length} / ${stats.slots}`;
    dom.bagText.textContent = `背包 ${backpack.length}`;

    deck.forEach((card) => {
      dom.deckCards.appendChild(
        createDeckCardElement(card, {
          draggable: state !== "playing",
          source: "active",
        }),
      );
    });

    const minimumEmpty = Math.max(0, Math.min(5, stats.slots) - deck.length);
    for (let i = 0; i < minimumEmpty; i += 1) {
      const empty = document.createElement("div");
      empty.className = "deck-empty";
      empty.setAttribute("aria-hidden", "true");
      dom.deckCards.appendChild(empty);
    }

    if (state === "paused") renderPauseDeck();
    if (state === "prep") renderPreparation();
  }

  function attachDeckDragEvents(element, source) {
    element.addEventListener("dragstart", (event) => {
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData(
        "text/plain",
        JSON.stringify({ uid: element.dataset.uid, source }),
      );
      element.classList.add("dragging");
    });
    element.addEventListener("dragend", () => element.classList.remove("dragging"));
    element.addEventListener("dragover", (event) => {
      event.preventDefault();
      element.classList.add("drag-over");
    });
    element.addEventListener("dragleave", () => element.classList.remove("drag-over"));
    element.addEventListener("drop", (event) => {
      event.preventDefault();
      event.stopPropagation();
      element.classList.remove("drag-over");
      const toUid = element.dataset.uid;
      try {
        const payload = JSON.parse(event.dataTransfer.getData("text/plain"));
        if (source === "active") reorderDeck(payload.uid, toUid);
        else equipFromBackpack(payload.uid, toUid);
      } catch {
        // Ignore drags from outside the game.
      }
    });
  }

  function reorderDeck(fromUid, toUid) {
    if (!fromUid || !toUid || fromUid === toUid || state === "playing") return;
    const fromIndex = deck.findIndex((card) => card.uid === fromUid);
    const toIndex = deck.findIndex((card) => card.uid === toUid);
    if (fromIndex < 0 || toIndex < 0) return;
    const [card] = deck.splice(fromIndex, 1);
    deck.splice(toIndex, 0, card);
    recalculateDeck();
    if (state !== "paused") showToast("卡牌顺序已调整", 900);
    tone(440, 0.05, "triangle", 0.025, 90);
  }

  function renderPauseDeck() {
    if (!dom.pauseDeck || !stats) return;
    dom.pauseDeck.replaceChildren();
    deck.forEach((card) => {
      dom.pauseDeck.appendChild(
        createDeckCardElement(card, { draggable: false, source: "active" }),
      );
    });
  }

  function updateHud() {
    if (!player || !stats) return;
    const remaining = Math.max(0, ROUND_SECONDS - roundElapsed);
    const hpRatio = clamp(player.hp / player.maxHp, 0, 1);
    dom.healthFill.style.width = `${hpRatio * 100}%`;
    dom.healthFill.classList.toggle("is-low", hpRatio <= 0.3);
    dom.healthText.textContent = `${Math.ceil(player.hp)} / ${player.maxHp}`;
    const neededXp = xpNeededForLevel(level);
    dom.levelText.textContent = `LV.${level}`;
    dom.xpText.textContent = `${xp} / ${neededXp}${pendingXp > 0 ? ` (+${pendingXp})` : ""}`;
    dom.xpFill.style.width = `${clamp(xp / neededXp, 0, 1) * 100}%`;
    dom.luckText.textContent = `出货加成 +${Math.round(luckTier() * 18)}%`;
    dom.powerText.textContent = `伤害 ×${stats.damageMult.toFixed(2)}`;
    dom.regenText.textContent = `回血 +${stats.regen.toFixed(2)}/s`;
    dom.slotText.textContent = `卡槽 ${deck.length} / ${stats.slots}`;
    dom.bagText.textContent = `背包 ${backpack.length}`;
    dom.roundLabel.textContent = `第 ${round} 轮`;
    dom.timeLabel.textContent = formatTime(remaining);
    const progress = clamp(roundElapsed / ROUND_SECONDS, 0, 1);
    dom.roundFill.style.width = `${progress * 100}%`;
    dom.roundStar.style.left = `${progress * 100}%`;
    dom.killLabel.textContent = `已击败 ${totalKills}`;
    dom.deckCount.textContent = `${deck.length} / ${stats.slots}`;
  }

  function setHitFeedback() {
    dom.hitVignette.style.opacity = "0.82";
  }

  function updateHitFeedback(dt) {
    if (!player) return;
    const current = Number(dom.hitVignette.style.opacity || 0);
    if (current > 0) {
      dom.hitVignette.style.opacity = String(Math.max(0, current - dt * 2.8));
    }
  }

  function setTitleState() {
    state = "title";
    elapsed = 0;
    roundElapsed = 0;
    hudAccumulator = 0;
    round = 1;
    draft = null;
    deck = [createCard("peashooter")];
    backpack = [];
    fertilizerBags = 0;
    level = 1;
    xp = 0;
    pendingXp = 0;
    permanent = { maxHp: 0, regen: 0, damageMult: 0, slots: 0 };
    player = makePlayer();
    stats = calculateStats();
    player.maxHp = stats.maxHp;
    player.hp = player.maxHp;
    rebuildOrbitPlants();
    spawnAmbientZombies();
    camera.x = MAP.width / 2 - VIEW.width / 2;
    camera.y = MAP.height / 2 - VIEW.height / 2;
    setHudVisible(false);
    setDeckVisible(false);
    hide(dom.draftScreen);
    hide(dom.prepScreen);
    hide(dom.pauseScreen);
    hide(dom.endScreen);
    show(dom.titleScreen);
    updateHud();
  }

  function spawnAmbientZombies() {
    ambientZombies = [
      { x: player.x + 310, y: player.y - 30, phase: 0.4, size: 1.1 },
      { x: player.x + 470, y: player.y + 170, phase: 2.1, size: 0.9 },
      { x: player.x - 360, y: player.y + 180, phase: 4.4, size: 1.25 },
      { x: player.x + 580, y: player.y - 220, phase: 1.2, size: 0.72 },
      { x: player.x - 510, y: player.y - 190, phase: 3.7, size: 0.86 },
    ];
  }

  function beginRun() {
    initAudio();
    runId += 1;
    state = "playing";
    setGameSpeed(1);
    elapsed = 0;
    roundElapsed = 0;
    hudAccumulator = 0;
    round = 1;
    totalKills = 0;
    totalDamage = 0;
    totalShots = 0;
    shake = 0;
    zombies = [];
    bullets = [];
    particles = [];
    floaters = [];
    draft = null;
    drawNotes = [];
    pointer.active = false;
    deck = [createCard("peashooter")];
    backpack = [];
    fertilizerBags = 0;
    level = 1;
    xp = 0;
    pendingXp = 0;
    permanent = { maxHp: 0, regen: 0, damageMult: 0, slots: 0 };
    player = makePlayer();
    player.hp = player.maxHp;
    stats = calculateStats();
    player.maxHp = stats.maxHp;
    player.hp = player.maxHp;
    rebuildOrbitPlants();

    hide(dom.titleScreen);
    hide(dom.draftScreen);
    hide(dom.prepScreen);
    hide(dom.pauseScreen);
    hide(dom.endScreen);
    setHudVisible(true);
    setDeckVisible(true);
    recalculateDeck({ fullHeal: true });
    updateHud();
    startRound(1);
    tone(330, 0.08, "triangle", 0.04, 140);
    window.setTimeout(() => tone(520, 0.13, "triangle", 0.035, 120), 90);
  }

  function startRound(nextRound) {
    round = nextRound;
    roundElapsed = 0;
    spawnTimer = 0.15;
    packTimer = 4.8;
    showWaveBanner(`第 ${round} 轮`);
    tone(160, 0.16, "sawtooth", 0.025, 70);
    spawnRing(7, true);
  }

  function finishRound() {
    startDraft(round);
  }

  function endRun() {
    if (state === "lost") return;
    state = "lost";
    pointer.active = false;
    setHudVisible(false);
    setDeckVisible(false);
    hide(dom.pauseScreen);
    hide(dom.draftScreen);
    hide(dom.prepScreen);

    dom.endCard.classList.add("loss");
    dom.endEyebrow.textContent = "LAWN OVERRUN";
    dom.endTitle.textContent = "防线被突破了";
    dom.endCopy.textContent = `你坚持到了第 ${round} 轮。下一次，试试不同的卡牌路线。`;
    dom.resultTime.textContent = `第 ${round} 轮`;
    dom.resultKills.textContent = String(totalKills);
    dom.resultDamage.textContent = Math.round(totalDamage).toLocaleString("zh-CN");
    dom.resultCards.textContent = `${deck.length} 上阵 / ${backpack.length} 背包`;
    dom.resultDeck.replaceChildren();
    deck.forEach((card) => {
      const mini = document.createElement("div");
      mini.className = "result-mini-card";
      const image = document.createElement("img");
      image.src = CARD_DEFS[card.id].art;
      image.alt = "";
      const name = document.createElement("span");
      name.textContent = CARD_DEFS[card.id].name;
      mini.append(image, name);
      dom.resultDeck.appendChild(mini);
    });
    show(dom.endScreen);
    tone(180, 0.2, "sawtooth", 0.04, -70);
  }

  function togglePause() {
    if (state === "playing") {
      previousStateBeforePause = state;
      state = "paused";
      dom.toast.classList.remove("show");
      renderPauseDeck();
      show(dom.pauseScreen);
    } else if (state === "paused") {
      state = previousStateBeforePause || "playing";
      hide(dom.pauseScreen);
    }
  }

  function toggleMute() {
    soundEnabled = !soundEnabled;
    dom.muteButton.querySelector(".sound-on").textContent = soundEnabled ? "♪" : "×";
    dom.muteButton.title = soundEnabled ? "静音" : "开启声音";
    if (soundEnabled) {
      initAudio();
      tone(440, 0.06, "sine", 0.025, 60);
    }
  }

  function setGameSpeed(nextSpeed, notify = false) {
    speedMultiplier = nextSpeed === 1.5 ? 1.5 : 1;
    const active = speedMultiplier !== 1;
    dom.speedButtonText.textContent = active ? "1.5×" : "1×";
    dom.gameSpeedButton.classList.toggle("is-active", active);
    dom.gameSpeedButton.setAttribute("aria-pressed", String(active));
    dom.gameSpeedButton.title = active ? "恢复 1 倍速" : "切换至 1.5 倍速";
    if (notify) {
      showToast(active ? "战斗速度 1.5×" : "战斗速度 1×", 900);
      tone(active ? 520 : 390, 0.05, "triangle", 0.02, active ? 80 : -60);
    }
  }

  function toggleGameSpeed() {
    setGameSpeed(speedMultiplier === 1 ? 1.5 : 1, true);
  }

  function triggerDash() {
    if (state !== "playing" || !player || player.dashCooldown > 0) return;
    let dx = player.facingX;
    let dy = player.facingY;
    if (Math.abs(dx) + Math.abs(dy) < 0.1) {
      dx = 1;
      dy = 0;
    }
    const length = Math.hypot(dx, dy) || 1;
    player.dashX = dx / length;
    player.dashY = dy / length;
    player.dashTimer = 0.16;
    player.dashCooldown = 2.4;
    player.invuln = Math.max(player.invuln, 0.26);
    for (let i = 0; i < 8; i += 1) {
      spawnParticle({
        x: player.x,
        y: player.y,
        vx: -player.dashX * randomRange(35, 140) + randomRange(-45, 45),
        vy: -player.dashY * randomRange(35, 140) + randomRange(-45, 45),
        life: randomRange(0.22, 0.48),
        size: randomRange(3, 7),
        color: "#fff0a1",
        type: "star",
        drag: 2,
      });
    }
    tone(280, 0.06, "sine", 0.022, 180);
  }

  function pointerToWorld(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW.width + camera.x,
      y: ((event.clientY - rect.top) / rect.height) * VIEW.height + camera.y,
    };
  }

  function updatePointerTarget(event) {
    const point = pointerToWorld(event);
    pointer.x = point.x;
    pointer.y = point.y;
  }

  function spawnParticle(options) {
    if (particles.length > 450) particles.shift();
    particles.push({
      x: options.x,
      y: options.y,
      vx: options.vx || 0,
      vy: options.vy || 0,
      life: options.life || 0.4,
      maxLife: options.life || 0.4,
      size: options.size || 4,
      color: options.color || "#ffffff",
      type: options.type || "dot",
      gravity: options.gravity || 0,
      drag: options.drag || 0.7,
      rotation: options.rotation ?? Math.random() * TAU,
      spin: options.spin ?? randomRange(-5, 5),
    });
  }

  function spawnFloater(x, y, text, color = "#fff5c2", size = 16) {
    if (floaters.length > 100) floaters.shift();
    floaters.push({
      x,
      y,
      text,
      color,
      size,
      life: 0.7,
      maxLife: 0.7,
      vy: -42,
    });
  }

  function spawnDeathBurst(zombie) {
    for (let i = 0; i < 9; i += 1) {
      const angle = Math.random() * TAU;
      const force = randomRange(30, 145);
      spawnParticle({
        x: zombie.x + randomRange(-8, 8),
        y: zombie.y + randomRange(-20, 8),
        vx: Math.cos(angle) * force,
        vy: Math.sin(angle) * force - 48,
        life: randomRange(0.32, 0.72),
        size: randomRange(3, 8),
        color: i % 3 === 0 ? "#b3c174" : i % 2 === 0 ? "#85704a" : "#5f6845",
        type: i % 3 === 0 ? "star" : "dot",
        gravity: 160,
        drag: 1.2,
      });
    }
  }

  function nearestZombie(x, y, maxRange = Infinity) {
    let best = null;
    let bestDistance = maxRange;
    for (const zombie of zombies) {
      if (zombie.dead) continue;
      const d = Math.hypot(zombie.x - x, zombie.y - y);
      if (d < bestDistance) {
        bestDistance = d;
        best = zombie;
      }
    }
    return best;
  }

  function fireStarVolley() {
    if (bullets.length > 520) return;
    player.starAngle += 0.055;
    const baseDamage = 10.5 * stats.damageMult;
    for (let i = 0; i < 5; i += 1) {
      const angle = player.starAngle + (i / 5) * TAU;
      const speed = 585;
      bullets.push({
        kind: "star",
        x: player.x + Math.cos(angle) * 30,
        y: player.y + Math.sin(angle) * 30,
        prevX: player.x,
        prevY: player.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 9,
        damage: baseDamage,
        life: 1.3,
        maxLife: 1.3,
        hitsLeft: 2,
        hits: new Set(),
        rotation: angle,
        color: "#ffe55f",
        splash: false,
      });
    }
    totalShots += 5;
    if (performance.now() - lastShootSoundAt > 130) {
      lastShootSoundAt = performance.now();
      tone(820, 0.035, "triangle", 0.011, -110);
    }
  }

  function firePeaVolley(plant, target) {
    if (bullets.length > 520) return;
    const angle = Math.atan2(target.y - plant.y, target.x - plant.x);
    const flame = stats.flame;
    const kind = flame ? "fire" : "pea";
    let count = 1;
    let spread = 0;
    let baseDamage = 7.2;
    let speed = 680;

    if (plant.type === "repeater") {
      count = 2;
      spread = 0.055;
      baseDamage = 6.4;
      speed = 710;
    } else if (plant.type === "gatling") {
      count = 4;
      spread = 0.075;
      baseDamage = 5.2;
      speed = 760;
    } else if (plant.type === "threepeater") {
      count = Math.min(7, 1 + stats.peaClassCount);
      spread = 0.12;
      baseDamage = 6.1;
      speed = 655;
    }

    const damage = baseDamage * stats.damageMult * (flame ? 2 : 1);
    for (let i = 0; i < count; i += 1) {
      const offset = (i - (count - 1) / 2) * spread;
      const shotAngle = angle + offset + randomRange(-0.012, 0.012);
      bullets.push({
        kind,
        x: plant.x + Math.cos(shotAngle) * 10,
        y: plant.y + Math.sin(shotAngle) * 10 - 8,
        prevX: plant.x,
        prevY: plant.y,
        vx: Math.cos(shotAngle) * speed,
        vy: Math.sin(shotAngle) * speed,
        radius: flame ? 8 : 6,
        damage,
        life: 1.05,
        maxLife: 1.05,
        hitsLeft: 0,
        hits: new Set(),
        rotation: shotAngle,
        color: flame ? "#ff8c2d" : "#75dd45",
        splash: flame,
      });
    }
    totalShots += count;
    plant.firePulse = 0.1;
    plant.aimX = Math.cos(angle);
    plant.aimY = Math.sin(angle);

    if (performance.now() - lastShootSoundAt > 95) {
      lastShootSoundAt = performance.now();
      tone(flame ? 210 : 520, 0.028, "square", 0.006, -40);
    }
  }

  function updateOrbitPositions(dt) {
    orbitAngle += dt * 0.72;
    const count = orbitPlants.length;
    if (!count) return;
    const firstRing = Math.min(12, count);
    orbitPlants.forEach((plant, index) => {
      let ring = 0;
      let indexInRing = index;
      let countInRing = firstRing;
      if (index >= 12) {
        ring = 1 + Math.floor((index - 12) / 18);
        indexInRing = (index - 12) % 18;
        countInRing = Math.min(18, count - 12 - (ring - 1) * 18);
      }
      const angle =
        orbitAngle + (indexInRing / Math.max(1, countInRing)) * TAU + ring * 0.14;
      const radius = 106 + ring * 51 + Math.sin(realTime * 0.8 + plant.bobSeed) * 3;
      plant.x = player.x + Math.cos(angle) * radius;
      plant.y = player.y + Math.sin(angle) * radius * 0.72;
      plant.firePulse = Math.max(0, plant.firePulse - dt);
      plant.cooldown -= dt;
      if (plant.cooldown <= 0) {
        const target = nearestZombie(plant.x, plant.y, 690);
        if (target) {
          firePeaVolley(plant, target);
          if (plant.type === "gatling") plant.cooldown = randomRange(1.15, 1.38);
          else if (plant.type === "threepeater") plant.cooldown = randomRange(0.92, 1.12);
          else if (plant.type === "repeater") plant.cooldown = randomRange(0.74, 0.9);
          else plant.cooldown = randomRange(0.68, 0.88);
        } else {
          plant.cooldown = 0.16;
        }
      }
    });
  }

  function updatePlayer(dt) {
    player.invuln = Math.max(0, player.invuln - dt);
    player.hitPulse = Math.max(0, player.hitPulse - dt);
    player.dashCooldown = Math.max(0, player.dashCooldown - dt);
    player.dashTimer = Math.max(0, player.dashTimer - dt);
    player.regen = stats.regen;
    player.hp = Math.min(player.maxHp, player.hp + player.regen * dt);

    let inputX = 0;
    let inputY = 0;
    if (keys.has("KeyA") || keys.has("ArrowLeft")) inputX -= 1;
    if (keys.has("KeyD") || keys.has("ArrowRight")) inputX += 1;
    if (keys.has("KeyW") || keys.has("ArrowUp")) inputY -= 1;
    if (keys.has("KeyS") || keys.has("ArrowDown")) inputY += 1;

    if (inputX === 0 && inputY === 0 && pointer.active) {
      const dx = pointer.x - player.x;
      const dy = pointer.y - player.y;
      if (Math.hypot(dx, dy) > 20) {
        inputX = dx;
        inputY = dy;
      }
    }

    const inputLength = Math.hypot(inputX, inputY);
    if (inputLength > 0) {
      inputX /= inputLength;
      inputY /= inputLength;
      player.facingX = inputX;
      player.facingY = inputY;
    }

    if (player.dashTimer > 0) {
      player.vx = player.dashX * 700;
      player.vy = player.dashY * 700;
    } else {
      const speed = 286;
      const targetVx = inputX * speed;
      const targetVy = inputY * speed;
      const response = Math.min(1, dt * 14);
      player.vx = lerp(player.vx, targetVx, response);
      player.vy = lerp(player.vy, targetVy, response);
    }

    player.x += player.vx * dt;
    player.y += player.vy * dt;
    player.x = clamp(player.x, PLAY_BOUNDS.left + player.radius, PLAY_BOUNDS.right - player.radius);
    player.y = clamp(player.y, PLAY_BOUNDS.top + player.radius, PLAY_BOUNDS.bottom - player.radius);

    const moving = Math.hypot(player.vx, player.vy) > 55;
    player.trailTimer -= dt;
    if (moving && player.trailTimer <= 0) {
      player.trailTimer = player.dashTimer > 0 ? 0.018 : 0.11;
      spawnParticle({
        x: player.x - player.facingX * 22 + randomRange(-7, 7),
        y: player.y - player.facingY * 22 + randomRange(-7, 7),
        vx: -player.vx * 0.1 + randomRange(-14, 14),
        vy: -player.vy * 0.1 + randomRange(-18, 7),
        life: randomRange(0.25, 0.5),
        size: player.dashTimer > 0 ? randomRange(3, 6) : randomRange(2, 4),
        color: player.dashTimer > 0 ? "#fff2a2" : "#d7e879",
        type: "leaf",
        drag: 1.4,
      });
    }

    player.starTimer -= dt;
    if (player.starTimer <= 0) {
      fireStarVolley();
      player.starTimer = 0.61;
    }
  }

  function spawnPointAroundPlayer(angle, radius) {
    const x = player.x + Math.cos(angle) * radius;
    const y = player.y + Math.sin(angle) * radius * 0.8;
    return {
      x: clamp(x, PLAY_BOUNDS.left + 30, PLAY_BOUNDS.right - 30),
      y: clamp(y, PLAY_BOUNDS.top + 30, PLAY_BOUNDS.bottom - 30),
    };
  }

  function spawnZombie(x, y, type = "normal") {
    if (zombies.length >= 120) return null;
    const isFootball = type === "football";
    const roundMultiplier = 1.1 ** (round - 1);
    const maxHp = (isFootball ? 170 : 38) * roundMultiplier;
    const zombie = {
      id: `zombie-${runId}-${Math.random().toString(36).slice(2, 9)}`,
      type,
      x,
      y,
      radius: isFootball ? 30 : 25,
      hp: maxHp,
      maxHp,
      speed: isFootball ? randomRange(98, 112) : randomRange(48, 63),
      damage: (isFootball ? 17 : 7) * roundMultiplier,
      anim: Math.random() * (isFootball ? FOOTBALL_SHEET.frames : ZOMBIE_SHEET.frames),
      hitFlash: 0,
      slowTimer: 0,
      attackTimer: randomRange(0, 0.35),
      dead: false,
      wobble: randomRange(-1, 1),
    };
    zombies.push(zombie);
    return zombie;
  }

  function spawnRing(count, close = false) {
    const startAngle = Math.random() * TAU;
    for (let i = 0; i < count; i += 1) {
      const angle = startAngle + (i / count) * TAU + randomRange(-0.12, 0.12);
      const radius = close ? randomRange(610, 770) : randomRange(670, 860);
      const point = spawnPointAroundPlayer(angle, radius);
      spawnZombie(point.x, point.y, round >= 2 && i === 0 ? "football" : "normal");
    }
  }

  function spawnRandomZombies(count) {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * TAU;
      const point = spawnPointAroundPlayer(angle, randomRange(640, 850));
      const eliteChance = 0.12;
      spawnZombie(point.x, point.y, round >= 2 && Math.random() < eliteChance ? "football" : "normal");
    }
  }

  function updateSpawning(dt) {
    spawnTimer -= dt;
    packTimer -= dt;
    if (spawnTimer <= 0) {
      const interval = 0.72;
      const group = 1 + (Math.random() < 0.25 ? 1 : 0);
      spawnRandomZombies(group);
      spawnTimer = interval * randomRange(0.75, 1.22);
    }
    if (packTimer <= 0) {
      spawnRing(6, false);
      packTimer = randomRange(4.8, 6.5);
    }
  }

  function takeDamage(amount) {
    if (!player || player.invuln > 0 || state !== "playing") return;
    player.hp = Math.max(0, player.hp - amount);
    player.invuln = 0.6;
    player.hitPulse = 0.35;
    shake = Math.max(shake, 10);
    setHitFeedback();
    spawnFloater(player.x, player.y - 48, `-${Math.round(amount)}`, "#ff796b", 19);
    for (let i = 0; i < 8; i += 1) {
      spawnParticle({
        x: player.x,
        y: player.y,
        vx: randomRange(-100, 100),
        vy: randomRange(-130, 25),
        life: randomRange(0.28, 0.55),
        size: randomRange(3, 7),
        color: i % 2 ? "#ffce4a" : "#f2654d",
        type: "star",
        gravity: 120,
      });
    }
    tone(120, 0.15, "sawtooth", 0.033, -45);
    if (player.hp <= 0) endRun();
  }

  function updateZombies(dt) {
    for (let i = 0; i < zombies.length; i += 1) {
      const zombie = zombies[i];
      if (zombie.dead) continue;
      zombie.hitFlash = Math.max(0, zombie.hitFlash - dt);
      zombie.slowTimer = Math.max(0, zombie.slowTimer - dt);
      zombie.attackTimer = Math.max(0, zombie.attackTimer - dt);
      const dx = player.x - zombie.x;
      const dy = player.y - zombie.y;
      const d = Math.hypot(dx, dy) || 1;
      const wobble = Math.sin(realTime * 2.1 + zombie.wobble * 10) * 8;
      const moveSpeed = zombie.speed * (zombie.slowTimer > 0 ? 0.9 : 1);
      if (d > 51) {
        zombie.x += ((dx / d) * moveSpeed + (-dy / d) * wobble) * dt;
        zombie.y += ((dy / d) * moveSpeed + (dx / d) * wobble) * dt;
      }
      zombie.anim += dt * (10.5 + zombie.speed / 28);
      zombie.x = clamp(zombie.x, PLAY_BOUNDS.left, PLAY_BOUNDS.right);
      zombie.y = clamp(zombie.y, PLAY_BOUNDS.top, PLAY_BOUNDS.bottom);

      if (d < zombie.radius + player.radius + 4 && zombie.attackTimer <= 0 && player.invuln <= 0) {
        zombie.attackTimer = 0.72;
        takeDamage(zombie.damage);
      }

      for (let j = i + 1; j < zombies.length; j += 1) {
        const other = zombies[j];
        if (other.dead) continue;
        const ox = other.x - zombie.x;
        const oy = other.y - zombie.y;
        const od = Math.hypot(ox, oy);
        const minGap = zombie.radius + other.radius + 1;
        if (od > 0 && od < minGap) {
          const push = (minGap - od) * dt * 2.6;
          zombie.x -= (ox / od) * push;
          zombie.y -= (oy / od) * push;
          other.x += (ox / od) * push;
          other.y += (oy / od) * push;
        }
      }
    }
    zombies = zombies.filter((zombie) => !zombie.dead);
  }

  function damageZombie(zombie, amount, bullet) {
    if (!zombie || zombie.dead) return;
    zombie.hp -= amount;
    totalDamage += amount;
    zombie.hitFlash = 0.08;
    zombie.slowTimer = 0.18;
    if (Math.random() < 0.34 || amount >= 18) {
      spawnFloater(
        zombie.x + randomRange(-8, 8),
        zombie.y - 45,
        `${Math.round(amount)}`,
        bullet?.kind === "fire" ? "#ffcf67" : "#fff4bc",
        amount >= 18 ? 18 : 13,
      );
    }
    if (performance.now() - lastHitSoundAt > 75) {
      lastHitSoundAt = performance.now();
      tone(175, 0.025, "square", 0.005, -30);
    }
    if (zombie.hp <= 0) {
      zombie.dead = true;
      totalKills += 1;
      pendingXp += zombie.type === "football" ? 4 : 1;
      spawnDeathBurst(zombie);
      tone(95, 0.06, "sawtooth", 0.009, -30);
    }
  }

  function grantExperience(amount) {
    xp += amount;
    let leveled = false;
    while (xp >= xpNeededForLevel(level)) {
      xp -= xpNeededForLevel(level);
      level += 1;
      permanent.maxHp += 25;
      recalculateDeck();
      player.hp = Math.min(player.maxHp, player.hp + 25);
      leveled = true;
    }
    if (leveled) {
      const lucky = level % 5 === 0;
      showToast(
        lucky
          ? `等级提升 LV.${level} · 生命上限 +25 · 出货率提高`
          : `等级提升 LV.${level} · 生命上限 +25`,
        1700,
        "bonus",
      );
      tone(720, 0.11, "triangle", 0.03, 180);
      window.setTimeout(() => tone(920, 0.13, "sine", 0.025, 90), 90);
    }
  }

  function settleRoundExperience() {
    const gained = pendingXp;
    pendingXp = 0;
    if (gained > 0) grantExperience(gained);
    return gained;
  }

  function updateBullets(dt) {
    for (const bullet of bullets) {
      bullet.prevX = bullet.x;
      bullet.prevY = bullet.y;
      bullet.x += bullet.vx * dt;
      bullet.y += bullet.vy * dt;
      bullet.life -= dt;
      bullet.rotation += dt * 5;
      if (bullet.life <= 0 || bullet.x < 0 || bullet.x > MAP.width || bullet.y < 0 || bullet.y > MAP.height) {
        bullet.dead = true;
        continue;
      }

      for (const zombie of zombies) {
        if (zombie.dead || bullet.hits.has(zombie.id)) continue;
        const hitDistance = Math.hypot(zombie.x - bullet.x, zombie.y - bullet.y);
        if (hitDistance <= zombie.radius + bullet.radius) {
          bullet.hits.add(zombie.id);
          damageZombie(zombie, bullet.damage, bullet);
          if (bullet.splash && bullet.hits.size === 1) {
            for (const nearby of zombies) {
              if (
                nearby !== zombie &&
                !nearby.dead &&
                Math.hypot(nearby.x - zombie.x, nearby.y - zombie.y) < 54
              ) {
                damageZombie(nearby, bullet.damage * 0.22, bullet);
              }
            }
            for (let i = 0; i < 6; i += 1) {
              spawnParticle({
                x: bullet.x,
                y: bullet.y,
                vx: randomRange(-85, 85),
                vy: randomRange(-80, 35),
                life: randomRange(0.18, 0.36),
                size: randomRange(3, 6),
                color: i % 2 ? "#ffc44e" : "#ff6938",
                type: "fire",
                drag: 2.2,
              });
            }
          }
          if (bullet.hitsLeft <= 0) {
            bullet.dead = true;
            break;
          }
          bullet.hitsLeft -= 1;
        }
      }
    }
    bullets = bullets.filter((bullet) => !bullet.dead);
  }

  function updateParticles(dt) {
    for (const particle of particles) {
      particle.life -= dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += particle.gravity * dt;
      const drag = Math.max(0, 1 - particle.drag * dt);
      particle.vx *= drag;
      particle.vy *= drag;
      particle.rotation += particle.spin * dt;
    }
    particles = particles.filter((particle) => particle.life > 0);

    for (const floater of floaters) {
      floater.life -= dt;
      floater.y += floater.vy * dt;
      floater.vy += 28 * dt;
    }
    floaters = floaters.filter((floater) => floater.life > 0);
  }

  function updateCamera(dt) {
    const targetX = clamp(player.x - VIEW.width / 2, 0, MAP.width - VIEW.width);
    const targetY = clamp(player.y - VIEW.height / 2, 0, MAP.height - VIEW.height);
    camera.x = lerp(camera.x, targetX, Math.min(1, dt * 6.5));
    camera.y = lerp(camera.y, targetY, Math.min(1, dt * 6.5));
  }

  function updateGame(dt) {
    elapsed += dt;
    roundElapsed += dt;
    if (roundElapsed >= ROUND_SECONDS) {
      finishRound();
      return;
    }

    updateHitFeedback(dt);
    updatePlayer(dt);
    updateOrbitPositions(dt);
    updateSpawning(dt);
    updateZombies(dt);
    updateBullets(dt);
    updateParticles(dt);
    updateCamera(dt);
    shake = Math.max(0, shake - dt * 42);
    hudAccumulator += dt;
    if (hudAccumulator >= 0.1) {
      hudAccumulator = 0;
      updateHud();
    }
    if (player.hp <= 0 && state === "playing") endRun();
  }

  function updateTitle(dt) {
    orbitAngle += dt * 0.35;
    updateOrbitPositions(dt);
    updateParticles(dt);
    camera.x = MAP.width / 2 - VIEW.width / 2 + Math.sin(realTime * 0.17) * 16;
    camera.y = MAP.height / 2 - VIEW.height / 2 + Math.cos(realTime * 0.13) * 9;
  }

  function activeCardEffectCount(id) {
    let count = 0;
    deck.forEach((_, index) => {
      if (effectiveCardId(deck, index) === id) count += 1;
    });
    return count;
  }

  function roundDrawBonus(completedRound) {
    const sunflowerBonus = completedRound % 2 === 0 ? activeCardEffectCount("sunflower") : 0;
    return sunflowerBonus + activeCardEffectCount("twinsunflower");
  }

  function startDraft(completedRound) {
    state = "draft";
    pointer.active = false;
    zombies = [];
    bullets = [];
    shake = 0;
    player.starTimer = 0.1;
    const gainedXp = settleRoundExperience();
    recalculateDeck();
    const bonusDraws = roundDrawBonus(completedRound);
    draft = {
      completedRound,
      picksRemaining: 1 + bonusDraws,
      totalDraws: 1 + bonusDraws,
      offers: [],
    };
    drawNotes = [];
    if (gainedXp > 0) drawNotes.push(`本轮经验 +${gainedXp}`);
    if (bonusDraws > 0) {
      drawNotes.push(`向日葵提供额外抽卡 +${bonusDraws}`);
    }
    setHudVisible(false);
    setDeckVisible(false);
    hide(dom.prepScreen);
    show(dom.draftScreen);
    dom.draftKicker.textContent = `ROUND ${completedRound} CLEAR · 草坪补给`;
    dom.draftTitle.textContent = "三选一，准备下一轮";
    dom.toPrepButton.classList.add("is-hidden");
    dom.skipDrawButton.classList.remove("is-hidden");
    dom.draftResultText.textContent = `第 ${completedRound} 轮完成 · 获得 ${gainedXp} 经验${
      bonusDraws > 0 ? ` · 向日葵 +${bonusDraws} 抽` : ""
    }`;
    renderOfferRound();
    tone(510, 0.08, "triangle", 0.025, 90);
    window.setTimeout(() => tone(680, 0.11, "sine", 0.025, 80), 80);
  }

  function rollOffers() {
    const available = [...DRAW_POOL];
    const offers = [];
    const battleAvailable = available.filter((id) => CARD_DEFS[id].type === "battle");

    if (battleAvailable.length) {
      offers.push(pickByRarity(battleAvailable));
    }

    while (offers.length < 3) {
      const pool = available.filter((id) => !offers.includes(id));
      if (!pool.length) break;
      offers.push(pickByRarity(pool));
    }
    return offers;
  }

  function pickByRarity(pool) {
    const availableRarities = Object.keys(RARITIES).filter((rarity) =>
      pool.some((id) => CARD_DEFS[id].rarity === rarity),
    );
    const rarity = weightedPick(
      availableRarities,
      (candidate) => rarityWeight(candidate),
    );
    return pick(pool.filter((id) => CARD_DEFS[id].rarity === rarity));
  }

  function weightedPick(pool, weightFor) {
    const total = pool.reduce((sum, item) => sum + Math.max(0.01, weightFor(item)), 0);
    let roll = Math.random() * total;
    for (const item of pool) {
      roll -= Math.max(0.01, weightFor(item));
      if (roll <= 0) return item;
    }
    return pool[pool.length - 1];
  }

  function imitationPreviewText() {
    if (!deck.length) return "目前卡槽为空，放入背包后暂不生效。";
    const left = deck[deck.length - 1];
    return `在战备中上阵时复制左侧的「<strong>${cardName(left)}</strong>」。`;
  }

  function renderOfferRound() {
    if (!draft || draft.picksRemaining <= 0) {
      finishDraftChoices();
      return;
    }
    const previousOffers = [...draft.offers];
    let nextOffers = rollOffers();
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const sameOffers =
        previousOffers.length === nextOffers.length &&
        previousOffers.every((id) => nextOffers.includes(id));
      if (!sameOffers) break;
      nextOffers = rollOffers();
    }
    draft.offers = nextOffers;
    dom.offerGrid.replaceChildren();
    for (const id of draft.offers) {
      const definition = CARD_DEFS[id];
      const type = CARD_TYPES[definition.type];
      const offered = document.createElement("button");
      offered.type = "button";
      offered.className = "offer-card";
      offered.dataset.card = id;
      offered.dataset.rarity = definition.rarity;
      offered.style.setProperty("--accent", type.accent);
      offered.style.setProperty("--rarity-color", RARITIES[definition.rarity].color);
      const effectText =
        id === "imitater"
          ? `${definition.effect}<br><span class="imitator-preview">${imitationPreviewText()}</span>`
          : definition.effect;
      const actionLabel = definition.type === "battle" ? "放入背包" : "立即使用";
      offered.innerHTML = `
        <div class="offer-head">
          <span class="card-type">${type.label}</span>
          <span class="card-rarity">${RARITIES[definition.rarity].label}</span>
        </div>
        <div class="offer-art">
          <img src="${definition.art}" alt="${definition.name}" />
        </div>
        <div class="offer-body">
          <h3>${definition.name}</h3>
          <p class="card-effect">${effectText}</p>
          <span class="card-pick">${actionLabel}</span>
        </div>
      `;
      offered.addEventListener("click", () => chooseOffer(id));
      dom.offerGrid.appendChild(offered);
    }
    updateDraftLabels();
  }

  function updateDraftLabels() {
    if (!draft) return;
    const used = Math.max(1, draft.totalDraws - draft.picksRemaining + 1);
    dom.draftStep.textContent =
      draft.picksRemaining > 0 ? `第 ${used} 次抽取` : "补给领取完成";
    dom.draftRemaining.textContent =
      draft.picksRemaining > 0 ? `还剩 ${draft.picksRemaining} 次` : "前往战备";
  }

  function chooseOffer(id) {
    if (!draft || draft.picksRemaining <= 0 || state !== "draft") return;
    const definition = CARD_DEFS[id];
    let refreshed = false;

    if (definition.type === "battle") {
      backpack.push(createCard(id));
      drawNotes.push(`「${definition.name}」已放入背包`);
      showToast(`「${definition.name}」已放入背包`, 1100);
    } else {
      const result = applyOneShotCard(id);
      refreshed = Boolean(result.refresh);
      const refreshCount = result.refreshCount || 1;
      drawNotes.push(result.message);
      if (refreshed) {
        for (let index = 0; index < refreshCount; index += 1) renderOfferRound();
        showToast(result.message, 1350, "craft");
      }
      else showBonus(result.message);
    }
    tone(660, 0.07, "triangle", 0.025, 100);
    if (refreshed) return;
    completePick();
  }

  function applyOneShotCard(id) {
    if (id === "goldmarigold") {
      return { refresh: true, refreshCount: 2, message: "金盏花将三张补给刷新了两次" };
    }
    if (id === "silvermarigold") {
      return { refresh: true, refreshCount: 1, message: "银盏花刷新了三张补给" };
    }
    if (id === "fertilizer") {
      fertilizerBags += 1;
      return { message: "花肥袋 +1" };
    }
    if (id === "wallnut") {
      permanent.maxHp += 25;
      recalculateDeck();
      player.hp = Math.min(player.maxHp, player.hp + 25);
      return { message: "生命上限 +25" };
    }
    if (id === "cherrybomb") {
      permanent.damageMult += 0.25;
      recalculateDeck();
      return { message: "伤害 +25%" };
    }
    return { message: "效果已生效" };
  }

  function completePick() {
    if (!draft) return;
    draft.picksRemaining = Math.max(0, draft.picksRemaining - 1);
    draft.offers = [];
    updateDraftLabels();
    if (draft.picksRemaining > 0) {
      renderOfferRound();
    } else {
      finishDraftChoices();
    }
  }

  function finishDraftChoices() {
    dom.offerGrid.replaceChildren();
    dom.draftTitle.textContent = "补给已领取";
    dom.draftStep.textContent = "进入战备";
    dom.draftRemaining.textContent = "整理卡组";
    dom.skipDrawButton.classList.add("is-hidden");
    dom.toPrepButton.classList.remove("is-hidden");
    dom.draftResultText.textContent = drawNotes.join(" · ") || "本轮没有领取补给";
  }

  function skipCurrentDraw() {
    if (!draft || draft.picksRemaining <= 0) return;
    drawNotes.push("跳过了本轮补给");
    completePick();
    showToast("跳过一次抽卡", 850);
  }

  function openPreparation() {
    if (!draft) return;
    dom.toast.classList.remove("show");
    hide(dom.draftScreen);
    show(dom.prepScreen);
    state = "prep";
    dom.prepTitle.textContent = `第 ${draft.completedRound + 1} 轮战备`;
    dom.startNextRoundButton.textContent = `开始第 ${draft.completedRound + 1} 轮`;
    renderPreparation();
  }

  function renderPreparation() {
    if (!stats || !dom.prepSlots) return;
    dom.prepStats.textContent = `伤害 ×${stats.damageMult.toFixed(2)} · 卡槽 ${stats.slots} · 花肥袋 ${fertilizerBags}`;
    dom.prepSlotCount.textContent = `${deck.length} / ${stats.slots}`;
    dom.backpackCount.textContent = `${backpack.length} 张`;
    dom.prepHint.textContent =
      deck.length === 0 ? "卡槽为空，可从背包拖入战斗牌" : "拖拽卡牌上阵或调整顺序";

    dom.prepSlots.replaceChildren();
    for (let index = 0; index < stats.slots; index += 1) {
      const slot = document.createElement("div");
      slot.className = "prep-slot";
      slot.dataset.slotIndex = String(index);
      const card = deck[index];
      if (card) {
        slot.appendChild(
          createDeckCardElement(card, { draggable: true, source: "active" }),
        );
      } else {
        const empty = document.createElement("span");
        empty.className = "prep-slot-empty";
        empty.textContent = "拖入战斗牌";
        slot.appendChild(empty);
      }
      slot.addEventListener("dragover", (event) => {
        event.preventDefault();
        slot.classList.add("drag-over");
      });
      slot.addEventListener("dragleave", () => slot.classList.remove("drag-over"));
      slot.addEventListener("drop", (event) => {
        event.preventDefault();
        event.stopPropagation();
        slot.classList.remove("drag-over");
        try {
          const payload = JSON.parse(event.dataTransfer.getData("text/plain"));
          if (payload.source === "backpack") equipFromBackpack(payload.uid, card?.uid || null);
          else if (payload.source === "active" && card) reorderDeck(payload.uid, card.uid);
        } catch {
          // Ignore invalid drag payloads.
        }
      });
      dom.prepSlots.appendChild(slot);
    }

    dom.backpackCards.replaceChildren();
    if (!backpack.length) {
      const empty = document.createElement("div");
      empty.className = "backpack-empty";
      empty.innerHTML = "<strong>背包是空的</strong><span>战斗卡会从补给中自动放入这里</span>";
      dom.backpackCards.appendChild(empty);
    } else {
      backpack.forEach((card) => {
        const item = createDeckCardElement(card, {
          draggable: true,
          source: "backpack",
        });
        const action = document.createElement("span");
        action.className = "card-action";
        action.textContent = "上阵";
        action.addEventListener("pointerdown", (event) => event.stopPropagation());
        action.addEventListener("click", (event) => {
          event.stopPropagation();
          equipFromBackpack(card.uid);
        });
        item.appendChild(action);
        dom.backpackCards.appendChild(item);
      });
    }

    renderRecipes();
    renderSpecialActions();
  }

  function attachBackpackDropZone() {
    if (!dom.backpackPanel) return;
    dom.backpackPanel.addEventListener("dragover", (event) => {
      event.preventDefault();
      dom.backpackPanel.classList.add("drag-over");
    });
    dom.backpackPanel.addEventListener("dragleave", () =>
      dom.backpackPanel.classList.remove("drag-over"),
    );
    dom.backpackPanel.addEventListener("drop", (event) => {
      event.preventDefault();
      dom.backpackPanel.classList.remove("drag-over");
      try {
        const payload = JSON.parse(event.dataTransfer.getData("text/plain"));
        if (payload.source === "active") unequipToBackpack(payload.uid);
      } catch {
        // Ignore invalid drag payloads.
      }
    });
  }

  function equipFromBackpack(uid, targetUid = null) {
    const backpackIndex = backpack.findIndex((card) => card.uid === uid);
    if (backpackIndex < 0) return;
    const targetIndex = targetUid
      ? deck.findIndex((card) => card.uid === targetUid)
      : deck.length < stats.slots
        ? deck.length
        : -1;
    if (targetIndex < 0) {
      showToast("卡槽已满，请拖到指定卡牌上交换", 1200);
      return;
    }
    const [card] = backpack.splice(backpackIndex, 1);
    const displaced = deck[targetIndex];
    if (targetIndex < deck.length) deck.splice(targetIndex, 1, card);
    else deck.push(card);
    if (displaced) backpack.push(displaced);
    recalculateDeck({ preserveRatio: true });
    showToast(`「${cardName(card)}」已上阵`, 850);
    tone(470, 0.05, "triangle", 0.02, 80);
  }

  function unequipToBackpack(uid) {
    const index = deck.findIndex((card) => card.uid === uid);
    if (index < 0) return;
    const [card] = deck.splice(index, 1);
    backpack.push(card);
    recalculateDeck({ preserveRatio: true });
    showToast(`「${cardName(card)}」已放回背包`, 850);
  }

  function countOwnedCard(id) {
    return (
      deck.filter((card) => card.id === id).length +
      backpack.filter((card) => card.id === id).length
    );
  }

  function removeOwnedCards(id, amount) {
    let remaining = amount;
    for (const collection of [backpack, deck]) {
      for (let index = collection.length - 1; index >= 0 && remaining > 0; index -= 1) {
        if (collection[index].id === id) {
          collection.splice(index, 1);
          remaining -= 1;
        }
      }
    }
    return amount - remaining;
  }

  function renderRecipes() {
    const recipes = [
      { from: "peashooter", to: "repeater", label: "双发射手" },
      { from: "repeater", to: "gatling", label: "机枪射手" },
      { from: "sunflower", to: "twinsunflower", label: "双子向日葵" },
      { from: "imitater", to: "goldimitater", label: "金模仿者" },
    ];
    dom.recipeList.replaceChildren();
    recipes.forEach((recipe) => {
      const count = countOwnedCard(recipe.from);
      const item = document.createElement("div");
      item.className = "recipe";
      item.innerHTML = `
        <div class="recipe-art">
          <img src="${CARD_DEFS[recipe.from].art}" alt="" />
          <span>×3</span>
          <b>→</b>
          <img src="${CARD_DEFS[recipe.to].art}" alt="" />
        </div>
        <div class="recipe-copy">
          <strong>${CARD_DEFS[recipe.from].name} → ${recipe.label}</strong>
          <span>${count} / 3</span>
        </div>
      `;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "recipe-button";
      button.textContent = count >= 3 ? "合成" : "数量不足";
      button.disabled = count < 3;
      button.addEventListener("click", () => synthesize(recipe.from, recipe.to));
      item.appendChild(button);
      dom.recipeList.appendChild(item);
    });
  }

  function synthesize(fromId, toId) {
    if (countOwnedCard(fromId) < 3) return;
    removeOwnedCards(fromId, 3);
    const upgraded = createCard(toId);
    backpack.push(upgraded);
    recalculateDeck({ preserveRatio: true });
    showToast(`合成成功：「${CARD_DEFS[toId].name}」`, 1500, "craft");
    tone(620, 0.08, "triangle", 0.025, 160);
    window.setTimeout(() => tone(820, 0.09, "sine", 0.022, 80), 90);
  }

  function renderSpecialActions() {
    dom.specialActions.replaceChildren();
    const gatlingCount = countOwnedCard("gatling");
    const goldCount = countOwnedCard("goldimitater");
    const copyableCount = deck.filter((card) => card.id !== "goldimitater").length;
    const expansionCost = Math.max(1, stats.slots - 4);
    const canExpand = stats.slots < 9 && fertilizerBags >= expansionCost;

    const sacrifice = document.createElement("button");
    sacrifice.type = "button";
    sacrifice.className = "special-button";
    sacrifice.innerHTML = `<span>献祭机枪射手</span><strong>伤害 +25%</strong><small>当前 ${gatlingCount} 张</small>`;
    sacrifice.disabled = gatlingCount < 1;
    sacrifice.addEventListener("click", () => {
      if (countOwnedCard("gatling") < 1) return;
      removeOwnedCards("gatling", 1);
      permanent.damageMult += 0.25;
      recalculateDeck({ preserveRatio: true });
      showBonus("伤害 +25%");
      tone(260, 0.1, "sawtooth", 0.025, 60);
    });

    const useGold = document.createElement("button");
    useGold.type = "button";
    useGold.className = "special-button gold";
    useGold.innerHTML = `<span>使用金模仿者</span><strong>复制全部上阵卡</strong><small>当前 ${goldCount} 张 · 随后消耗</small>`;
    useGold.disabled = goldCount < 1 || copyableCount === 0;
    useGold.addEventListener("click", useGoldImitater);

    const expand = document.createElement("button");
    expand.type = "button";
    expand.className = "special-button fertilizer";
    expand.innerHTML =
      stats.slots >= 9
        ? `<span>花肥扩容</span><strong>卡槽已满</strong><small>9 / 9 槽</small>`
        : `<span>花肥扩容</span><strong>卡槽 +1 · 消耗 ${expansionCost} 袋</strong><small>现有 ${fertilizerBags} 袋</small>`;
    expand.disabled = !canExpand;
    expand.addEventListener("click", () => {
      if (stats.slots >= 9) return;
      const cost = Math.max(1, stats.slots - 4);
      if (fertilizerBags < cost) return;
      fertilizerBags -= cost;
      permanent.slots += 1;
      recalculateDeck({ preserveRatio: true });
      showBonus("卡槽 +1");
      tone(520, 0.08, "triangle", 0.025, 120);
    });
    dom.specialActions.append(sacrifice, useGold, expand);
  }

  function useGoldImitater() {
    if (countOwnedCard("goldimitater") < 1) return;
    const copyable = deck.filter((card) => card.id !== "goldimitater");
    if (!copyable.length) return;
    removeOwnedCards("goldimitater", 1);
    const cloned = copyable.map((card) => createCard(card.id));
    backpack.push(...cloned);
    recalculateDeck({ preserveRatio: true });
    showToast(`金模仿者复制的 ${cloned.length} 张卡已放入背包`, 1700, "legendary");
    tone(760, 0.12, "sine", 0.028, 220);
  }

  function beginNextRoundFromPrep() {
    if (state !== "prep" || !draft) return;
    const nextRound = draft.completedRound + 1;
    hide(dom.prepScreen);
    draft = null;
    state = "playing";
    setHudVisible(true);
    setDeckVisible(true);
    recalculateDeck();
    updateHud();
    startRound(nextRound);
  }

  function drawShadow(x, y, radiusX, radiusY, opacity = 0.22) {
    ctx.fillStyle = `rgba(18, 44, 20, ${opacity})`;
    ctx.beginPath();
    ctx.ellipse(x, y, radiusX, radiusY, 0, 0, TAU);
    ctx.fill();
  }

  function drawStarShape(x, y, points, outerRadius, innerRadius, rotation, fill, stroke) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.beginPath();
    for (let i = 0; i < points * 2; i += 1) {
      const radius = i % 2 === 0 ? outerRadius : innerRadius;
      const angle = (i / (points * 2)) * TAU - Math.PI / 2;
      const px = Math.cos(angle) * radius;
      const py = Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawLawnBackground() {
    if (!lawnCanvas) return;
    ctx.drawImage(
      lawnCanvas,
      camera.x,
      camera.y,
      VIEW.width,
      VIEW.height,
      0,
      0,
      VIEW.width,
      VIEW.height,
    );

    if (!lawnSunlightGradient) {
      lawnSunlightGradient = ctx.createLinearGradient(0, 0, VIEW.width, VIEW.height);
      lawnSunlightGradient.addColorStop(0, "rgba(255, 250, 169, 0.09)");
      lawnSunlightGradient.addColorStop(0.42, "rgba(255, 249, 167, 0.018)");
      lawnSunlightGradient.addColorStop(1, "rgba(88, 164, 64, 0.035)");
    }
    ctx.fillStyle = lawnSunlightGradient;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = "#fff9c7";
    ctx.beginPath();
    ctx.moveTo(130, 0);
    ctx.lineTo(390, 0);
    ctx.lineTo(880, VIEW.height);
    ctx.lineTo(560, VIEW.height);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawOrbitPlant(plant) {
    const image = images[plant.type];
    const baseSize = plant.type === "threepeater" ? 42 : plant.type === "gatling" ? 41 : 36;
    const bob = Math.sin(realTime * 3.4 + plant.bobSeed) * 2.4;
    const pulse = plant.firePulse > 0 ? 1 + plant.firePulse * 1.4 : 1;
    const size = baseSize * pulse;

    drawShadow(plant.x, plant.y + 15, 16, 6, 0.16);
    if (image) {
      ctx.save();
      ctx.translate(plant.x, plant.y + bob);
      if (plant.aimX < -0.05) ctx.scale(-1, 1);
      ctx.drawImage(image, -size / 2, -size * 0.64, size, size);
      ctx.restore();
    } else {
      ctx.fillStyle = "#5db440";
      ctx.beginPath();
      ctx.arc(plant.x, plant.y, 12, 0, TAU);
      ctx.fill();
    }

    if (plant.firePulse > 0) {
      ctx.fillStyle = stats.flame
        ? "rgba(255, 177, 62, 0.18)"
        : "rgba(185, 255, 90, 0.16)";
      ctx.beginPath();
      ctx.arc(plant.x, plant.y - 6, 19, 0, TAU);
      ctx.fill();
      ctx.fillStyle = stats.flame ? "#ffc052" : "#d5ff77";
      ctx.beginPath();
      ctx.arc(plant.x, plant.y - 6, 4, 0, TAU);
      ctx.fill();
    }
  }

  function drawPlayer() {
    const bob = Math.sin(realTime * 3.2) * 2.2;
    const spin = Math.sin(realTime * 1.8) * 0.08;
    const alpha = player.invuln > 0 && Math.floor(player.invuln * 24) % 2 === 0 ? 0.55 : 1;

    drawShadow(player.x, player.y + 24, 34, 12, 0.23);
    ctx.save();
    ctx.translate(player.x, player.y + bob);
    ctx.globalAlpha = alpha;

    ctx.strokeStyle = "rgba(255, 247, 171, 0.3)";
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.ellipse(0, 0, 53, 45, -0.08, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "rgba(255, 236, 103, 0.06)";
    ctx.beginPath();
    ctx.arc(0, 0, 58, 0, TAU);
    ctx.fill();

    if (images.starfruit) {
      ctx.rotate(spin);
      ctx.drawImage(images.starfruit, -43, -35, 86, 70);
    } else {
      drawStarShape(0, 0, 5, 34, 15, 0, "#ffd34f", "#6f8224");
    }
    ctx.restore();

    if (player.dashCooldown > 0) {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 248, 190, 0.22)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(player.x, player.y + 34, 14, -Math.PI / 2, TAU * (1 - player.dashCooldown / 2.4) - Math.PI / 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawZombie(zombie, alpha = 1) {
    const isFootball = zombie.type === "football";
    const sheet = isFootball ? FOOTBALL_SHEET : ZOMBIE_SHEET;
    const image = isFootball ? images.footballWalk : images.zombieWalk;
    const frame = Math.floor(zombie.anim) % sheet.frames;
    const sourceColumn = frame % sheet.columns;
    const sourceRow = Math.floor(frame / sheet.columns);
    const sourceX = sourceColumn * sheet.frameWidth;
    const sourceY = sourceRow * sheet.frameHeight;
    const targetHeight = isFootball ? 126 : 112;
    const targetWidth = (targetHeight * sheet.frameWidth) / sheet.frameHeight;
    const faceRight = player && player.x > zombie.x;

    drawShadow(
      zombie.x,
      zombie.y + 21,
      isFootball ? 36 : 28,
      isFootball ? 11 : 9,
      (isFootball ? 0.26 : 0.19) * alpha,
    );
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(zombie.x, zombie.y + Math.sin(realTime * 2.3 + zombie.wobble) * 1.4);
    if (faceRight) ctx.scale(-1, 1);
    if (zombie.hitFlash > 0) {
      ctx.filter = "brightness(1.9) saturate(0.75)";
    }
    if (image) {
      ctx.drawImage(
        image,
        sourceX,
        sourceY,
        sheet.frameWidth,
        sheet.frameHeight,
        -targetWidth / 2,
        -targetHeight + 19,
        targetWidth,
        targetHeight,
      );
    } else {
      ctx.fillStyle = "#7f7f70";
      ctx.fillRect(-15, -44, 30, 57);
      ctx.fillStyle = "#bb4f45";
      ctx.fillRect(-12, -27, 24, 14);
    }
    ctx.restore();

    if (zombie.hp < zombie.maxHp) {
      const ratio = clamp(zombie.hp / zombie.maxHp, 0, 1);
      const barWidth = isFootball ? 54 : 46;
      const barY = zombie.y - (isFootball ? 114 : 101);
      ctx.fillStyle = "rgba(14, 27, 14, 0.6)";
      ctx.fillRect(zombie.x - barWidth / 2, barY, barWidth, 5);
      ctx.fillStyle = ratio > 0.5 ? "#a5d956" : ratio > 0.25 ? "#f2b640" : "#e3584c";
      ctx.fillRect(zombie.x - barWidth / 2 + 1, barY + 1, (barWidth - 2) * ratio, 3);
    }
    if (isFootball) {
      ctx.save();
      ctx.textAlign = "center";
      ctx.font = '900 9px "Microsoft YaHei UI", sans-serif';
      ctx.fillStyle = "#ffcf5f";
      ctx.strokeStyle = "rgba(29, 35, 18, 0.7)";
      ctx.lineWidth = 3;
      ctx.strokeText("精英", zombie.x, zombie.y - 108);
      ctx.fillText("精英", zombie.x, zombie.y - 108);
      ctx.restore();
    }
  }

  function drawBullet(bullet) {
    const ratio = clamp(bullet.life / bullet.maxLife, 0, 1);
    if (bullet.kind === "star") {
      ctx.strokeStyle = "rgba(255, 241, 112, 0.3)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(bullet.prevX - bullet.vx * 0.025, bullet.prevY - bullet.vy * 0.025);
      ctx.lineTo(bullet.x, bullet.y);
      ctx.stroke();

      ctx.globalAlpha = Math.min(1, ratio * 2.5);
      drawStarShape(
        bullet.x,
        bullet.y,
        5,
        8.5,
        3.8,
        bullet.rotation,
        "#ffe752",
        "#fff7a7",
      );
      ctx.globalAlpha = 1;
      return;
    }

    if (bullet.kind === "fire") {
      ctx.fillStyle = "rgba(255, 112, 38, 0.18)";
      ctx.beginPath();
      ctx.arc(bullet.x, bullet.y, 18, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 180, 76, 0.38)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(bullet.prevX - bullet.vx * 0.025, bullet.prevY - bullet.vy * 0.025);
      ctx.lineTo(bullet.x, bullet.y);
      ctx.stroke();
      ctx.fillStyle = "#ffd85d";
      ctx.beginPath();
      ctx.arc(bullet.x, bullet.y, 7, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#fff7bf";
      ctx.beginPath();
      ctx.arc(bullet.x - 1.5, bullet.y - 1.5, 3.2, 0, TAU);
      ctx.fill();
      return;
    }

    ctx.strokeStyle = "rgba(139, 230, 80, 0.24)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(bullet.prevX - bullet.vx * 0.022, bullet.prevY - bullet.vy * 0.022);
    ctx.lineTo(bullet.x, bullet.y);
    ctx.stroke();
    ctx.fillStyle = "#62ce3e";
    ctx.beginPath();
    ctx.arc(bullet.x, bullet.y, 5.4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#b7f17a";
    ctx.beginPath();
    ctx.arc(bullet.x - 1.5, bullet.y - 1.6, 2, 0, TAU);
    ctx.fill();
  }

  function drawParticles() {
    const left = camera.x - 50;
    const right = camera.x + VIEW.width + 50;
    const top = camera.y - 50;
    const bottom = camera.y + VIEW.height + 50;
    for (const particle of particles) {
      if (
        particle.x < left ||
        particle.x > right ||
        particle.y < top ||
        particle.y > bottom
      ) {
        continue;
      }
      const ratio = clamp(particle.life / particle.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = ratio;
      ctx.translate(particle.x, particle.y);
      ctx.rotate(particle.rotation);
      if (particle.type === "star") {
        drawStarShape(0, 0, 5, particle.size, particle.size * 0.42, 0, particle.color);
      } else if (particle.type === "leaf") {
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, particle.size * 1.4, particle.size * 0.58, 0, 0, TAU);
        ctx.fill();
      } else if (particle.type === "fire") {
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(0, 0, particle.size * ratio, 0, TAU);
        ctx.fill();
      } else {
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(0, 0, particle.size * ratio, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawFloaters() {
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const floater of floaters) {
      const ratio = clamp(floater.life / floater.maxLife, 0, 1);
      ctx.globalAlpha = Math.min(1, ratio * 2);
      ctx.font = `900 ${floater.size}px "Microsoft YaHei UI", sans-serif`;
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(31, 43, 21, 0.45)";
      ctx.strokeText(floater.text, floater.x, floater.y);
      ctx.fillStyle = floater.color;
      ctx.fillText(floater.text, floater.x, floater.y);
    }
    ctx.restore();
  }

  function drawAmbientZombies() {
    ambientZombies.forEach((zombie, index) => {
      const x = zombie.x + Math.sin(realTime * 0.32 + zombie.phase) * 34;
      const y = zombie.y + Math.cos(realTime * 0.27 + zombie.phase) * 18;
      drawZombie(
        {
          x,
          y,
          anim: realTime * 12 + zombie.phase * 4 + index,
          hp: 1,
          maxHp: 1,
          hitFlash: 0,
          wobble: zombie.phase,
        },
        0.82 * zombie.size,
      );
    });
  }

  function drawGameScene() {
    ctx.save();
    const shakeX = shake > 0 ? randomRange(-shake, shake) : 0;
    const shakeY = shake > 0 ? randomRange(-shake, shake) : 0;
    ctx.translate(-camera.x + shakeX, -camera.y + shakeY);

    const behindPlants = orbitPlants.filter((plant) => plant.y <= player.y);
    const frontPlants = orbitPlants.filter((plant) => plant.y > player.y);
    behindPlants.forEach(drawOrbitPlant);

    const viewLeft = camera.x - 90;
    const viewRight = camera.x + VIEW.width + 90;
    const viewTop = camera.y - 120;
    const viewBottom = camera.y + VIEW.height + 90;
    const visibleZombies = zombies.filter(
      (zombie) =>
        !zombie.dead &&
        zombie.x >= viewLeft &&
        zombie.x <= viewRight &&
        zombie.y >= viewTop &&
        zombie.y <= viewBottom,
    );
    const actors = [
      { kind: "player", y: player.y },
      ...visibleZombies.map((zombie) => ({ kind: "zombie", y: zombie.y, zombie })),
    ].sort((a, b) => a.y - b.y);
    for (const actor of actors) {
      if (actor.kind === "player") drawPlayer();
      else drawZombie(actor.zombie);
    }

    frontPlants.forEach(drawOrbitPlant);
    bullets
      .filter(
        (bullet) =>
          bullet.x >= viewLeft &&
          bullet.x <= viewRight &&
          bullet.y >= viewTop &&
          bullet.y <= viewBottom,
      )
      .forEach(drawBullet);
    drawParticles();
    drawFloaters();
    ctx.restore();
  }

  function drawTitleScene() {
    ctx.save();
    ctx.translate(-camera.x, -camera.y);
    orbitPlants.filter((plant) => plant.y <= player.y).forEach(drawOrbitPlant);
    drawAmbientZombies();
    drawPlayer();
    orbitPlants.filter((plant) => plant.y > player.y).forEach(drawOrbitPlant);

    for (let i = 0; i < 5; i += 1) {
      const angle = realTime * 0.45 + (i / 5) * TAU;
      const x = player.x + Math.cos(angle) * (185 + Math.sin(realTime + i) * 8);
      const y = player.y + Math.sin(angle) * (128 + Math.cos(realTime * 1.2 + i) * 5);
      ctx.globalAlpha = 0.45 + Math.sin(realTime * 2.5 + i) * 0.2;
      ctx.shadowColor = "#ffe75d";
      ctx.shadowBlur = 11;
      drawStarShape(x, y, 5, 8, 3.4, realTime * 2 + i, "#ffe968");
    }
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
    drawParticles();
    ctx.restore();
  }

  function draw() {
    const sx = canvas.width / VIEW.width;
    const sy = canvas.height / VIEW.height;
    ctx.setTransform(sx, 0, 0, sy, 0, 0);
    ctx.clearRect(0, 0, VIEW.width, VIEW.height);
    drawLawnBackground();
    if (state === "title") drawTitleScene();
    else if (player) drawGameScene();

    if (!vignetteGradient) {
      vignetteGradient = ctx.createRadialGradient(
        VIEW.width / 2,
        VIEW.height / 2,
        VIEW.height * 0.28,
        VIEW.width / 2,
        VIEW.height / 2,
        VIEW.width * 0.72,
      );
      vignetteGradient.addColorStop(0, "rgba(18, 46, 21, 0)");
      vignetteGradient.addColorStop(1, "rgba(9, 26, 15, 0.13)");
    }
    ctx.fillStyle = vignetteGradient;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }

  function frame(now) {
    const rawDt = Math.max(0, (now - lastTime) / 1000);
    const dt = Math.min(0.033, rawDt);
    lastTime = now;
    realTime += dt;
    if (state === "playing") updateGame(dt * speedMultiplier);
    else if (state === "title") updateTitle(dt);
    else if (
      state === "paused" ||
      state === "draft" ||
      state === "prep" ||
      state === "lost"
    ) {
      updateParticles(dt * 0.15);
    }
    if (state === "playing" && rawDt < 0.2) {
      fpsSampleTime += rawDt;
      fpsSampleFrames += 1;
      if (fpsSampleTime >= 2.5) {
        const measuredFps = fpsSampleFrames / fpsSampleTime;
        if (measuredFps < 42 && renderQualityCap > 0.85) {
          renderQualityCap = Math.max(0.85, renderQualityCap - 0.15);
          resizeCanvas();
          showToast("帧率较低，已自动调整渲染精度", 1300);
        }
        fpsSampleTime = 0;
        fpsSampleFrames = 0;
      }
    } else {
      fpsSampleTime = 0;
      fpsSampleFrames = 0;
    }
    draw();
    window.requestAnimationFrame(frame);
  }

  function bindEvents() {
    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("blur", () => {
      keys.clear();
      pointer.active = false;
      if (state === "playing") togglePause();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && state === "playing") togglePause();
    });

    window.addEventListener("keydown", (event) => {
      const movementKeys = [
        "KeyW",
        "KeyA",
        "KeyS",
        "KeyD",
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
      ];
      if (movementKeys.includes(event.code)) {
        event.preventDefault();
        keys.add(event.code);
      }
      if (event.code === "Space") {
        event.preventDefault();
        if (!event.repeat) triggerDash();
      }
      if (event.code === "KeyF" && !event.repeat) {
        if (state === "playing" || state === "paused") toggleGameSpeed();
      }
      if ((event.code === "Escape" || event.code === "KeyP") && !event.repeat) {
        if (state === "playing" || state === "paused") togglePause();
      }
    });

    window.addEventListener("keyup", (event) => {
      keys.delete(event.code);
    });

    canvas.addEventListener("pointerdown", (event) => {
      if (state !== "playing" || event.button > 0) return;
      pointer.active = true;
      pointer.id = event.pointerId;
      updatePointerTarget(event);
      canvas.setPointerCapture?.(event.pointerId);
    });
    canvas.addEventListener("pointermove", (event) => {
      if (pointer.active && event.pointerId === pointer.id) updatePointerTarget(event);
    });
    const stopPointer = (event) => {
      if (event.pointerId === pointer.id || event.pointerId === undefined) {
        pointer.active = false;
        pointer.id = null;
      }
    };
    canvas.addEventListener("pointerup", stopPointer);
    canvas.addEventListener("pointercancel", stopPointer);

    dom.startButton.addEventListener("click", beginRun);
    dom.howButton.addEventListener("click", () => {
      const collapsed = dom.howPanel.classList.toggle("is-collapsed");
      dom.howButton.textContent = collapsed ? "查看玩法" : "收起玩法";
    });
    dom.pauseButton.addEventListener("click", togglePause);
    dom.muteButton.addEventListener("click", toggleMute);
    dom.gameSpeedButton.addEventListener("click", toggleGameSpeed);
    dom.resumeButton.addEventListener("click", togglePause);
    dom.restartFromPauseButton.addEventListener("click", beginRun);
    dom.endRunButton.addEventListener("click", endRun);
    dom.skipDrawButton.addEventListener("click", skipCurrentDraw);
    dom.toPrepButton.addEventListener("click", openPreparation);
    dom.startNextRoundButton.addEventListener("click", beginNextRoundFromPrep);
    dom.restartButton.addEventListener("click", beginRun);
    dom.homeButton.addEventListener("click", setTitleState);
    attachBackpackDropZone();
  }

  function installDebugApi() {
    if (!new URLSearchParams(window.location.search).has("debug")) return;
    window.__PVZ_ROGUELIKE_DEBUG__ = {
      snapshot() {
        return {
          state,
          elapsed,
          roundElapsed,
          round,
          hp: player?.hp,
          maxHp: player?.maxHp,
          level,
          xp,
          xpNeeded: xpNeededForLevel(level),
          pendingXp,
          luckBonus: Math.round(luckTier() * 18),
          deck: deck.map((card) => card.id),
          backpack: backpack.map((card) => card.id),
          fertilizerBags,
          permanent: { ...permanent },
          stats,
          zombies: zombies.length,
          zombieSample: zombies.slice(0, 3).map((zombie) => ({
            type: zombie.type,
            hp: zombie.maxHp,
            damage: zombie.damage,
            speed: zombie.speed,
            slowTimer: zombie.slowTimer,
          })),
          footballSample: zombies
            .filter((zombie) => zombie.type === "football")
            .slice(0, 3)
            .map((zombie) => ({
              hp: zombie.maxHp,
              damage: zombie.damage,
              speed: zombie.speed,
            })),
          bullets: bullets.length,
          orbitPlants: orbitPlants.length,
          draft: draft ? { ...draft } : null,
        };
      },
      setRoundTime(seconds) {
        roundElapsed = clamp(Number(seconds) || 0, 0, ROUND_SECONDS - 0.001);
        updateHud();
      },
      setRound(value) {
        round = Math.max(1, Math.floor(Number(value) || 1));
        updateHud();
      },
      setDeck(ids) {
        deck = ids.filter((id) => CARD_DEFS[id]).map((id) => createCard(id));
        recalculateDeck({ fullHeal: true });
      },
      setBackpack(ids) {
        backpack = ids.filter((id) => CARD_DEFS[id]).map((id) => createCard(id));
        updateDeckUI();
        if (state === "prep") renderPreparation();
      },
      grantXp(amount) {
        grantExperience(Math.max(0, Math.floor(Number(amount) || 0)));
      },
      addFertilizerBags(amount) {
        fertilizerBags += Math.max(0, Math.floor(Number(amount) || 0));
        if (state === "prep") renderPreparation();
        updateHud();
      },
      openDraft(completedRound = round) {
        if (state !== "playing") return;
        startDraft(completedRound);
      },
      choose(id) {
        if (state === "draft") chooseOffer(id);
      },
      showPrep() {
        if (draft) openPreparation();
      },
      spawnFootball() {
        if (!player) return;
        spawnZombie(player.x + 260, player.y + 90, "football");
      },
      sampleRarities(rounds = 1000) {
        const counts = Object.fromEntries(Object.keys(RARITIES).map((rarity) => [rarity, 0]));
        for (let index = 0; index < rounds; index += 1) {
          for (const id of rollOffers()) counts[CARD_DEFS[id].rarity] += 1;
        }
        return counts;
      },
      end() {
        endRun();
      },
      begin: beginRun,
    };
  }

  function init() {
    cacheDom();
    dom.startButton.disabled = true;
    bindEvents();
    resizeCanvas();
    buildLawn();
    setTitleState();
    installDebugApi();
    loadAssets();
    window.requestAnimationFrame(frame);
  }

  init();
})();




