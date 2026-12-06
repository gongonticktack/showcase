// リポジトリ一覧 — /api/repos から取得し、失敗時は Supabase REST へ直接フォールバック

const TYPE_LABELS = {
  web: "Webアプリ",
  local: "ローカル",
};

// カラーパレット（Color Hunt の人気パレットから選定、他サイト使用分は除外）
// colors: パレット本来の4色（ストライプ表示用、比重 41/26/18/15）
// vars:   役割（メイン/サブ/ライト/アクセント）と、パレットから導出した
//         背景・面・文字色。暗いパレットは暗背景＋明文字、明るいパレットは
//         明背景＋暗文字になるよう各パレットごとに定義する。
//         端末のダーク/ライトモードでは切り替えず、常にパレットどおり
//         表示する（2026-11-23 Gomi指示）。
const PALETTES = [
  {
    name: "Ocean Breeze",
    colors: ["#48CAE4", "#90E0EF", "#ADE8F4", "#CAF0F8"],
    vars: {
      main: "#023E8A", sub: "#48CAE4", light: "#ADE8F4", accent: "#90E0EF",
      accentText: "#0077B6",
      bg: "#EFFAFF", surface: "#FDFEFF", surfaceMuted: "#DFF3FB",
      text: "#07304F", muted: "#4A6B82", border: "#C4E2F0",
      onMain: "#F4FBFF", headerSub: "#BFE3F5",
    },
    
  },
  {
    name: "Summer Pop",
    colors: ["#FF9770", "#FFD670", "#E9FF70", "#70D6FF"],
    vars: {
      main: "#E0521F", sub: "#FF9770", light: "#FFD670", accent: "#70D6FF",
      accentText: "#B23A0E",
      bg: "#FFF9EC", surface: "#FFFEF9", surfaceMuted: "#FDEFD2",
      text: "#4A2A14", muted: "#8A6A4A", border: "#F3DFB8",
      onMain: "#FFFEF9", headerSub: "#FFE3C2",
    },
    
  },
  {
    name: "Pastel Garden",
    colors: ["#F38181", "#FCE38A", "#EAFFD0", "#95E1D3"],
    vars: {
      main: "#C94F4F", sub: "#2F8F76", light: "#FCE38A", accent: "#F38181",
      accentText: "#B03A2E",
      bg: "#FBFFF4", surface: "#FEFFFB", surfaceMuted: "#EFF7DC",
      text: "#3D3A2E", muted: "#75806A", border: "#DDE8C4",
      onMain: "#FEFFFB", headerSub: "#FBD9D9",
    },
    
  },
  {
    name: "Cotton Candy",
    colors: ["#AA96DA", "#FCBAD3", "#FFFFD2", "#A8D8EA"],
    vars: {
      main: "#6D4C9F", sub: "#AA96DA", light: "#FFFFD2", accent: "#FCBAD3",
      accentText: "#A03D6E",
      bg: "#FBF7FF", surface: "#FEFDFF", surfaceMuted: "#F1EAF9",
      text: "#3B2E4F", muted: "#7A6E94", border: "#E2D6F2",
      onMain: "#FEFDFF", headerSub: "#DCCFF2",
    },
    
  },
  {
    name: "Midnight Red",
    colors: ["#E94560", "#0F3460", "#16213E", "#1A1A2E"],
    vars: {
      main: "#1A1A2E", sub: "#E94560", light: "#16213E", accent: "#0F3460",
      accentText: "#FF7A93",
      bg: "#12121F", surface: "#1E1E33", surfaceMuted: "#262640",
      text: "#ECECF4", muted: "#9A9AB2", border: "#34344E",
      onMain: "#ECECF4", headerSub: "#B9B9CC",
    },
  },
  {
    name: "Autumn Bold",
    colors: ["#2D4059", "#EA5455", "#F07B3F", "#FFD460"],
    vars: {
      main: "#2D4059", sub: "#EA5455", light: "#FFD460", accent: "#F07B3F",
      accentText: "#C24A12",
      bg: "#FBF6EC", surface: "#FFFEFA", surfaceMuted: "#F6ECD4",
      text: "#22303F", muted: "#66707C", border: "#E7D9BC",
      onMain: "#FFFEFA", headerSub: "#C7D2DE",
    },
    
  },
  {
    name: "Lagoon Fresh",
    colors: ["#1A535C", "#4ECDC4", "#F7FFF7", "#FFE66D"],
    vars: {
      main: "#1A535C", sub: "#4ECDC4", light: "#F7FFF7", accent: "#FFE66D",
      accentText: "#8F6B00",
      bg: "#F2FBF7", surface: "#FDFFFD", surfaceMuted: "#DFF3EC",
      text: "#123A40", muted: "#527A72", border: "#C6E4D8",
      onMain: "#F7FFF7", headerSub: "#BFE3D9",
    },
    
  },
  {
    name: "Peach Sorbet",
    colors: ["#FFAAA5", "#FFD3B6", "#DCEDC1", "#A8E6CF"],
    vars: {
      main: "#C65B4E", sub: "#3E8E73", light: "#FFD3B6", accent: "#FFAAA5",
      accentText: "#A83E32",
      bg: "#FFFBF2", surface: "#FFFEF8", surfaceMuted: "#FDEBD9",
      text: "#43302A", muted: "#8A6E62", border: "#F2DCC4",
      onMain: "#FFFEF8", headerSub: "#FFD9CE",
    },
    
  },
  {
    name: "Royal Gold",
    colors: ["#14213D", "#FCA311", "#E5E5E5", "#8ECAE6"],
    vars: {
      main: "#14213D", sub: "#FCA311", light: "#E5E5E5", accent: "#8ECAE6",
      accentText: "#A86E06",
      bg: "#F5F7FA", surface: "#FCFDFE", surfaceMuted: "#E8EDF3",
      text: "#182236", muted: "#5E6B82", border: "#D3DAE4",
      onMain: "#FCFDFE", headerSub: "#B9C6D8",
    },
    
  },
  {
    name: "Grape Wine",
    colors: ["#5F0F40", "#9A031E", "#FB8B24", "#E36414"],
    vars: {
      main: "#5F0F40", sub: "#9A031E", light: "#E36414", accent: "#FB8B24",
      accentText: "#FFAB5E",
      bg: "#1E0716", surface: "#2E0E26", surfaceMuted: "#3B1431",
      text: "#F6E9F1", muted: "#B99AAD", border: "#4E2140",
      onMain: "#F6E9F1", headerSub: "#D9BCCD",
    },
  },
  {
    name: "Sage Cream",
    colors: ["#FFC6AC", "#FFF6DC", "#C4C1A4", "#9E9FA5"],
    vars: {
      main: "#6B705C", sub: "#9E9FA5", light: "#FFF6DC", accent: "#FFC6AC",
      accentText: "#8A5A3B",
      bg: "#FBF8EC", surface: "#FFFDF6", surfaceMuted: "#EFEAD6",
      text: "#3A3D33", muted: "#74786A", border: "#DDD8C2",
      onMain: "#FFFDF6", headerSub: "#E4E8D3",
    },
  },
  {
    name: "Coral Flame",
    colors: ["#FFEDCE", "#FFC193", "#FF8383", "#FF3737"],
    vars: {
      main: "#D92B2B", sub: "#FF8383", light: "#FFEDCE", accent: "#FFC193",
      accentText: "#C22418",
      bg: "#FFF6E8", surface: "#FFFCF5", surfaceMuted: "#FDEBD2",
      text: "#4A1F16", muted: "#96685A", border: "#F5D9B8",
      onMain: "#FFFCF5", headerSub: "#FFD9C4",
    },
  },
  {
    name: "Nebula Night",
    colors: ["#1E104E", "#452E5A", "#FF653F", "#FFC85C"],
    vars: {
      main: "#1E104E", sub: "#FF653F", light: "#452E5A", accent: "#FFC85C",
      accentText: "#FFC85C",
      bg: "#150A38", surface: "#241457", surfaceMuted: "#2E1B66",
      text: "#F2EDFF", muted: "#AEA3D4", border: "#3D2A75",
      onMain: "#F2EDFF", headerSub: "#C9BDF0",
    },
  },
  {
    name: "Candy Soda",
    colors: ["#9ED3DC", "#FEFD99", "#FCB7C7", "#CA6180"],
    vars: {
      main: "#2E7D96", sub: "#CA6180", light: "#FEFD99", accent: "#9ED3DC",
      accentText: "#B23A5E",
      bg: "#FDFDF2", surface: "#FEFFFE", surfaceMuted: "#F3F6DC",
      text: "#33393B", muted: "#75807E", border: "#DEE8C8",
      onMain: "#FEFFFE", headerSub: "#D8EFF5",
    },
  },
  {
    name: "Wine Mint",
    colors: ["#6E1A37", "#AE2448", "#72BAA9", "#D5E7B5"],
    vars: {
      main: "#6E1A37", sub: "#AE2448", light: "#D5E7B5", accent: "#72BAA9",
      accentText: "#8FD8C6",
      bg: "#220711", surface: "#35101E", surfaceMuted: "#421627",
      text: "#F9EDF2", muted: "#C4A3B0", border: "#572036",
      onMain: "#F9EDF2", headerSub: "#E3C3CF",
    },
  },
  {
    name: "Retro Signal",
    colors: ["#DB1A1A", "#FFF6F6", "#8CC7C4", "#2C687B"],
    vars: {
      main: "#2C687B", sub: "#DB1A1A", light: "#FFF6F6", accent: "#8CC7C4",
      accentText: "#B01313",
      bg: "#F7FBFB", surface: "#FEFEFE", surfaceMuted: "#E4F0EF",
      text: "#1E3238", muted: "#5F7A80", border: "#CFE2E0",
      onMain: "#FFF6F6", headerSub: "#C4DEE4",
    },
  },
  {
    name: "Deep Lagoon",
    colors: ["#557B83", "#39AEA9", "#A2D5AB", "#E5EFC1"],
    vars: {
      main: "#2F5D66", sub: "#39AEA9", light: "#E5EFC1", accent: "#A2D5AB",
      accentText: "#1F7A6E",
      bg: "#F2F8EC", surface: "#FCFEF8", surfaceMuted: "#E2EFD8",
      text: "#1F3A38", muted: "#5E7A72", border: "#CFE3CE",
      onMain: "#F4FBF2", headerSub: "#CDE8DF",
    },
  },
  {
    name: "Pastel Dream",
    colors: ["#FFD5E5", "#FFFFDD", "#A0FFE6", "#81F5FF"],
    vars: {
      main: "#7B61A8", sub: "#4FB8C9", light: "#FFFFDD", accent: "#FFD5E5",
      accentText: "#B04A7E",
      bg: "#FEFEF6", surface: "#FEFFFE", surfaceMuted: "#FDF3E3",
      text: "#3E3A52", muted: "#7E7A96", border: "#E8E4C8",
      onMain: "#FEFFFE", headerSub: "#E4DCF5",
    },
  },
  {
    name: "Forest Floor",
    colors: ["#328E6E", "#67AE6E", "#90C67C", "#E1EEBC"],
    vars: {
      main: "#1F6B4A", sub: "#328E6E", light: "#E1EEBC", accent: "#90C67C",
      accentText: "#1F7A4D",
      bg: "#F4FAEC", surface: "#FDFFFA", surfaceMuted: "#E6F2D4",
      text: "#20392A", muted: "#617A68", border: "#D2E4C2",
      onMain: "#F2FBEE", headerSub: "#CDE8CE",
    },
  },
  {
    name: "Sorbet Pop",
    colors: ["#FFD36E", "#FFF56D", "#99FFCD", "#9FB4FF"],
    vars: {
      main: "#4A5FC1", sub: "#E8A91C", light: "#FFF56D", accent: "#99FFCD",
      accentText: "#9A6E00",
      bg: "#FFFEF2", surface: "#FFFEFA", surfaceMuted: "#FCF3CE",
      text: "#33352E", muted: "#7C7E6E", border: "#EDE6BC",
      onMain: "#FFFEFA", headerSub: "#DCE2FF",
    },
  },
];

