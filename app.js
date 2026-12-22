/* ==========================================================================
   Pokédex Live — Powered by PokéAPI (https://pokeapi.co/api/v2/)
   All 1,025 Pokémon (Gen 1–9), Official Artwork, Shiny, Cries & Evolutions
   ========================================================================== */

(() => {
  'use strict';

  const API_BASE = 'https://pokeapi.co/api/v2';
  const MAX_POKEMON_ID = 1025;
  const PAGE_SIZE = 24;

  // Official 18-type colors & Thai labels
  const TYPE_INFO = {
    normal:   { th: 'ปกติ',     en: 'Normal',   color: '#919aa2' },
    fire:     { th: 'ไฟ',       en: 'Fire',     color: '#f97316' },
    water:    { th: 'น้ำ',      en: 'Water',    color: '#3b82f6' },
    grass:    { th: 'พืช',      en: 'Grass',    color: '#22c55e' },
    electric: { th: 'ไฟฟ้า',    en: 'Electric', color: '#eab308' },
    ice:      { th: 'น้ำแข็ง',  en: 'Ice',      color: '#06b6d4' },
    fighting: { th: 'ต่อสู้',   en: 'Fighting', color: '#dc2626' },
    poison:   { th: 'พิษ',      en: 'Poison',   color: '#a855f7' },
    ground:   { th: 'ดิน',      en: 'Ground',   color: '#d97706' },
    flying:   { th: 'บิน',      en: 'Flying',   color: '#6366f1' },
    psychic:  { th: 'พลังจิต',  en: 'Psychic',  color: '#ec4899' },
    bug:      { th: 'แมลง',     en: 'Bug',      color: '#84cc16' },
    rock:     { th: 'หิน',      en: 'Rock',     color: '#a16207' },
    ghost:    { th: 'ผี',       en: 'Ghost',    color: '#6d28d9' },
    dragon:   { th: 'มังกร',    en: 'Dragon',   color: '#4f46e5' },
    dark:     { th: 'ความมืด',  en: 'Dark',     color: '#475569' },
    steel:    { th: 'เหล็ก',    en: 'Steel',    color: '#64748b' },
    fairy:    { th: 'แฟรี่',    en: 'Fairy',    color: '#f472b6' }
  };

  // Attacker -> Defender effectiveness multipliers
  const TYPE_CHART = {
    normal:   { rock: 0.5, ghost: 0, steel: 0.5 },
    fire:     { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
    water:    { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
    grass:    { fire: 0.5, water: 2, grass: 0.5, poison: 0.5, ground: 2, flying: 0.5, bug: 0.5, rock: 2, dragon: 0.5, steel: 0.5 },
    electric: { water: 2, grass: 0.5, electric: 0.5, ground: 0, flying: 2, dragon: 0.5 },
    ice:      { fire: 0.5, water: 0.5, grass: 2, ice: 0.5, ground: 2, flying: 2, dragon: 2, steel: 0.5 },
    fighting: { normal: 2, ice: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, rock: 2, ghost: 0, dark: 2, steel: 2, fairy: 0.5 },
    poison:   { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
    ground:   { fire: 2, grass: 0.5, electric: 2, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
    flying:   { grass: 2, electric: 0.5, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
    psychic:  { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
    bug:      { fire: 0.5, grass: 2, fighting: 0.5, poison: 0.5, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5, fairy: 0.5 },
    rock:     { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
    ghost:    { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
    dragon:   { dragon: 2, steel: 0.5, fairy: 0 },
    dark:     { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
    steel:    { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5, fairy: 2 },
    fairy:    { fire: 0.5, fighting: 2, poison: 0.5, dragon: 2, dark: 2, steel: 0.5 }
  };

  const GEN_RANGES = {
    1: [1, 151, 'Gen 1 • Kanto'],
    2: [152, 251, 'Gen 2 • Johto'],
    3: [252, 386, 'Gen 3 • Hoenn'],
    4: [387, 493, 'Gen 4 • Sinnoh'],
    5: [494, 649, 'Gen 5 • Unova'],
    6: [650, 721, 'Gen 6 • Kalos'],
    7: [722, 809, 'Gen 7 • Alola'],
    8: [810, 905, 'Gen 8 • Galar'],
    9: [906, 1025, 'Gen 9 • Paldea']
  };

  const STAT_META = [
    ['hp',              'HP',      '#22c55e'],
    ['attack',          'Attack',  '#f97316'],
    ['defense',         'Defense', '#eab308'],
    ['special-attack',  'Sp. Atk', '#3b82f6'],
    ['special-defense', 'Sp. Def', '#14b8a6'],
    ['speed',           'Speed',   '#ec4899']
  ];

  // Safe localStorage helpers
  function safeGet(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function safeSet(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore quota / privacy mode errors
    }
  }

  // App state & in-memory API caches
  const state = {
    index: [],              // [{ id, name }]
    filtered: [],           // currently matching index entries
    visibleCount: PAGE_SIZE,
    search: '',
    type: 'all',
    gen: 'all',
    sort: 'id-asc',
    onlyFavs: false,
    shiny: false,
    selectedId: null,
    detailTab: 'about',
    favorites: Array.isArray(safeGet('pokedex_api_favs_v1', []))
      ? safeGet('pokedex_api_favs_v1', []).filter(x => typeof x === 'number')
      : [],
    theme: safeGet('pokedex_api_theme_v1', 'dark')
  };

  const pokemonCache = new Map();
  const speciesCache = new Map();
  const evoCache = new Map();
  const typeCache = new Map(); // typeName -> Set<id>
  let renderToken = 0;

  // Helpers
  function formatId(id) {
    return '#' + String(id).padStart(4, '0');
  }

  function extractIdFromUrl(url) {
    const m = url.match(/\/(\d+)\/?$/);
    return m ? Number(m[1]) : 0;
  }

  function getGenLabel(id) {
    for (const [min, max, label] of Object.values(GEN_RANGES)) {
      if (id >= min && id <= max) return label;
    }
    return 'Unknown';
  }

  function getArtworkUrl(id, shiny) {
    const folder = shiny ? 'other/official-artwork/shiny' : 'other/official-artwork';
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${folder}/${id}.png`;
  }

  function getFallbackSpriteUrl(id, shiny) {
    return shiny
      ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/shiny/${id}.png`
      : `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
  }

  function formatName(str) {
    return str.replace(/-/g, ' ');
  }

  function getStatMap(pokemon) {
    const map = {};
    pokemon.stats.forEach(s => {
      map[s.stat.name] = s.base_stat;
    });
    return map;
  }

  function getBST(pokemon) {
    return pokemon.stats.reduce((sum, s) => sum + s.base_stat, 0);
  }

  function renderTypeBadge(typeKey, suffix = '') {
    const info = TYPE_INFO[typeKey] || { en: typeKey, color: '#64748b' };
    return `<span class="type-pill" style="background:${info.color}">${info.en}${suffix ? ' ' + suffix : ''}</span>`;
  }

  function pokeballWatermark() {
    return `<svg viewBox="0 0 100 100" class="pokeball-watermark" aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="8"/>
      <line x1="4" y1="50" x2="96" y2="50" stroke="currentColor" stroke-width="8"/>
      <circle cx="50" cy="50" r="14" fill="var(--card)" stroke="currentColor" stroke-width="8"/>
    </svg>`;
  }

  function computeMatchups(types) {
    const out = { weak4: [], weak2: [], resist2: [], resist4: [], immune: [] };
    Object.keys(TYPE_INFO).forEach(atk => {
      let mult = 1;
      types.forEach(def => {
        const chart = TYPE_CHART[atk] || {};
        if (chart[def] !== undefined) mult *= chart[def];
      });
      if (mult === 0) out.immune.push(atk);
      else if (mult === 4) out.weak4.push(atk);
      else if (mult === 2) out.weak2.push(atk);
      else if (mult === 0.5) out.resist2.push(atk);
      else if (mult === 0.25) out.resist4.push(atk);
    });
    return out;
  }

  // =========================================================================
  // API Fetching with Caching
  // =========================================================================
  async function fetchJson(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  async function loadPokemonIndex() {
    const cached = safeGet('pokedex_api_index_v1', null);
    if (Array.isArray(cached) && cached.length >= 1000) {
      state.index = cached;
      return;
    }
    const data = await fetchJson(`${API_BASE}/pokemon?limit=${MAX_POKEMON_ID}`);
    state.index = data.results.map((item, idx) => ({
      id: extractIdFromUrl(item.url) || idx + 1,
      name: item.name
    })).filter(p => p.id <= MAX_POKEMON_ID);
    safeSet('pokedex_api_index_v1', state.index);
  }

  async function fetchPokemon(id) {
    if (pokemonCache.has(id)) return pokemonCache.get(id);
    const data = await fetchJson(`${API_BASE}/pokemon/${id}`);
    pokemonCache.set(id, data);
    return data;
  }

  async function fetchSpecies(id) {
    if (speciesCache.has(id)) return speciesCache.get(id);
    const data = await fetchJson(`${API_BASE}/pokemon-species/${id}`);
    speciesCache.set(id, data);
    return data;
  }

  async function fetchEvolutionChain(url) {
    if (evoCache.has(url)) return evoCache.get(url);
    const data = await fetchJson(url);
    evoCache.set(url, data);
    return data;
  }

  async function fetchTypeIds(typeName) {
    if (typeCache.has(typeName)) return typeCache.get(typeName);
    const data = await fetchJson(`${API_BASE}/type/${typeName}`);
    const ids = new Set(
      data.pokemon
        .map(entry => extractIdFromUrl(entry.pokemon.url))
        .filter(id => id >= 1 && id <= MAX_POKEMON_ID)
    );
    typeCache.set(typeName, ids);
    return ids;
  }

  // =========================================================================
  // Theme & Favorites
  // =========================================================================
  function applyTheme(theme) {
    state.theme = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', state.theme);
    document.getElementById('themeIcon').textContent = state.theme === 'dark' ? '☀️' : '🌙';
    safeSet('pokedex_api_theme_v1', state.theme);
    if (state.selectedId && !document.getElementById('detailModal').classList.contains('hidden')) {
      const p = pokemonCache.get(state.selectedId);
      if (p) drawRadar(p);
    }
  }

  function updateFavBadge() {
    document.getElementById('favCountBadge').textContent = state.favorites.length;
  }

  function toggleFav(id) {
    const idx = state.favorites.indexOf(id);
    if (idx === -1) state.favorites.push(id);
    else state.favorites.splice(idx, 1);
    safeSet('pokedex_api_favs_v1', state.favorites);
    updateFavBadge();

    document.querySelectorAll(`.fav-icon-btn[data-fav="${id}"]`).forEach(btn => {
      const active = state.favorites.includes(id);
      btn.classList.toggle('active', active);
      btn.textContent = active ? '♥' : '♡';
      btn.title = active ? 'ลบออกจากตัวโปรด' : 'เพิ่มเป็นตัวโปรด';
    });

    if (state.selectedId === id) {
      updateModalFavBtn(id);
    }
    if (state.onlyFavs) {
      applyFilters(true);
    }
  }

  function updateModalFavBtn(id) {
    const active = state.favorites.includes(id);
    const btn = document.getElementById('modalFavBtn');
    btn.textContent = active ? '♥' : '♡';
    btn.style.color = active ? '#f43f5e' : '';
  }

  // =========================================================================
  // Type Filter Strip
  // =========================================================================
  function renderTypeStrip() {
    const strip = document.getElementById('typeFilterStrip');
    const allActive = state.type === 'all';
    const allBtn = `
      <button type="button" data-type="all" class="type-filter-btn ${allActive ? 'active' : ''}"
        style="${allActive ? 'background: var(--primary);' : ''}">
        ทั้งหมด
      </button>`;

    const typeBtns = Object.entries(TYPE_INFO).map(([key, info]) => {
      const active = state.type === key;
      return `
        <button type="button" data-type="${key}" class="type-filter-btn ${active ? 'active' : ''}"
          style="${active ? `background:${info.color};` : ''}">
          <span class="type-dot" style="background:${active ? '#ffffff' : info.color};"></span>
          ${info.en} <span style="opacity:0.78">${info.th}</span>
        </button>`;
    }).join('');

    strip.innerHTML = allBtn + typeBtns;
    strip.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        state.type = btn.dataset.type;
        renderTypeStrip();
        applyFilters(true);
      });
    });
  }

  // =========================================================================
  // Filtering, Sorting & Grid Rendering
  // =========================================================================
  function showError(msg) {
    document.getElementById('errorMessage').textContent = msg;
    document.getElementById('errorBanner').classList.remove('hidden');
  }

  function hideError() {
    document.getElementById('errorBanner').classList.add('hidden');
  }

  function renderSkeletons(count = 12) {
    const grid = document.getElementById('pokedexGrid');
    grid.innerHTML = Array.from({ length: count }).map(() => `
      <div class="skeleton-card" aria-hidden="true">
        <div class="sk-block" style="width:48px;height:14px;"></div>
        <div class="sk-block" style="width:96px;height:96px;border-radius:50%;margin:10px auto;"></div>
        <div>
          <div class="sk-block" style="width:70%;height:18px;margin-bottom:8px;"></div>
          <div class="sk-block" style="width:45%;height:14px;"></div>
        </div>
      </div>
    `).join('');
  }

  function createCardHTML(pokemon) {
    const types = pokemon.types.map(t => t.type.name);
    const mainColor = (TYPE_INFO[types[0]] || { color: '#64748b' }).color;
    const isFav = state.favorites.includes(pokemon.id);
    const artUrl = getArtworkUrl(pokemon.id, state.shiny);
    const fallbackUrl = getFallbackSpriteUrl(pokemon.id, state.shiny);
    const bst = getBST(pokemon);

    return `
      <article class="poke-card" data-id="${pokemon.id}" tabindex="0" role="button"
        aria-label="ดูรายละเอียด ${formatName(pokemon.name)}"
        style="background: linear-gradient(155deg, ${mainColor}26 0%, var(--card) 58%);">
        ${pokeballWatermark()}
        <div class="card-top">
          <span class="card-id">${formatId(pokemon.id)}</span>
          <button type="button" class="fav-icon-btn ${isFav ? 'active' : ''}" data-fav="${pokemon.id}"
            title="${isFav ? 'ลบออกจากตัวโปรด' : 'เพิ่มเป็นตัวโปรด'}">
            ${isFav ? '♥' : '♡'}
          </button>
        </div>
        <div class="card-art-wrap">
          <img class="card-artwork" loading="lazy" src="${artUrl}" alt="${formatName(pokemon.name)}"
            onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='${fallbackUrl}';}" />
        </div>
        <div class="card-bottom">
          <h2 class="card-name">${formatName(pokemon.name)}</h2>
          <div class="card-meta">
            <div class="type-row">${types.map(t => renderTypeBadge(t)).join('')}</div>
            <span class="card-bst" title="Base Stat Total">BST ${bst}</span>
          </div>
        </div>
      </article>
    `;
  }

  function bindCardEvents(container) {
    container.querySelectorAll('.poke-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('.fav-icon-btn')) return;
        openDetail(Number(card.dataset.id));
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openDetail(Number(card.dataset.id));
        }
      });
    });

    container.querySelectorAll('.fav-icon-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFav(Number(btn.dataset.fav));
      });
    });
  }

  async function applyFilters(resetPage = true) {
    if (resetPage) state.visibleCount = PAGE_SIZE;
    const myToken = ++renderToken;

    let typeSet = null;
    if (state.type !== 'all') {
      try {
        renderSkeletons(8);
        typeSet = await fetchTypeIds(state.type);
        hideError();
      } catch {
        showError('โหลดรายการธาตุจาก PokéAPI ไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่');
        return;
      }
      if (myToken !== renderToken) return;
    }

    const q = state.search.trim().toLowerCase().replace(/^#/, '');
    let list = state.index.filter(item => {
      if (state.onlyFavs && !state.favorites.includes(item.id)) return false;
      if (typeSet && !typeSet.has(item.id)) return false;
      if (state.gen !== 'all') {
        const [min, max] = GEN_RANGES[state.gen];
        if (item.id < min || item.id > max) return false;
      }
      if (q) {
        const padded = String(item.id).padStart(4, '0');
        const matchId = padded.includes(q) || String(item.id) === q;
        const matchName = item.name.toLowerCase().includes(q) || formatName(item.name).includes(q);
        if (!matchId && !matchName) return false;
      }
      return true;
    });

    switch (state.sort) {
      case 'id-desc': list.sort((a, b) => b.id - a.id); break;
      case 'name-asc': list.sort((a, b) => a.name.localeCompare(b.name)); break;
      case 'name-desc': list.sort((a, b) => b.name.localeCompare(a.name)); break;
      default: list.sort((a, b) => a.id - b.id); break;
    }

    state.filtered = list;

    const hasFilter = Boolean(q) || state.type !== 'all' || state.gen !== 'all' || state.onlyFavs;
    document.getElementById('resetFiltersBtn').classList.toggle('hidden', !hasFilter);

    const grid = document.getElementById('pokedexGrid');
    const empty = document.getElementById('emptyState');
    const loadMoreWrap = document.getElementById('loadMoreWrap');
    const summary = document.getElementById('resultSummary');

    if (list.length === 0) {
      grid.innerHTML = '';
      empty.classList.remove('hidden');
      loadMoreWrap.classList.add('hidden');
      summary.textContent = 'พบ 0 โปเกมอน';
      return;
    }
    empty.classList.add('hidden');

    const slice = list.slice(0, state.visibleCount);
    summary.textContent = `แสดง ${slice.length} จาก ${list.length} โปเกมอน${state.shiny ? ' • โหมดสี Shiny ✨' : ''}`;

    if (resetPage) renderSkeletons(Math.min(12, slice.length));

    try {
      const details = await Promise.all(slice.map(item => fetchPokemon(item.id)));
      if (myToken !== renderToken) return;
      grid.innerHTML = details.map(createCardHTML).join('');
      bindCardEvents(grid);
      hideError();
    } catch {
      if (myToken !== renderToken) return;
      showError('ไม่สามารถดึงข้อมูลรายละเอียดบางรายการจาก PokéAPI ได้');
    }

    const remaining = list.length - slice.length;
    loadMoreWrap.classList.toggle('hidden', remaining <= 0);
    if (remaining > 0) {
      document.getElementById('loadMoreBtn').textContent = `โหลดเพิ่มอีก ${Math.min(PAGE_SIZE, remaining)} ตัว`;
      document.getElementById('loadMoreHint').textContent = `เหลืออีก ${remaining} ตัว`;
    }
  }

  // =========================================================================
  // Detail Modal
  // =========================================================================
  async function openDetail(id) {
    state.selectedId = id;
    const modal = document.getElementById('detailModal');
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    // Immediate header placeholder
    document.getElementById('modalNumber').textContent = formatId(id);
    document.getElementById('modalGen').textContent = getGenLabel(id);
    document.getElementById('modalShinyBadge').classList.toggle('hidden', !state.shiny);
    document.getElementById('modalShinyBtn').classList.toggle('is-active', state.shiny);
    updateModalFavBtn(id);

    const artEl = document.getElementById('modalArtwork');
    artEl.dataset.fb = '';
    artEl.src = getArtworkUrl(id, state.shiny);
    artEl.onerror = () => {
      if (!artEl.dataset.fb) {
        artEl.dataset.fb = '1';
        artEl.src = getFallbackSpriteUrl(id, state.shiny);
      }
    };

    try {
      const pokemon = await fetchPokemon(id);
      if (state.selectedId !== id) return;

      const types = pokemon.types.map(t => t.type.name);
      const mainColor = (TYPE_INFO[types[0]] || { color: '#64748b' }).color;
      document.getElementById('modalHero').style.background =
        `linear-gradient(155deg, ${mainColor}36 0%, var(--card) 75%)`;
      document.getElementById('modalTitle').textContent = formatName(pokemon.name);
      artEl.alt = formatName(pokemon.name);
      document.getElementById('modalTypes').innerHTML = types.map(t => renderTypeBadge(t)).join('');

      // Cry button
      const cryUrl = pokemon.cries && (pokemon.cries.latest || pokemon.cries.legacy);
      const cryBtn = document.getElementById('modalCryBtn');
      cryBtn.disabled = !cryUrl;
      cryBtn.style.opacity = cryUrl ? '1' : '0.4';
      cryBtn.dataset.cry = cryUrl || '';

      // Basic info
      document.getElementById('modalHeight').textContent = `${(pokemon.height / 10).toFixed(1)} m`;
      document.getElementById('modalWeight').textContent = `${(pokemon.weight / 10).toFixed(1)} kg`;
      document.getElementById('modalBaseExp').textContent = pokemon.base_experience ?? '-';
      document.getElementById('modalBST').textContent = getBST(pokemon);

      document.getElementById('modalAbilities').innerHTML = pokemon.abilities.map(a =>
        `<span class="info-chip">${formatName(a.ability.name)}${a.is_hidden ? ' (Hidden)' : ''}</span>`
      ).join('');

      document.getElementById('modalMoves').innerHTML = pokemon.moves.slice(0, 6).map(m =>
        `<span class="info-chip">${formatName(m.move.name)}</span>`
      ).join('');

      // Stats bars + radar
      const statMap = getStatMap(pokemon);
      document.getElementById('statBarsContainer').innerHTML = STAT_META.map(([key, label, col]) => {
        const val = statMap[key] || 0;
        const pct = Math.min(100, Math.round((val / 200) * 100));
        return `
          <div class="stat-row">
            <div class="stat-label-row">
              <span class="stat-name">${label}</span>
              <span class="stat-val">${val}</span>
            </div>
            <div class="stat-track">
              <div class="stat-fill" style="width:${pct}%; background:${col};"></div>
            </div>
          </div>`;
      }).join('') + `
        <div class="stat-total">
          <span class="stat-name">รวมทั้งหมด (BST)</span>
          <span>${getBST(pokemon)}</span>
        </div>`;

      // Matchups
      const mu = computeMatchups(types);
      const weakHtml = [...mu.weak4.map(t => renderTypeBadge(t, '4×')), ...mu.weak2.map(t => renderTypeBadge(t, '2×'))].join('');
      const resistHtml = [...mu.resist2.map(t => renderTypeBadge(t, '0.5×')), ...mu.resist4.map(t => renderTypeBadge(t, '0.25×'))].join('');
      const immuneHtml = mu.immune.map(t => renderTypeBadge(t, '0×')).join('');
      document.getElementById('weaknessList').innerHTML = weakHtml || `<span class="meta-text">ไม่มี</span>`;
      document.getElementById('resistList').innerHTML = resistHtml || `<span class="meta-text">ไม่มี</span>`;
      document.getElementById('immuneList').innerHTML = immuneHtml || `<span class="meta-text">ไม่มี</span>`;

      setDetailTab(state.detailTab);
      drawRadar(pokemon);

      // Load species + evolution chain asynchronously
      document.getElementById('modalGenus').textContent = 'กำลังโหลดคำอธิบาย...';
      document.getElementById('modalDesc').textContent = 'กำลังดึงคำอธิบายจาก PokéAPI...';
      document.getElementById('evolutionContainer').innerHTML = `<span class="meta-text">กำลังโหลดสายวิวัฒนาการ...</span>`;

      const species = await fetchSpecies(id);
      if (state.selectedId !== id) return;

      const enGenus = species.genera.find(g => g.language.name === 'en');
      document.getElementById('modalGenus').textContent = enGenus ? enGenus.genus : '';

      const flavor = species.flavor_text_entries.find(f => f.language.name === 'en');
      document.getElementById('modalDesc').textContent = flavor
        ? flavor.flavor_text.replace(/[\n\f\r]+/g, ' ')
        : 'ไม่มีคำอธิบายในฐานข้อมูล';

      if (species.evolution_chain && species.evolution_chain.url) {
        const evoData = await fetchEvolutionChain(species.evolution_chain.url);
        if (state.selectedId !== id) return;
        renderEvolutionTree(evoData.chain, id);
      } else {
        document.getElementById('evolutionContainer').innerHTML = `<span class="meta-text">ไม่มีข้อมูลวิวัฒนาการ</span>`;
      }
    } catch {
      document.getElementById('modalDesc').textContent = 'ไม่สามารถโหลดข้อมูลเพิ่มเติมจาก PokéAPI ได้ในขณะนี้';
    }
  }

  function formatEvoDetail(details) {
    if (!details || details.length === 0) return '';
    const d = details[0];
    if (d.min_level) return `Lv. ${d.min_level}`;
    if (d.item) return formatName(d.item.name);
    if (d.trigger && d.trigger.name === 'trade') return 'Trade';
    if (d.min_happiness) return 'Friendship';
    if (d.trigger) return formatName(d.trigger.name);
    return '';
  }

  function renderEvoCardHTML(node, currentId) {
    const nid = extractIdFromUrl(node.species.url);
    const active = nid === currentId;
    return `
      <button type="button" class="evo-card ${active ? 'current' : ''}" data-evo="${nid}">
        <img loading="lazy" src="${getArtworkUrl(nid, state.shiny)}" alt="${formatName(node.species.name)}"
          onerror="this.src='${getFallbackSpriteUrl(nid, state.shiny)}'" />
        <span class="evo-id">${formatId(nid)}</span>
        <span class="evo-name">${formatName(node.species.name)}</span>
      </button>`;
  }

  function renderEvolutionTree(root, currentId) {
    const wrap = document.getElementById('evolutionContainer');

    // Check if root branches immediately into 3+ evolutions (e.g., Eevee)
    if (root.evolves_to.length >= 3) {
      wrap.innerHTML = `
        <div style="width:100%;display:flex;flex-direction:column;align-items:center;gap:0.7rem;">
          ${renderEvoCardHTML(root, currentId)}
          <div class="meta-text">↓ วิวัฒนาการได้หลายสาย</div>
          <div class="evo-branch-grid">
            ${root.evolves_to.map(child => renderEvoCardHTML(child, currentId)).join('')}
          </div>
        </div>`;
    } else {
      const stages = [];
      let cur = root;
      while (cur) {
        stages.push(cur);
        cur = cur.evolves_to && cur.evolves_to.length > 0 ? cur.evolves_to[0] : null;
      }

      if (stages.length === 1) {
        wrap.innerHTML = `
          <div style="display:flex;flex-direction:column;align-items:center;gap:0.5rem;">
            ${renderEvoCardHTML(stages[0], currentId)}
            <span class="meta-text">ไม่มีร่างวิวัฒนาการ</span>
          </div>`;
      } else {
        wrap.innerHTML = stages.map((node, i) => {
          const arrow = i > 0
            ? `<div class="evo-arrow"><span>→</span><span>${formatEvoDetail(node.evolution_details)}</span></div>`
            : '';
          return arrow + renderEvoCardHTML(node, currentId);
        }).join('');
      }
    }

    wrap.querySelectorAll('.evo-card').forEach(btn => {
      btn.addEventListener('click', () => openDetail(Number(btn.dataset.evo)));
    });
  }

  function closeDetail() {
    document.getElementById('detailModal').classList.add('hidden');
    document.body.style.overflow = '';
  }

  function setDetailTab(tabName) {
    state.detailTab = tabName;
    document.querySelectorAll('.detail-tab').forEach(btn => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    ['about', 'stats', 'evolution', 'matchups'].forEach(t => {
      document.getElementById(`tab-${t}`).classList.toggle('hidden', t !== tabName);
    });
    if (tabName === 'stats' && state.selectedId && pokemonCache.has(state.selectedId)) {
      drawRadar(pokemonCache.get(state.selectedId));
    }
  }

  function navigateDetail(delta) {
    let pool = state.filtered.length > 0 ? state.filtered : state.index;
    let idx = pool.findIndex(p => p.id === state.selectedId);
    if (idx === -1) {
      pool = state.index;
      idx = pool.findIndex(p => p.id === state.selectedId);
    }
    const nextIdx = (idx + delta + pool.length) % pool.length;
    openDetail(pool[nextIdx].id);
  }

  // Theme-aware Radar Chart
  function drawRadar(pokemon) {
    const canvas = document.getElementById('statRadarCanvas');
    if (!canvas || !pokemon) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const cs = getComputedStyle(document.documentElement);
    const fg = cs.getPropertyValue('--fg').trim() || '#f1f5f9';
    const muted = cs.getPropertyValue('--fg-muted').trim() || '#94a3b8';
    const border = cs.getPropertyValue('--border').trim() || '#334155';
    const mainType = pokemon.types[0].type.name;
    const primary = (TYPE_INFO[mainType] || { color: '#ef4444' }).color;

    const map = getStatMap(pokemon);
    const labels = ['HP', 'ATK', 'DEF', 'SPD', 'SP.D', 'SP.A'];
    const values = [
      map.hp || 0,
      map.attack || 0,
      map.defense || 0,
      map.speed || 0,
      map['special-defense'] || 0,
      map['special-attack'] || 0
    ];

    const cx = w / 2;
    const cy = h / 2 + 2;
    const radius = 82;
    const maxStat = 180;

    // Web rings
    ctx.strokeStyle = border;
    ctx.lineWidth = 1;
    for (let lvl = 0.25; lvl <= 1; lvl += 0.25) {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const ang = -Math.PI / 2 + (i * Math.PI * 2) / 6;
        const x = cx + Math.cos(ang) * radius * lvl;
        const y = cy + Math.sin(ang) * radius * lvl;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    }

    // Axes & Labels
    ctx.font = '600 12px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < 6; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI * 2) / 6;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang) * radius, cy + Math.sin(ang) * radius);
      ctx.strokeStyle = border;
      ctx.stroke();

      ctx.fillStyle = muted;
      ctx.fillText(labels[i], cx + Math.cos(ang) * (radius + 22), cy + Math.sin(ang) * (radius + 18));
    }

    // Filled Polygon
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI * 2) / 6;
      const r = Math.min(1, values[i] / maxStat) * radius;
      const x = cx + Math.cos(ang) * r;
      const y = cy + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = primary + '45';
    ctx.fill();
    ctx.strokeStyle = primary;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Points
    for (let i = 0; i < 6; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI * 2) / 6;
      const r = Math.min(1, values[i] / maxStat) * radius;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = fg;
      ctx.fill();
    }
  }

  // =========================================================================
  // Compare Modal
  // =========================================================================
  function populateCompareSelects() {
    const opts = state.index
      .map(p => `<option value="${p.id}">${formatId(p.id)} ${formatName(p.name)}</option>`)
      .join('');
    const selA = document.getElementById('compareSelectA');
    const selB = document.getElementById('compareSelectB');
    selA.innerHTML = opts;
    selB.innerHTML = opts;
    selA.value = '6';   // Charizard
    selB.value = '9';   // Blastoise
  }

  async function renderComparison() {
    const body = document.getElementById('compareBody');
    const idA = Number(document.getElementById('compareSelectA').value);
    const idB = Number(document.getElementById('compareSelectB').value);
    if (!idA || !idB) return;

    body.innerHTML = `<p class="meta-text" style="text-align:center;padding:1.5rem 0;">กำลังโหลดข้อมูลเปรียบเทียบ...</p>`;
    try {
      const [a, b] = await Promise.all([fetchPokemon(idA), fetchPokemon(idB)]);
      const mapA = getStatMap(a);
      const mapB = getStatMap(b);
      const colA = (TYPE_INFO[a.types[0].type.name] || { color: '#ef4444' }).color;
      const colB = (TYPE_INFO[b.types[0].type.name] || { color: '#3b82f6' }).color;
      const bstA = getBST(a);
      const bstB = getBST(b);

      body.innerHTML = `
        <div class="compare-heads">
          <div class="compare-head-card">
            <img src="${getArtworkUrl(a.id, state.shiny)}" alt="${formatName(a.name)}" />
            <h3>${formatName(a.name)}</h3>
            <div class="type-row" style="justify-content:center;">${a.types.map(t => renderTypeBadge(t.type.name)).join('')}</div>
          </div>
          <div class="compare-head-card">
            <img src="${getArtworkUrl(b.id, state.shiny)}" alt="${formatName(b.name)}" />
            <h3>${formatName(b.name)}</h3>
            <div class="type-row" style="justify-content:center;">${b.types.map(t => renderTypeBadge(t.type.name)).join('')}</div>
          </div>
        </div>
        ${STAT_META.map(([key, label]) => {
          const va = mapA[key] || 0;
          const vb = mapB[key] || 0;
          const pa = Math.min(100, Math.round((va / 200) * 100));
          const pb = Math.min(100, Math.round((vb / 200) * 100));
          return `
            <div class="compare-row">
              <div class="compare-side left">
                <span class="compare-val ${va > vb ? 'win' : 'lose'}">${va}</span>
                <div class="compare-bar-track"><div class="compare-bar-fill" style="width:${pa}%;background:${colA};"></div></div>
              </div>
              <span class="compare-stat-name">${label}</span>
              <div class="compare-side">
                <div class="compare-bar-track"><div class="compare-bar-fill" style="width:${pb}%;background:${colB};"></div></div>
                <span class="compare-val ${vb > va ? 'win' : 'lose'}">${vb}</span>
              </div>
            </div>`;
        }).join('')}
        <div class="compare-total">
          <span class="${bstA >= bstB ? 'win' : ''}">BST ${bstA}${bstA > bstB ? ' 🏆' : ''}</span>
          <span class="meta-text">พลังรวม</span>
          <span class="${bstB >= bstA ? 'win' : ''}">${bstB > bstA ? '🏆 ' : ''}BST ${bstB}</span>
        </div>`;
    } catch {
      body.innerHTML = `<p class="meta-text" style="text-align:center;">ไม่สามารถโหลดข้อมูลเปรียบเทียบได้</p>`;
    }
  }

  function closeCompare() {
    document.getElementById('compareModal').classList.add('hidden');
    document.body.style.overflow = '';
  }

  // =========================================================================
  // Global Toggles & Events
  // =========================================================================
  function toggleShiny() {
    state.shiny = !state.shiny;
    const btn = document.getElementById('shinyToggleBtn');
    btn.classList.toggle('is-active', state.shiny);
    btn.setAttribute('aria-pressed', String(state.shiny));
    applyFilters(false);
    if (state.selectedId && !document.getElementById('detailModal').classList.contains('hidden')) {
      openDetail(state.selectedId);
    }
    if (!document.getElementById('compareModal').classList.contains('hidden')) {
      renderComparison();
    }
  }

  function resetFilters() {
    state.search = '';
    state.type = 'all';
    state.gen = 'all';
    state.onlyFavs = false;
    document.getElementById('searchInput').value = '';
    document.getElementById('genSelect').value = 'all';
    const favBtn = document.getElementById('favFilterBtn');
    favBtn.classList.remove('is-active');
    favBtn.setAttribute('aria-pressed', 'false');
    document.getElementById('favFilterIcon').textContent = '♡';
    document.getElementById('favFilterIcon').style.color = '';
    renderTypeStrip();
    applyFilters(true);
  }

  function debounce(fn, delay = 220) {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), delay);
    };
  }

  function bindEvents() {
    document.getElementById('searchInput').addEventListener('input', debounce(e => {
      state.search = e.target.value;
      applyFilters(true);
    }, 200));

    document.getElementById('genSelect').addEventListener('change', e => {
      state.gen = e.target.value;
      applyFilters(true);
    });

    document.getElementById('sortSelect').addEventListener('change', e => {
      state.sort = e.target.value;
      applyFilters(true);
    });

    document.getElementById('favFilterBtn').addEventListener('click', () => {
      state.onlyFavs = !state.onlyFavs;
      const btn = document.getElementById('favFilterBtn');
      const icon = document.getElementById('favFilterIcon');
      btn.classList.toggle('is-active', state.onlyFavs);
      btn.setAttribute('aria-pressed', String(state.onlyFavs));
      icon.textContent = state.onlyFavs ? '♥' : '♡';
      icon.style.color = state.onlyFavs ? '#f43f5e' : '';
      applyFilters(true);
    });

    document.getElementById('shinyToggleBtn').addEventListener('click', toggleShiny);
    document.getElementById('modalShinyBtn').addEventListener('click', toggleShiny);

    document.getElementById('themeToggleBtn').addEventListener('click', () => {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    });

    document.getElementById('randomBtn').addEventListener('click', () => {
      if (state.index.length === 0) return;
      const pick = state.index[Math.floor(Math.random() * state.index.length)];
      openDetail(pick.id);
    });

    document.getElementById('loadMoreBtn').addEventListener('click', () => {
      state.visibleCount += PAGE_SIZE;
      applyFilters(false);
    });

    document.getElementById('resetFiltersBtn').addEventListener('click', resetFilters);
    document.getElementById('emptyResetBtn').addEventListener('click', resetFilters);
    document.getElementById('retryBtn').addEventListener('click', init);

    // Detail modal
    document.getElementById('modalCloseBtn').addEventListener('click', closeDetail);
    document.getElementById('detailModal').addEventListener('click', e => {
      if (e.target.id === 'detailModal') closeDetail();
    });
    document.getElementById('modalFavBtn').addEventListener('click', () => {
      if (state.selectedId) toggleFav(state.selectedId);
    });
    document.getElementById('modalCryBtn').addEventListener('click', e => {
      const url = e.currentTarget.dataset.cry;
      if (url) {
        const audio = new Audio(url);
        audio.volume = 0.5;
        audio.play().catch(() => {});
      }
    });
    document.getElementById('prevPokeBtn').addEventListener('click', () => navigateDetail(-1));
    document.getElementById('nextPokeBtn').addEventListener('click', () => navigateDetail(1));
    document.querySelectorAll('.detail-tab').forEach(btn => {
      btn.addEventListener('click', () => setDetailTab(btn.dataset.tab));
    });

    // Compare modal
    document.getElementById('compareOpenBtn').addEventListener('click', () => {
      document.getElementById('compareModal').classList.remove('hidden');
      document.body.style.overflow = 'hidden';
      renderComparison();
    });
    document.getElementById('compareCloseBtn').addEventListener('click', closeCompare);
    document.getElementById('compareModal').addEventListener('click', e => {
      if (e.target.id === 'compareModal') closeCompare();
    });
    document.getElementById('compareSelectA').addEventListener('change', renderComparison);
    document.getElementById('compareSelectB').addEventListener('change', renderComparison);

    // Keyboard shortcuts
    document.addEventListener('keydown', e => {
      const detailOpen = !document.getElementById('detailModal').classList.contains('hidden');
      const compareOpen = !document.getElementById('compareModal').classList.contains('hidden');
      if (e.key === 'Escape') {
        if (detailOpen) closeDetail();
        if (compareOpen) closeCompare();
      } else if (detailOpen && e.key === 'ArrowLeft') {
        navigateDetail(-1);
      } else if (detailOpen && e.key === 'ArrowRight') {
        navigateDetail(1);
      }
    });
  }

  async function init() {
    applyTheme(state.theme);
    updateFavBadge();
    renderTypeStrip();
    renderSkeletons(12);
    hideError();

    try {
      await loadPokemonIndex();
      document.getElementById('statusSubtitle').textContent = `PokéAPI Live • ${state.index.length} โปเกมอน (Gen 1–9)`;
      populateCompareSelects();
      await applyFilters(true);
    } catch {
      document.getElementById('statusSubtitle').textContent = 'เชื่อมต่อ PokéAPI ไม่สำเร็จ';
      document.getElementById('pokedexGrid').innerHTML = '';
      showError('ไม่สามารถเชื่อมต่อกับ PokéAPI ได้ กรุณาตรวจสอบอินเทอร์เน็ตแล้วกด "ลองใหม่"');
    }
  }

  bindEvents();
  init();
})();
