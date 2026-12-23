/* =========================================================
   Lógica del Juego Navideño en Familia (partida única)
   Guarda automáticamente el progreso y tema en localStorage
   ========================================================= */

const STORAGE_KEY = "juego_navideno_estado_v2";
const THEME_KEY = "juego_navideno_tema";

// Categorías y palabras del juego
const CATEGORIES = [
  [
    "Tradiciones y gastronomía",
    [
      "Piñata", "Ponche", "Peregrinos", "Letanías", "Aguinaldo", "Colación",
      "Tejocote", "Guayaba", "Caña", "Mandarina", "Tamarindo", "Nochebuena",
      "Buñuelos", "Tamales", "Atole", "Pastorela", "Bengala", "Velitas",
      "Cacahuates", "Jícama", "Romeritos", "Bacalao", "Pavo", "Champurrado",
      "Pozole", "Tostadas", "Mole", "Pierna", "Adobo", "Relleno", "Nuez",
      "Almendra", "Arándanos", "Piña", "Ciruela", "Dulces", "Mazapán", "Ate",
      "Polvorones", "Galletas", "Chocolates", "Rompope", "Jamaica", "Picos"
    ]
  ],
  [
    "Nacimiento, pastorela y Biblia",
    [
      "Niño Dios", "Virgen María", "San José", "Belén", "Pesebre", "Establo",
      "Estrella", "Reyes", "Magos", "Melchor", "Gaspar", "Baltasar", "Pastores",
      "Ángeles", "Burro", "Buey", "Ovejas", "Oro", "Incienso", "Mirra",
      "Camello", "Anunciación", "Nazaret", "Galilea", "Judea", "Censo",
      "Mesón", "Posadero", "Pañales", "Manto", "Túnica", "Rebaño", "Cordero",
      "Vaca", "Gallo", "Mula", "Desierto", "Dunas", "Oriente", "Coro",
      "Trompetas", "Arpa", "Tambor", "Relato"
    ]
  ],
  [
    "Adviento y fe",
    [
      "Adviento", "Corona", "Esperanza", "Paz", "Alegría", "Amor", "Velas",
      "Vigilia", "Villancicos", "Gloria", "Aleluya", "Salvación", "Redentor",
      "Mesías", "Emanuel", "Gracia", "Luz", "Oración", "Familia", "Perdón",
      "Caridad", "Bendición", "Novena", "Liturgia", "Evangelio", "Homilía",
      "Cirio", "Inciensario", "Alabanza", "Júbilo", "Bondad", "Humildad",
      "Gratitud", "Unión", "Encuentro", "Promesa", "Milagro", "Redención",
      "Misericordia", "Ternura"
    ]
  ],
  [
    "Ambiente, decoración e invierno",
    [
      "Esferas", "Escarcha", "Pino", "Musgo", "Heno", "Campanas", "Moños",
      "Listones", "Guirnalda", "Luces", "Chimenea", "Regalos", "Abrazo",
      "Brindis", "Sidra", "Uvas", "Cena", "Risas", "Fotos", "Suéter", "Bufanda",
      "Invierno", "Frío", "Faroles", "Cascabeles", "Piñas", "Ramas", "Follaje",
      "Acebo", "Muérdago", "Estrellas", "Guías", "Focos", "Destellos", "Brillo",
      "Lazo", "Envoltura", "Moño", "Caja", "Tarjeta", "Deseo", "Mantel",
      "Vajilla", "Veladora", "Fogata", "Abrigo"
    ]
  ],
  [
    "Extras",
    [
      "Nacimiento", "Cantos", "Posada", "Arrullo", "Lomo", "Ensalada",
      "Manzana", "Canela", "Piloncillo"
    ]
  ],
  [
    "Familiares",
    [
      "Lulú", "Karen", "Brian", "Gabriel", "Susana", "Gisela", "Marichuy",
      "Pedro", "Alex"
    ]
  ]
];

const ALL_WORDS = CATEGORIES.flatMap(([, list]) => list);

// Utilidades de acceso al DOM
const $ = (id) => document.getElementById(id);
const $$ = (sel) => document.querySelectorAll(sel);

// Tema manual (inicia en claro siempre, salvo que el usuario lo cambie)
function applyTheme(theme) {
  const safeTheme = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", safeTheme);

  const btn = $("themeToggle");
  if (btn) {
    const isDark = safeTheme === "dark";
    btn.textContent = isDark ? "Modo claro" : "Modo oscuro";
    btn.setAttribute("aria-pressed", isDark ? "true" : "false");
  }

  try {
    localStorage.setItem(THEME_KEY, safeTheme);
  } catch (_) {
    // Ignora errores de almacenamiento
  }
}

function loadTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
  } catch (_) {
    return "light";
  }
}

// Mezcla aleatoria (Fisher-Yates)
function shuffleWords() {
  const copy = [...ALL_WORDS];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Normaliza texto para buscar sin importar acentos ni mayúsculas
function normalize(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

// Estado inicial (carga de localStorage si existe)
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        mode: parsed.mode || "rand",
        order: Array.isArray(parsed.order) && parsed.order.length === ALL_WORDS.length
          ? parsed.order
          : shuffleWords(),
        marks: parsed.marks && typeof parsed.marks === "object" ? parsed.marks : {},
        log: Array.isArray(parsed.log) ? parsed.log : []
      };
    }
  } catch (_) {
    // Si localStorage no está disponible, se usa estado en memoria
  }

  return {
    mode: "rand",
    order: shuffleWords(),
    marks: {},
    log: []
  };
}

let state = loadState();
let searchQuery = "";
let selectedWord = null;
let resetTimer = null;
let toastTimer = null;

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {
    // Ignora errores de cuota o modo privado
  }
}

// Muestra un aviso temporal en la parte inferior
function showToast(message) {
  const el = $("toast");
  el.textContent = message;
  el.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove("is-visible");
  }, 2000);
}

// Puntos totales de cada equipo en la partida
function getPoints(team) {
  return Object.values(state.marks).filter((mark) => mark === team).length;
}

// Crea una cuadrícula de botones de palabras
function buildWordGrid(words) {
  const grid = document.createElement("div");
  grid.className = "word-grid";

  words.forEach((word) => {
    const mark = state.marks[word];
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "word-btn" + (mark ? ` is-done mark-${mark}` : "");

    const textSpan = document.createElement("span");
    textSpan.className = "word-text";
    textSpan.textContent = word;
    btn.appendChild(textSpan);

    if (mark) {
      const badge = document.createElement("span");
      badge.className = "word-badge";
      badge.textContent = mark === "N" ? "—" : mark;
      badge.setAttribute(
        "aria-label",
        mark === "N" ? "Tachada sin punto" : `Punto del Equipo ${mark}`
      );
      btn.appendChild(badge);
    }

    btn.addEventListener("click", () => openSheet(word));
    grid.appendChild(btn);
  });

  return grid;
}

// Renderiza toda la interfaz
function render() {
  const board = $("board");
  board.textContent = "";

  const normalizedQuery = normalize(searchQuery.trim());
  let totalShown = 0;

  if (state.mode === "cat") {
    CATEGORIES.forEach(([categoryName, words]) => {
      const filtered = normalizedQuery
        ? words.filter((w) => normalize(w).includes(normalizedQuery))
        : words;

      if (!filtered.length) return;
      totalShown += filtered.length;

      const section = document.createElement("section");
      section.className = "cat-section";

      const title = document.createElement("h2");
      title.className = "cat-title";
      const remainingInCat = filtered.filter((w) => !state.marks[w]).length;

      const nameSpan = document.createElement("span");
      nameSpan.textContent = categoryName;

      const countSpan = document.createElement("span");
      countSpan.className = "cat-count";
      countSpan.textContent = `${remainingInCat}/${filtered.length} libres`;

      title.append(nameSpan, countSpan);
      section.append(title, buildWordGrid(filtered));
      board.appendChild(section);
    });
  } else {
    const baseList = state.mode === "abc"
      ? [...ALL_WORDS].sort((a, b) => a.localeCompare(b, "es"))
      : state.order;

    const filtered = normalizedQuery
      ? baseList.filter((w) => normalize(w).includes(normalizedQuery))
      : baseList;

    totalShown = filtered.length;
    if (filtered.length) {
      board.appendChild(buildWordGrid(filtered));
    }
  }

  if (totalShown === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = `No se encontró ninguna palabra con "${searchQuery.trim()}".`;
    board.appendChild(empty);
  }

  // Marcadores y estado
  const pointsA = getPoints("A");
  const pointsB = getPoints("B");
  const markedCount = Object.keys(state.marks).length;
  const remainingCount = ALL_WORDS.length - markedCount;
  const progressPct = Math.round((markedCount / ALL_WORDS.length) * 100);

  $("scoreA").textContent = pointsA;
  $("scoreB").textContent = pointsB;
  $("cardA").classList.toggle("is-leading", pointsA > pointsB);
  $("cardB").classList.toggle("is-leading", pointsB > pointsA);

  $("remainingBadge").textContent = `${remainingCount} libres`;

  const leadEl = $("leadText");
  leadEl.className = "";
  if (pointsA === pointsB) {
    leadEl.textContent = "Empate";
  } else if (pointsA > pointsB) {
    leadEl.textContent = "Va ganando el Equipo A (Dorado)";
    leadEl.classList.add("lead-A");
  } else {
    leadEl.textContent = "Va ganando el Equipo B (Verde)";
    leadEl.classList.add("lead-B");
  }

  $("remainingText").textContent = `Quedan ${remainingCount} de ${ALL_WORDS.length}`;
  $("progressFill").style.width = `${progressPct}%`;

  // Botón de modo activo
  $$("[data-mode]").forEach((btn) => {
    const active = btn.dataset.mode === state.mode;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
  });

  // Habilitar / deshabilitar botón de deshacer
  $("undoBtn").disabled = state.log.length === 0;

  saveState();
}