const PALETTE_VAR_KEYS = {
  main: "--main",
  sub: "--sub",
  light: "--light",
  accent: "--accent",
  accentText: "--accent-text",
  bg: "--bg",
  surface: "--surface",
  surfaceMuted: "--surface-muted",
  text: "--text",
  muted: "--muted",
  border: "--border",
  onMain: "--on-main",
  headerSub: "--header-sub",
};


function applyPalette(palette) {
  const root = document.documentElement;
  for (const [key, cssVar] of Object.entries(PALETTE_VAR_KEYS)) {
    root.style.setProperty(cssVar, palette.vars[key]);
  }
  // ストライプはパレット本来の4色をそのまま使う
  const stripe = document.querySelectorAll(".palette-stripe > span");
  stripe.forEach((span, i) => {
    if (palette.colors[i]) span.style.background = palette.colors[i];
  });
}

// パレットの4色を 41/26/18/15 の比率で並べたバー（ヘッダーのストライプと同じ形式）を作る
function buildBar(palette) {
  const bar = el("span", "palette-bar");
  bar.setAttribute("aria-hidden", "true");
  for (const color of palette.colors) {
    const seg = document.createElement("span");
    seg.style.background = color;
    bar.appendChild(seg);
  }
  return bar;
}

// リロード時と新規アクセス時のみ選び直し、アプリ内移動では維持する判定
// （単一ページ＝常にTOP画面扱い。パレットとデザインで共通）
function shouldRandomize() {
  const navEntry = performance.getEntriesByType("navigation")[0];
  const navType = navEntry ? navEntry.type : "navigate";
  const fromSameApp = !!document.referrer && document.referrer.startsWith(location.origin);
  return navType === "reload" || !fromSameApp;
}

// デザイン（UIテーマ）。パレットとは独立したランダム軸で、
// <html data-design="..."> を切り替えて styles.css のテーマ別ブロックが効く。
const DESIGNS = [
  { id: "liquid-glass", name: "グラスモーフィズム" },
  { id: "collage", name: "コラージュ" },
  { id: "clay", name: "クレイモーフィズム" },
  { id: "neumorphism", name: "ニューモーフィズム" },
  { id: "big-type", name: "ビッグタイポ" },
  { id: "retro-future", name: "レトロフューチャー" },
  { id: "neo-brutalism", name: "ネオブルータリズム" },
  { id: "visible-borders", name: "ボーダー可視化" },
  { id: "material", name: "マテリアル" },
  { id: "flat", name: "フラット" },
];

function applyDesign(design) {
  document.documentElement.dataset.design = design.id;
}

function initDesign() {
  const button = document.getElementById("design-button");
  const buttonName = document.getElementById("design-button-name");
  const menu = document.getElementById("design-menu");
  if (!button || !menu) return;

  function closeMenu() {
    menu.hidden = true;
    button.setAttribute("aria-expanded", "false");
  }
  function openMenu() {
    // もう一方のプルダウンは閉じる
    const other = document.getElementById("palette-menu");
    if (other) other.hidden = true;
    menu.hidden = false;
    button.setAttribute("aria-expanded", "true");
  }

  function selectDesign(index) {
    const design = DESIGNS[index];
    applyDesign(design);
    try { sessionStorage.setItem("appDesignIndex", String(index)); } catch (e) {}
    buttonName.textContent = design.name;
    [...menu.children].forEach((item, i) => {
      const selected = i === index;
      item.classList.toggle("is-selected", selected);
      item.setAttribute("aria-selected", String(selected));
    });
  }

  DESIGNS.forEach((design, i) => {
    const item = el("li", "palette-item");
    item.setAttribute("role", "option");
    item.setAttribute("aria-selected", "false");
    item.tabIndex = -1;
    const head = el("span", "palette-item-head");
    head.appendChild(el("span", "palette-item-name", design.name));
    head.appendChild(el("span", "palette-check", "✓"));
    item.appendChild(head);
    item.addEventListener("click", () => {
      selectDesign(i);
      closeMenu();
      button.focus();
    });
    menu.appendChild(item);
  });

  button.addEventListener("click", (e) => {
    e.stopPropagation();
    if (menu.hidden) openMenu();
    else closeMenu();
  });
  menu.addEventListener("click", (e) => e.stopPropagation());
  document.addEventListener("click", closeMenu);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !menu.hidden) {
      closeMenu();
      button.focus();
    }
  });

  // ?design=<id> があれば最優先でそのテーマにする（確認用にも使う）
  const queryDesign = new URLSearchParams(location.search).get("design");
  const queryIndex = DESIGNS.findIndex((d) => d.id === queryDesign);
  if (queryIndex >= 0) {
    selectDesign(queryIndex);
    return;
  }

  let savedDesign = null;
  try { savedDesign = sessionStorage.getItem("appDesignIndex"); } catch (e) {}
  if (shouldRandomize()) savedDesign = null;
  const savedIndex = savedDesign === null ? NaN : parseInt(savedDesign, 10);
  if (Number.isInteger(savedIndex) && savedIndex >= 0 && savedIndex < DESIGNS.length) {
    selectDesign(savedIndex);
  } else {
    selectDesign(Math.floor(Math.random() * DESIGNS.length));
  }
}