// Abre la hoja inferior para asignar o editar una palabra
function openSheet(word) {
  selectedWord = word;
  const currentMark = state.marks[word];

  $("sheetWord").textContent = word;
  $("sheetSubtitle").textContent = currentMark
    ? currentMark === "N"
      ? "Actualmente tachada sin punto. ¿Cambiar?"
      : `Actualmente punto del Equipo ${currentMark}. ¿Cambiar?`
    : "¿Quién gana el punto?";

  $("unmarkBtn").hidden = !currentMark;
  $("sheet").hidden = false;
}

function closeSheet() {
  $("sheet").hidden = true;
  selectedWord = null;
}

// Evento del botón de modo oscuro / claro
$("themeToggle").addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
});

// Eventos de cambio de modo
$$("[data-mode]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const newMode = btn.dataset.mode;
    if (newMode === "rand") {
      state.order = shuffleWords();
      showToast("Palabras mezcladas al azar");
    }
    state.mode = newMode;
    render();
  });
});

// Eventos de búsqueda
const searchInput = $("searchInput");
const searchClear = $("searchClear");

searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  searchClear.hidden = searchQuery.length === 0;
  render();
});

searchClear.addEventListener("click", () => {
  searchQuery = "";
  searchInput.value = "";
  searchClear.hidden = true;
  searchInput.focus();
  render();
});

// Eventos del modal
$$("[data-team]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const team = btn.dataset.team;
    if (!selectedWord) return;

    if (team === "") {
      closeSheet();
      return;
    }

    if (team === "UNMARK") {
      delete state.marks[selectedWord];
      state.log = state.log.filter((w) => w !== selectedWord);
      showToast(`Se quitó la marca de "${selectedWord}"`);
      closeSheet();
      render();
      return;
    }

    const wasMarked = Boolean(state.marks[selectedWord]);
    state.marks[selectedWord] = team;
    if (!wasMarked) {
      state.log.push(selectedWord);
    }

    showToast(
      team === "N"
        ? `"${selectedWord}" tachada sin punto`
        : `+1 punto para el Equipo ${team}`
    );
    closeSheet();
    render();
  });
});

// Cerrar modal tocando el fondo oscuro o con Escape
$("sheet").addEventListener("click", (e) => {
  if (e.target === $("sheet")) closeSheet();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("sheet").hidden) closeSheet();
});

// Deshacer última jugada
$("undoBtn").addEventListener("click", () => {
  const lastWord = state.log.pop();
  if (!lastWord) return;
  delete state.marks[lastWord];
  showToast(`Se deshizo "${lastWord}"`);
  render();
});

// Reiniciar todo con doble toque de seguridad
$("resetBtn").addEventListener("click", (e) => {
  const btn = e.currentTarget;
  if (!resetTimer) {
    btn.classList.add("is-armed");
    btn.textContent = "¿Seguro? Toca otra vez";
    resetTimer = setTimeout(() => {
      resetTimer = null;
      btn.classList.remove("is-armed");
      btn.textContent = "Reiniciar partida";
    }, 3200);
    return;
  }

  clearTimeout(resetTimer);
  resetTimer = null;
  btn.classList.remove("is-armed");
  btn.textContent = "Reiniciar partida";

  state = {
    mode: state.mode,
    order: shuffleWords(),
    marks: {},
    log: []
  };
  searchQuery = "";
  searchInput.value = "";
  searchClear.hidden = true;
  showToast("Partida reiniciada");
  render();
});

// Arranque inicial
applyTheme(loadTheme());
render();