function initPalette() {
  const button = document.getElementById("palette-button");
  const buttonSwatch = document.getElementById("palette-button-swatch");
  const buttonName = document.getElementById("palette-button-name");
  const menu = document.getElementById("palette-menu");

  function closeMenu() {
    menu.hidden = true;
    button.setAttribute("aria-expanded", "false");
  }
  function openMenu() {
    // もう一方のプルダウンは閉じる
    const other = document.getElementById("design-menu");
    if (other) other.hidden = true;
    menu.hidden = false;
    button.setAttribute("aria-expanded", "true");
  }

  // 選択は sessionStorage に保存し、その訪問中（アプリ内移動）は引き継ぐ
  function selectPalette(index) {
    const palette = PALETTES[index];
    applyPalette(palette);
    try { sessionStorage.setItem('appPaletteIndex', String(index)); } catch (e) {}
    [...buttonSwatch.children].forEach((seg, i) => {
      if (palette.colors[i]) seg.style.background = palette.colors[i];
    });
    buttonName.textContent = palette.name;
    [...menu.children].forEach((item, i) => {
      const selected = i === index;
      item.classList.toggle("is-selected", selected);
      item.setAttribute("aria-selected", String(selected));
    });
  }

  PALETTES.forEach((palette, i) => {
    const item = el("li", "palette-item");
    item.setAttribute("role", "option");
    item.setAttribute("aria-selected", "false");
    item.tabIndex = -1;
    const head = el("span", "palette-item-head");
    head.appendChild(el("span", "palette-item-name", palette.name));
    head.appendChild(el("span", "palette-check", "✓"));
    item.appendChild(head);
    item.appendChild(buildBar(palette));
    item.addEventListener("click", () => {
      selectPalette(i);
      closeMenu();
      button.focus();
    });
    menu.appendChild(item);
  });

  button.addEventListener("click", (e) => {
    e.stopPropagation();
    if (menu.hidden) openMenu();
    else closeMenu();
  });
  // メニュー内のクリックで外側クリック判定にならないようにする
  menu.addEventListener("click", (e) => e.stopPropagation());
  document.addEventListener("click", closeMenu);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !menu.hidden) {
      closeMenu();
      button.focus();
    }
  });

  // 単一ページ＝常にTOP画面扱い: リロード時と新規アクセス時のみランダムに選び直す
  let savedPalette = null;
  try { savedPalette = sessionStorage.getItem('appPaletteIndex'); } catch (e) {}
  if (shouldRandomize()) savedPalette = null;
  const savedIndex = savedPalette === null ? NaN : parseInt(savedPalette, 10);
  if (Number.isInteger(savedIndex) && savedIndex >= 0 && savedIndex < PALETTES.length) {
    selectPalette(savedIndex);
  } else {
    selectPalette(Math.floor(Math.random() * PALETTES.length));
  }
}

let allRepos = [];
let firstRenderDone = false;

// ---- 共通インタラクション層（全テーマ共通） ----
// スクロールテリング（軽量版）：カードが視界に入るとフェード＋スライドイン。
// 初回描画のカードだけを対象にし、絞り込み後の再描画では即時表示する。
// 動きは transform ではなく translate / opacity で行い、テーマ側の
// transform（ホバーの浮き・傾き、コラージュの回転）と競合させない。
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;
let revealObserver = null;

function primeReveal() {
  if (reduceMotion || !("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("js-reveal");
  revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-inview");
          revealObserver.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.08 }
  );
}

// 体験型3D：細かいポインタでのみ、カードがマウス位置で軽く傾く。
// インライン transform で当てるため、離れたら消してテーマ側ホバーに戻す。
function attachTilt(card) {
  if (!finePointer || reduceMotion) return;
  card.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const r = card.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    card.style.transition = "transform 0.1s ease-out";
    card.style.transform =
      "perspective(900px) rotateX(" + (-py * 6).toFixed(2) + "deg)" +
      " rotateY(" + (px * 6).toFixed(2) + "deg) translateY(-4px)";
  });
  card.addEventListener("pointerleave", () => {
    card.style.transition = "";
    card.style.transform = "";
  });
}

async function fetchRepos() {
  try {
    const res = await fetch("/api/repos");
    if (!res.ok) throw new Error("api " + res.status);
    return await res.json();
  } catch (e) {
    // フォールバック: config.json の Supabase REST を直接読む
    const cfgRes = await fetch("config.json");
    const cfg = await cfgRes.json();
    const url =
      cfg.supabase.url +
      "/rest/v1/github_repos?select=*&order=sort_order.asc";
    const res = await fetch(url, {
      headers: {
        apikey: cfg.supabase.key,
        authorization: "Bearer " + cfg.supabase.key,
        accept: "application/json",
      },
    });
    if (!res.ok) throw new Error("supabase " + res.status);
    return await res.json();
  }
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

// カード本体クリックの遷移先：Webアプリはアプリ本体、ローカルはリポジトリ
function targetUrl(repo) {
  return repo.app_type === "web" && repo.app_url ? repo.app_url : repo.repo_url;
}

function buildCard(repo) {
  const card = el("article", "card type-" + (repo.app_type || "local"));
  card.tabIndex = 0;
  card.setAttribute("role", "link");
  card.setAttribute("aria-label", repo.title + "を開く");

  if (repo.thumbnail) {
    const img = document.createElement("img");
    img.className = "card-thumb";
    img.src = repo.thumbnail;
    img.alt = repo.title;
    img.loading = "lazy";
    card.appendChild(img);
  }

  const body = el("div", "card-body");

  const head = el("div", "card-head");
  head.appendChild(el("h3", "card-name", repo.title));
  head.appendChild(
    el("span", "badge badge-" + (repo.app_type || "local"),
      TYPE_LABELS[repo.app_type] || repo.app_type || "")
  );
  body.appendChild(head);

  if (repo.description) body.appendChild(el("p", "card-summary", repo.description));

  const foot = el("div", "card-foot");
  if (repo.language) foot.appendChild(el("span", "card-lang", repo.language));
  const detailBtn = el("button", "detail-btn", "詳細");
  detailBtn.type = "button";
  detailBtn.addEventListener("click", (e) => {
    // カード本体のクリック（アプリ／リポジトリ遷移）と干渉させない
    e.stopPropagation();
    openModal(repo);
  });
  foot.appendChild(detailBtn);
  body.appendChild(foot);

  card.appendChild(body);

  const open = () => {
    const url = targetUrl(repo);
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  };
  card.addEventListener("click", open);
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter") open();
  });

  attachTilt(card);

  return card;
}

// ---- 詳細モーダル ----
// 操作デモの画面録画GIF（Supabase Storage: showcase-demos バケット）
// GIFがあるリポジトリだけモーダルの「使い方」欄の中に表示する（?v=2 は差し替え時のキャッシュ回避）
const DEMO_GIF_BASE =
  "https://ngsfugndmboqquyksnwr.supabase.co/storage/v1/object/public/showcase-demos/";
const DEMO_GIFS = {
  jobdex: "jobdex.gif?v=2",
  earnings_atelier: "earnings_atelier.gif?v=2",
  exam_dojo: "exam_dojo.gif?v=2",
  tool_trove: "tool_trove.gif?v=2",
  whats_for_dinner: "whats_for_dinner.gif?v=2",
  ear_snacks: "ear_snacks.gif?v=2",
  stock_seeds: "stock_seeds.gif?v=2",
  ai_tinkerlab: "ai_tinkerlab.gif?v=2",
  it_postman: "it_postman.gif?v=2",
};

const overlay = () => document.getElementById("modal-overlay");
let lastFocus = null;

function openModal(repo) {
  lastFocus = document.activeElement;
  const ov = overlay();
  const thumb = document.getElementById("modal-thumb");
  if (repo.thumbnail) {
    thumb.src = repo.thumbnail;
    thumb.alt = repo.title;
    thumb.hidden = false;
  } else {
    thumb.hidden = true;
  }
  document.getElementById("modal-title").textContent = repo.title;
  const badge = document.getElementById("modal-badge");
  badge.className = "badge badge-" + (repo.app_type || "local");
  badge.textContent = TYPE_LABELS[repo.app_type] || repo.app_type || "";
  document.getElementById("modal-meta").textContent =
    [repo.name, repo.language].filter(Boolean).join(" ・ ");
  document.getElementById("modal-description").textContent = repo.description || "";
  document.getElementById("modal-usage").textContent = repo.usage || "";
  const demo = document.getElementById("modal-demo");
  const demoImg = document.getElementById("modal-demo-img");
  const demoFile = DEMO_GIFS[repo.name];
  if (demoFile) {
    demoImg.src = DEMO_GIF_BASE + demoFile;
    demoImg.alt = repo.title + " を使っている様子の画面録画";
    demo.hidden = false;
  } else {
    demo.hidden = true;
    demoImg.removeAttribute("src");
  }
  const openLink = document.getElementById("modal-open");
  openLink.href = targetUrl(repo) || "#";
  openLink.textContent =
    repo.app_type === "web" ? "アプリを開く" : "リポジトリを開く";
  const repoLink = document.getElementById("modal-repo");
  if (repo.repo_url) {
    repoLink.href = repo.repo_url;
    // Webアプリのときだけ「アプリを開く」と別にリポジトリリンクを出す
    repoLink.hidden = repo.app_type !== "web";
  } else {
    repoLink.hidden = true;
  }
  ov.hidden = false;
  document.getElementById("modal-close").focus();
}

function closeModal() {
  overlay().hidden = true;
  const demoImg = document.getElementById("modal-demo-img");
  if (demoImg) demoImg.removeAttribute("src");
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}

function initModal() {
  document.getElementById("modal-close").addEventListener("click", closeModal);
  overlay().addEventListener("click", (e) => {
    if (e.target === overlay()) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !overlay().hidden) closeModal();
  });
}

function currentFilters() {
  return {
    q: document.getElementById("search").value.trim().toLowerCase(),
    type: document.getElementById("filter-type").value,
  };
}

function matches(repo, f) {
  if (f.type && repo.app_type !== f.type) return false;
  if (f.q) {
    const hay = [repo.name, repo.title, repo.description, repo.usage, repo.language]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    if (!hay.includes(f.q)) return false;
  }
  return true;
}

function render() {
  const f = currentFilters();
  const shown = allRepos.filter((r) => matches(r, f));

  document.getElementById("count-shown").textContent = shown.length;

  const grid = document.getElementById("cards");
  grid.innerHTML = "";
  const animateIn = !!revealObserver && !firstRenderDone;
  for (const r of shown) {
    const card = buildCard(r);
    grid.appendChild(card);
    if (animateIn) revealObserver.observe(card);
    else card.classList.add("is-inview");
  }
  firstRenderDone = true;

  const msg = document.getElementById("status-msg");
  if (shown.length === 0) {
    msg.textContent = "該当するリポジトリがありません。";
    msg.hidden = false;
  } else {
    msg.hidden = true;
  }
}

function initSummary() {
  document.getElementById("count-total").textContent = allRepos.length;
  document.getElementById("count-web").textContent = allRepos.filter(
    (r) => r.app_type === "web"
  ).length;
  document.getElementById("count-local").textContent = allRepos.filter(
    (r) => r.app_type === "local"
  ).length;
}

async function init() {
  const msg = document.getElementById("status-msg");
  try {
    allRepos = await fetchRepos();
  } catch (e) {
    msg.textContent = "データの取得に失敗しました。";
    msg.hidden = false;
    return;
  }
  initSummary();
  render();

  document.getElementById("search").addEventListener("input", render);
  document.getElementById("filter-type").addEventListener("change", render);
}

initDesign();
initPalette();
initModal();
primeReveal();
init();
