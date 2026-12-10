// app.js - Logika interaksi, navigasi, filter, kuis AI, modal, dan bookmark

// State Management
const appState = {
  currentPage: 'home',
  activeIngredientId: 'ceramide',
  creatorCategory: 'all',
  productCategory: 'all',
  productConcern: 'all',
  productSearchQuery: '',
  quizStep: 0,
  quizAnswers: {},
  savedProductIds: JSON.parse(localStorage.getItem('beautyguide_saved_products') || '[]'),
  activeVideo: null,
  activeProductModal: null
};

const FALLBACK_IMAGE = 'assets/images/[LOGO].jpeg';

// Initialization
document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  renderDashboardEdu();
  renderCreatorVideos();
  renderProductCatalog();
  renderIngredientDetail(appState.activeIngredientId);
  initQuiz();
  updateBookmarkCount();
  setupGlobalSearch();

  // Handle URL hash on load
  const hash = window.location.hash.replace('#', '');
  if (['home', 'catalog', 'creator', 'quiz'].includes(hash)) {
    navigateTo(hash, false);
  } else {
    navigateTo('home', false);
  }
});

// ==========================================
// 1. NAVIGATION & ROUTING
// ==========================================
function initNavigation() {
  const navLinks = document.querySelectorAll('[data-nav]');
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetPage = link.getAttribute('data-nav');
      navigateTo(targetPage);
    });
  });

  // Mobile menu toggle
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileNavMenu = document.getElementById('mobileNavMenu');
  if (mobileMenuBtn && mobileNavMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      mobileNavMenu.classList.toggle('hidden');
    });
  }

  // Window hash change listener
  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace('#', '');
    if (['home', 'catalog', 'creator', 'quiz'].includes(hash)) {
      navigateTo(hash, false);
    }
  });
}

function navigateTo(pageId, updateHash = true) {
  appState.currentPage = pageId;

  if (updateHash) {
    window.location.hash = pageId;
  }

  // Hide all pages, show target
  const pages = document.querySelectorAll('.page-view');
  pages.forEach(p => p.classList.add('hidden'));

  const targetEl = document.getElementById(`page-${pageId}`);
  if (targetEl) {
    targetEl.classList.remove('hidden');
    targetEl.classList.add('animate-fade-in');
  }

  // Update navigation tab active classes (only .nav-tab links, never logo)
  document.querySelectorAll('.nav-tab[data-nav]').forEach(link => {
    if (link.getAttribute('data-nav') === pageId) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // Close mobile nav menu if open
  const mobileNavMenu = document.getElementById('mobileNavMenu');
  if (mobileNavMenu) mobileNavMenu.classList.add('hidden');

  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ==========================================
// 2. DASHBOARD / HOME EDUCATION SECTIONS
// ==========================================
function renderDashboardEdu() {
  // 1. Render Ingredient tabs in Home Edu-Pedia
  const tabLabels = {
    'ceramide': 'Ceramide NP / AP',
    'niacinamide': 'Niacinamide (B3)',
    'hyaluronic-acid': 'Hyaluronic Acid',
    'retinol': 'Retinol / Retinoid',
    'salicylic-acid': 'Salicylic Acid',
    'centella': 'Centella Asiatica'
  };
  const ingredientTabsContainer = document.getElementById('ingredientTabsContainer');
  if (ingredientTabsContainer) {
    ingredientTabsContainer.innerHTML = SKINCARE_DATA.ingredients.map(ing => `
      <button
        onclick="selectIngredient('${ing.id}')"
        class="ingredient-tab px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap cursor-pointer ${appState.activeIngredientId === ing.id ? 'pill-terracotta-active' : 'pill-terracotta'}"
        data-ing-id="${ing.id}"
      >
        ${tabLabels[ing.id] || ing.name}
      </button>
    `).join('');
  }

  // 2. Render Featured Creators Preview on Home
  const homeFeaturedCreators = document.getElementById('homeFeaturedCreators');
  if (homeFeaturedCreators) {
    const featuredVideos = SKINCARE_DATA.videos.slice(0, 3);
    homeFeaturedCreators.innerHTML = featuredVideos.map(video => renderVideoCardHTML(video)).join('');
  }

  // 3. Render Featured Products Preview on Home (3-column matching PDF)
  const homeFeaturedProducts = document.getElementById('homeFeaturedProducts');
  if (homeFeaturedProducts) {
    const featuredProducts = SKINCARE_DATA.products.slice(0, 3);
    homeFeaturedProducts.innerHTML = featuredProducts.map(p => renderProductCardHTML(p)).join('');
  }
}

function selectIngredient(ingId) {
  appState.activeIngredientId = ingId;
  renderIngredientDetail(ingId);

  // Update tabs
  document.querySelectorAll('.ingredient-tab').forEach(btn => {
    if (btn.getAttribute('data-ing-id') === ingId) {
      btn.className = 'ingredient-tab px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap cursor-pointer pill-terracotta-active';
    } else {
      btn.className = 'ingredient-tab px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap cursor-pointer pill-terracotta';
    }
  });
}

function renderIngredientDetail(ingId) {
  const ing = SKINCARE_DATA.ingredients.find(i => i.id === ingId) || SKINCARE_DATA.ingredients[0];
  const container = document.getElementById('ingredientDetailBox');
  if (!container) return;

  container.innerHTML = `
    <div class="animate-fade-in">
      <div class="mb-5">
        <div class="inline-flex items-center gap-1.5 text-xs font-serif italic text-[#7A3E36] mb-1">
          <span>✨</span>
          <span>${ing.tag}</span>
        </div>
        <h3 class="font-serif text-2xl sm:text-3xl font-bold text-[#7A3E36] mb-1.5">${ing.name}</h3>
        <p class="text-[#4A2E29] leading-relaxed text-xs sm:text-sm max-w-3xl">${ing.desc}</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
        <!-- Waktu Pemakaian -->
        <div class="p-4 sm:p-5 bg-[#FAF7F3] rounded-2xl border border-[#DFCFC5] shadow-2xs">
          <div class="flex items-center gap-2 font-bold text-[#4A2E29] mb-1.5">
            <span class="w-5 h-5 rounded-full bg-[#4A2E29] text-white text-[10px] flex items-center justify-center shrink-0">⏱</span>
            <span>Waktu Pemakaian</span>
          </div>
          <p class="text-[#5E453F] text-xs sm:text-sm">${ing.time}</p>
        </div>

        <!-- Paling Cocok Untuk -->
        <div class="p-4 sm:p-5 bg-[#FAF7F3] rounded-2xl border border-[#DFCFC5] shadow-2xs">
          <div class="flex items-center gap-2 font-bold text-[#4A2E29] mb-1.5">
            <span class="w-5 h-5 rounded-full bg-[#4A2E29] text-white text-[10px] flex items-center justify-center shrink-0">✓</span>
            <span>Paling Cocok Untuk</span>
          </div>
          <p class="text-[#5E453F] text-xs sm:text-sm">${ing.bestFor}</p>
        </div>

        <!-- Kombinasi Sinergis -->
        <div class="p-4 sm:p-5 bg-[#FAF7F3] rounded-2xl border border-[#DFCFC5] shadow-2xs">
          <div class="flex items-center gap-2 font-bold text-[#4A2E29] mb-2.5">
            <span class="w-3.5 h-3.5 rounded-full bg-[#8CC63F] shrink-0"></span>
            <span>Kombinasi Sinergis (Cocok Dipadukan) :</span>
          </div>
          <div class="flex flex-wrap gap-2">
            ${ing.pairsWell.map(pair => `
              <span class="px-3 py-1 bg-white border border-[#DED0C6] rounded-full text-[11px] font-medium text-[#4A2E29] shadow-2xs">
                ${pair}
              </span>
            `).join('')}
          </div>
        </div>

        <!-- Perhatian dan Pantangan -->
        <div class="p-4 sm:p-5 bg-[#FAF7F3] rounded-2xl border border-[#DFCFC5] shadow-2xs">
          <div class="flex items-center gap-2 font-bold text-[#4A2E29] mb-2.5">
            <span class="w-3.5 h-3.5 rounded-full bg-[#C82829] shrink-0"></span>
            <span>Perhatian dan Pantangan :</span>
          </div>
          <div class="inline-block px-3.5 py-1.5 bg-white border border-[#DED0C6] rounded-2xl text-[11px] font-medium text-[#4A2E29] leading-relaxed shadow-2xs">
            ${ing.avoidWith}
          </div>
        </div>
      </div>
    </div>
  `;
}

// Routine Explorer AM vs PM
function switchRoutineTab(type) {
  const amBtn = document.getElementById('routineTabAM');
  const pmBtn = document.getElementById('routineTabPM');
  const amContent = document.getElementById('routineContentAM');
  const pmContent = document.getElementById('routineContentPM');

  if (type === 'am') {
    amBtn.className = 'px-5 py-2 rounded-full text-xs font-semibold bg-[#D6BA6E] text-white shadow-xs transition-all inline-flex items-center gap-1.5';
    pmBtn.className = 'px-5 py-2 rounded-full text-xs font-semibold text-white/90 hover:text-white transition-all inline-flex items-center gap-1.5';

    amContent.classList.remove('hidden');
    pmContent.classList.add('hidden');
  } else {
    pmBtn.className = 'px-5 py-2 rounded-full text-xs font-semibold bg-[#5C3A31] text-white shadow-xs transition-all inline-flex items-center gap-1.5';
    amBtn.className = 'px-5 py-2 rounded-full text-xs font-semibold text-white/90 hover:text-white transition-all inline-flex items-center gap-1.5';

    pmContent.classList.remove('hidden');
    amContent.classList.add('hidden');
  }
}

// ==========================================
// 3. CREATOR SECTION & VIDEO MODAL
// ==========================================
function renderCreatorVideos() {
  const container = document.getElementById('creatorVideosGrid');
  if (!container) return;

  let videos = SKINCARE_DATA.videos;
  if (appState.creatorCategory !== 'all') {
    if (appState.creatorCategory === 'Skin Barrier') {
      videos = videos.filter(v => ['Skin Barrier', 'Rutinitas Pagi', 'Pemula (Basic 101)'].includes(v.category));
    } else {
      videos = videos.filter(v => v.category === appState.creatorCategory);
    }
  }

  if (videos.length === 0) {
    container.innerHTML = `
      <div class="col-span-full py-16 text-center text-[#786059]">
        <p class="text-lg">Belum ada video untuk kategori ini.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = videos.map(video => renderVideoCardHTML(video)).join('');
}

function filterCreatorCategory(category, buttonEl) {
  appState.creatorCategory = category;

  // Update button active state
  document.querySelectorAll('.creator-filter-btn').forEach(btn => {
    btn.classList.remove('pill-terracotta-active');
    btn.classList.add('pill-terracotta');
  });

  if (buttonEl) {
    buttonEl.classList.remove('pill-terracotta');
    buttonEl.classList.add('pill-terracotta-active');
  }

  renderCreatorVideos();
}

function renderVideoCardHTML(video) {
  return `
    <div class="bg-white rounded-[24px] overflow-hidden border border-[#E5D7CE]/80 shadow-md card-hover flex flex-col group cursor-pointer" onclick="openVideoModal('${video.id}')">
      <!-- Thumbnail with Overlay -->
      <div class="relative aspect-video w-full overflow-hidden bg-[#4A2E29]">
        <img
          src="${video.thumbnail}"
          alt="${video.title}"
          class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-95 group-hover:opacity-100"
          onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg'"
        />
        <!-- Hover Gradient & YouTube Play Button -->
        <div class="absolute inset-0 bg-[#2C1A17]/20 group-hover:bg-[#2C1A17]/40 transition-colors flex items-center justify-center">
          <div class="w-12 h-12 rounded-full bg-red-600/95 text-white flex items-center justify-center shadow-xl group-hover:scale-110 group-hover:bg-red-500 transition-all duration-300">
            <svg class="w-5 h-5 ml-0.5 fill-current" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z"/>
            </svg>
          </div>
        </div>

        <!-- YouTube Duration Badge -->
        <span class="absolute bottom-3 right-3 bg-[#4A2E29]/85 backdrop-blur-xs text-white text-[11px] px-2.5 py-0.5 rounded-full font-medium flex items-center gap-1.5 shadow-sm">
          <svg class="w-3.5 h-3.5 text-red-400 fill-current shrink-0" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
          ${video.duration}
        </span>

        <!-- Category Badge -->
        <span class="absolute top-3 left-3 badge-pill bg-white/95 text-[#7A3E36] border-none shadow-xs font-semibold text-[11px]">
          ${video.badge}
        </span>
      </div>

      <!-- Video Content Details -->
      <div class="p-5 flex-1 flex flex-col justify-between bg-white">
        <div>
          <div class="flex items-center justify-between text-xs text-[#786059] mb-2">
            <span class="font-semibold text-[#885447]">${video.category}</span>
            <span>${video.views}</span>
          </div>
          <h4 class="font-serif text-base sm:text-lg font-bold text-[#4A2E29] line-clamp-2 mb-2 leading-snug group-hover:text-[#7A3E36] transition-colors">
            ${video.title}
          </h4>
          <p class="text-xs text-[#6E534C] line-clamp-2 mb-3 leading-relaxed">
            ${video.summary}
          </p>

          <!-- Direct YouTube Link Button -->
          <div class="mb-3">
            <a
              href="${video.youtubeUrl}"
              target="_blank"
              rel="noopener noreferrer"
              onclick="event.stopPropagation()"
              class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#7A3E36] hover:text-white bg-[#FAF2EE] hover:bg-[#7A3E36] px-3 py-1 rounded-full transition-all duration-200 border border-[#E5D7CE]"
              title="Buka langsung link YouTube di tab baru"
            >
              <svg class="w-3.5 h-3.5 fill-current shrink-0" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
              <span>Tonton di YouTube</span>
              <span class="text-xs">↗</span>
            </a>
          </div>
        </div>

        <!-- Creator Profile & Play Indicator -->
        <div class="pt-3 border-t border-[#EFE5DC] flex items-center justify-between">
          <div class="flex items-center gap-2.5 overflow-hidden">
            <img
              src="${video.creatorAvatar}"
              alt="${video.creator}"
              class="w-8 h-8 rounded-full object-cover border border-[#E5D7CE]"
            />
            <div class="overflow-hidden">
              <p class="text-xs font-semibold text-[#4A2E29] truncate">${video.creator}</p>
              <p class="text-[11px] text-[#786059] truncate">${video.creatorRole}</p>
            </div>
          </div>
          <span class="shrink-0 text-xs font-semibold text-[#7A3E36] group-hover:text-[#4A2E29] flex items-center gap-1 transition-colors">
            Putar
            <span class="text-[11px]">▶</span>
          </span>
        </div>
      </div>
    </div>
  `;
}

function openVideoModal(videoId) {
  const video = SKINCARE_DATA.videos.find(v => v.id === videoId);
  if (!video) return;

  appState.activeVideo = video;
  const modal = document.getElementById('videoModal');
  const container = document.getElementById('videoModalContent');

  const isFileProtocol = window.location.protocol === 'file:';

  // Video player stage HTML
  let playerStageHtml = '';
  if (isFileProtocol) {
    playerStageHtml = `
      <div id="videoPlayerStage" class="relative aspect-video w-full bg-stone-950 rounded-t-2xl overflow-hidden flex flex-col justify-between group">
        <img
          src="${video.thumbnail}"
          alt="${escapeHtml(video.title)}"
          class="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:scale-105 transition-transform duration-700"
          onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg'"
        />

        <!-- Top bar overlay -->
        <div class="relative z-10 p-4 flex items-center justify-between text-white bg-gradient-to-b from-stone-950/80 to-transparent">
          <span class="badge-pill bg-white/20 text-white border-none backdrop-blur-xs text-[11px]">${video.category}</span>
          <button onclick="closeVideoModal()" class="w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/80 transition-colors" title="Tutup">
            ✕
          </button>
        </div>

        <!-- Center Action -->
        <div class="relative z-10 text-center text-white px-4 pb-8">
          <a
            href="${video.youtubeUrl}"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex flex-col items-center group/play cursor-pointer"
          >
            <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-red-600 text-white flex items-center justify-center shadow-2xl mb-3 group-hover/play:scale-110 group-hover/play:bg-red-500 transition-all duration-300">
              <svg class="w-8 h-8 sm:w-9 sm:h-9 ml-1 fill-current" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            </div>
            <span class="px-5 py-2.5 rounded-full bg-[#4A2E29]/90 text-white text-xs sm:text-sm font-semibold hover:bg-[#7A3E36] transition-colors inline-flex items-center gap-2 border border-white/20 shadow-lg">
              <svg class="w-4 h-4 fill-red-500" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
              Putar Video di YouTube ↗
            </span>
          </a>
        </div>

      </div>
    `;
  } else {
    playerStageHtml = `
      <div id="videoPlayerStage" class="relative aspect-video w-full bg-black rounded-t-2xl overflow-hidden shadow-2xl">
        <iframe
          src="https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0&modestbranding=1"
          title="${escapeHtml(video.title)}"
          class="w-full h-full border-0"
          referrerpolicy="strict-origin-when-cross-origin"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowfullscreen>
        </iframe>
      </div>
    `;
  }

  container.innerHTML = `
    <!-- Video Player Stage -->
    ${playerStageHtml}

    <!-- Video Notes & Summary -->
    <div class="p-6 bg-white rounded-b-2xl max-h-[55vh] overflow-y-auto">
      <!-- Top Bar: Creator Info & External YouTube Action -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EFE5DC] mb-4">
        <div class="flex items-center gap-3">
          <img src="${video.creatorAvatar}" alt="${video.creator}" class="w-11 h-11 rounded-full object-cover border border-[#E5D7CE]" />
          <div>
            <h3 class="font-semibold text-[#4A2E29] text-sm sm:text-base">${video.creator}</h3>
            <p class="text-xs text-[#786059]">${video.creatorRole} · ${video.views}</p>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <a
            href="${video.youtubeUrl}"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors shadow-xs"
          >
            <svg class="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
            Buka di YouTube ↗
          </a>
          <button onclick="closeVideoModal()" class="w-9 h-9 rounded-full bg-[#FAF7F3] text-[#7A3E36] hover:bg-[#E6D7CD] flex items-center justify-center transition-colors text-sm font-bold" title="Tutup">
            ✕
          </button>
        </div>
      </div>

      <!-- Video Title & Category -->
      <div class="mb-3">
        <div class="flex items-center gap-2 flex-wrap mb-2">
          <span class="inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#FAF2EE] text-[#7A3E36] border border-[#E5D7CE]">
            ${video.category}
          </span>
          <span class="inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#FAF7F3] text-[#5E453F]">
            ${video.badge}
          </span>
          <span class="text-xs text-[#786059] font-mono">${video.duration}</span>
        </div>
        <h2 class="font-serif text-xl sm:text-2xl font-bold text-[#4A2E29] leading-snug">${video.title}</h2>
      </div>

      <!-- YouTube URL Quick Info & Copy -->
      <div class="p-3 mb-4 rounded-xl bg-[#FAF7F3] border border-[#E5D7CE] flex items-center justify-between text-xs text-[#5E453F] gap-2">
        <div class="flex items-center gap-2 overflow-hidden truncate">
          <span class="font-semibold text-[#4A2E29] shrink-0">Link Video:</span>
          <a href="${video.youtubeUrl}" target="_blank" rel="noopener noreferrer" class="text-[#7A3E36] hover:underline truncate">${video.youtubeUrl}</a>
        </div>
        <button onclick="copyToClipboard('${video.youtubeUrl}')" class="shrink-0 px-3 py-1 text-[11px] font-medium rounded-full bg-white border border-[#E5D7CE] hover:bg-[#E6D7CD] text-[#4A2E29] transition-colors shadow-2xs">
          Salin Link
        </button>
      </div>

      <p class="text-sm text-[#5E453F] leading-relaxed mb-5 bg-[#FAF7F3] p-4 rounded-xl border border-[#E5D7CE]">
        ${video.summary}
      </p>

      <h4 class="font-semibold text-[#4A2E29] text-sm mb-3 flex items-center gap-2">
        <span class="text-emerald-600 font-bold">✓</span> Rangkuman Poin Kunci (Key Takeaways):
      </h4>
      <ul class="space-y-2 mb-6">
        ${video.takeaways.map(t => `
          <li class="flex items-start gap-2.5 text-xs sm:text-sm text-[#4A2E29] bg-[#FAF7F3] p-2.5 rounded-lg border border-[#E5D7CE]">
            <span class="w-1.5 h-1.5 rounded-full bg-[#7A3E36] mt-2 shrink-0"></span>
            <span>${t}</span>
          </li>
        `).join('')}
      </ul>

      <div class="flex flex-wrap gap-3 pt-3 border-t border-[#EFE5DC] justify-end">
        <button onclick="closeVideoModal()" class="px-5 py-2.5 rounded-full text-xs font-semibold bg-[#EFE5DC] text-[#4A2E29] hover:bg-[#E6D7CD] transition-colors">
          Tutup Pemutar
        </button>
        <button onclick="closeVideoModal(); navigateTo('catalog');" class="px-5 py-2.5 rounded-full text-xs font-semibold bg-[#7A3E36] text-white hover:bg-[#5E2E28] transition-colors">
          Eksplor Produk Terkait di Katalog →
        </button>
      </div>
    </div>
  `;

  modal.classList.remove('hidden');
}

function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => {
      showToast('Link YouTube berhasil disalin ke clipboard!', 'success');
    }).catch(() => {
      fallbackCopy(text);
    });
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  const textArea = document.createElement('textarea');
  textArea.value = text;
  textArea.style.position = 'fixed';
  textArea.style.left = '-999999px';
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();
  try {
    document.execCommand('copy');
    showToast('Link YouTube berhasil disalin ke clipboard!', 'success');
  } catch (err) {
    showToast('Silakan salin manual: ' + text, 'info');
  }
  document.body.removeChild(textArea);
}

function closeVideoModal() {
  const modal = document.getElementById('videoModal');
  if (modal) modal.classList.add('hidden');
  const container = document.getElementById('videoModalContent');
  if (container) container.innerHTML = '';
  appState.activeVideo = null;
}

function loadYouTubeIframe(youtubeId, title) {
  const stage = document.getElementById('videoPlayerStage');
  if (!stage) return;
  stage.innerHTML = `
    <iframe
      src="https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1"
      title="${title}"
      class="w-full h-full border-0"
      referrerpolicy="strict-origin-when-cross-origin"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowfullscreen>
    </iframe>
  `;
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ==========================================
// 4. PRODUCT CATALOG & DETAIL MODAL
// ==========================================
function matchesConcernFilter(product, concern) {
  if (concern === 'all') return true;
  const hay = [...product.concerns, ...product.skinTypes].join(' ').toLowerCase();
  const c = concern.toLowerCase();
  if (c === 'kulit kering') return hay.includes('kering') || hay.includes('dehidrasi');
  if (c === 'kusam') return hay.includes('kusam');
  if (c === 'bekas jerawat') return hay.includes('bekas jerawat');
  if (c === 'jerawat & minyak') return hay.includes('jerawat') || hay.includes('minyak');
  if (c === 'kulit sensitif') return hay.includes('sensitif');
  return hay.includes(c);
}

function renderProductCatalog() {
  const container = document.getElementById('productsCatalogGrid');
  if (!container) return;

  let products = SKINCARE_DATA.products;

  // Filter Category
  if (appState.productCategory !== 'all') {
    products = products.filter(p => p.category.toLowerCase() === appState.productCategory.toLowerCase());
  }

  // Filter Concern
  if (appState.productConcern !== 'all') {
    products = products.filter(p => matchesConcernFilter(p, appState.productConcern));
  }

  // Filter Search
  if (appState.productSearchQuery.trim() !== '') {
    const q = appState.productSearchQuery.toLowerCase();
    products = products.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.keyIngredients.some(i => i.toLowerCase().includes(q))
    );
  }

  // Count indicator
  const countIndicator = document.getElementById('catalogProductsCount');
  if (countIndicator) {
    countIndicator.textContent = `Menampilkan ${products.length} formula produk edukatif`;
  }

  if (products.length === 0) {
    container.innerHTML = `
      <div class="col-span-full py-16 text-center text-[#786059] bg-white rounded-[24px] border border-[#E5D7CE]">
        <p class="text-base font-semibold text-[#4A2E29] mb-1">Tidak ditemukan produk yang cocok</p>
        <p class="text-xs text-[#786059] mb-4">Coba ubah kata kunci pencarian atau reset filter kategori.</p>
        <button onclick="resetProductFilters()" class="px-5 py-2 bg-[#7A3E36] text-white rounded-full text-xs font-semibold hover:bg-[#5E2E28] transition-colors">
          Reset Filter
        </button>
      </div>
    `;
    return;
  }

  container.innerHTML = products.map(p => renderProductCardHTML(p)).join('');
}

function renderProductCardHTML(p) {
  const isSaved = appState.savedProductIds.includes(p.id);

  return `
    <div class="bg-white rounded-[24px] overflow-hidden border border-[#E5D7CE]/80 shadow-md card-hover flex flex-col justify-between group">
      <div>
        <!-- Image & Badges -->
        <div class="relative aspect-[4/3] w-full bg-[#FAF7F3] overflow-hidden">
          <img
            src="${p.image}"
            alt="${p.name}"
            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}'"
          />
          <span class="absolute top-3 left-3 badge-pill bg-white/95 text-[#7A3E36] font-semibold shadow-xs">
            ${p.category}
          </span>
          <button
            onclick="toggleBookmarkProduct('${p.id}', event)"
            title="Simpan Formula Ini"
            class="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 backdrop-blur-xs flex items-center justify-center shadow-xs transition-colors hover:bg-white text-[#7A3E36]"
          >
            <span class="${isSaved ? 'text-rose-500' : 'text-[#885447]'} text-base leading-none">
              ${isSaved ? '♥' : '♡'}
            </span>
          </button>
        </div>

        <!-- Info Body -->
        <div class="p-5">
          <div class="flex items-center justify-between text-xs mb-1">
            <span class="uppercase tracking-wider font-bold text-[#9B8279]">${p.brand}</span>
          </div>

          <h3 class="font-serif text-lg font-bold text-[#4A2E29] mb-2 leading-snug group-hover:text-[#7A3E36] transition-colors">
            ${p.name}
          </h3>

          <p class="text-xs text-[#6E534C] line-clamp-2 leading-relaxed mb-4">
            ${p.shortDesc}
          </p>

          <!-- Active Ingredients Pills -->
          <div class="flex flex-wrap gap-1.5 mb-2">
            ${p.keyIngredients.slice(0, 3).map(ing => `
              <span class="text-[11px] px-2.5 py-0.5 bg-[#FAF2EE] text-[#7A3E36] rounded-full font-medium border border-[#E5D7CE]/70">
                ${ing}
              </span>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- Footer Action -->
      <div class="px-5 pb-5 pt-3 border-t border-[#EFE5DC] flex items-center justify-between gap-2">
        <div>
          <span class="block text-[10px] text-[#9B8279] uppercase tracking-wider font-semibold">Estimasi Harga</span>
          <span class="font-bold text-xs sm:text-sm text-[#4A2E29]">${p.priceEst}</span>
        </div>
        <button
          onclick="openProductModal('${p.id}')"
          class="px-4 py-2 rounded-full text-xs font-semibold bg-[#FAF2EE] text-[#7A3E36] hover:bg-[#7A3E36] hover:text-white transition-colors"
        >
          Detail Formula →
        </button>
      </div>
    </div>
  `;
}

function filterProductCategory(category, buttonEl) {
  appState.productCategory = category;

  document.querySelectorAll('.prod-cat-btn').forEach(btn => {
    btn.classList.remove('bg-[#7A3E36]', 'text-white', 'shadow-2xs');
    btn.classList.add('bg-[#FAF7F3]', 'text-[#7A3E36]', 'hover:bg-white');
  });

  if (buttonEl) {
    buttonEl.classList.remove('bg-[#FAF7F3]', 'text-[#7A3E36]', 'hover:bg-white');
    buttonEl.classList.add('bg-[#7A3E36]', 'text-white', 'shadow-2xs');
  }

  renderProductCatalog();
}

function filterProductConcern(concern, buttonEl) {
  appState.productConcern = concern;

  document.querySelectorAll('.prod-concern-btn').forEach(btn => {
    btn.classList.remove('bg-[#7A3E36]', 'text-white');
    btn.classList.add('bg-[#FAF7F3]', 'text-[#7A3E36]', 'hover:bg-white');
  });

  if (buttonEl) {
    buttonEl.classList.remove('bg-[#FAF7F3]', 'text-[#7A3E36]', 'hover:bg-white');
    buttonEl.classList.add('bg-[#7A3E36]', 'text-white');
  }

  renderProductCatalog();
}

function handleProductSearch(query) {
  appState.productSearchQuery = query;
  renderProductCatalog();
}

function resetProductFilters() {
  appState.productCategory = 'all';
  appState.productConcern = 'all';
  appState.productSearchQuery = '';

  const searchInput = document.getElementById('catalogSearchInput');
  if (searchInput) searchInput.value = '';

  filterProductCategory('all', document.querySelector('.prod-cat-btn[data-cat="all"]'));
  filterProductConcern('all', document.querySelector('.prod-concern-btn[data-concern="all"]'));
  renderProductCatalog();
}

function openProductModal(productId) {
  const p = SKINCARE_DATA.products.find(item => item.id === productId);
  if (!p) return;

  appState.activeProductModal = p;
  const modal = document.getElementById('productDetailModal');
  const container = document.getElementById('productDetailContent');

  const isSaved = appState.savedProductIds.includes(p.id);

  container.innerHTML = `
    <div class="grid grid-cols-1 md:grid-cols-12 gap-0 overflow-hidden rounded-2xl bg-white max-h-[85vh]">
      <!-- Image column -->
      <div class="md:col-span-5 bg-[#FAF7F3] relative flex items-center justify-center p-6 border-b md:border-b-0 md:border-r border-[#E5D7CE]">
        <img
          src="${p.image}"
          alt="${p.name}"
          class="max-h-72 md:max-h-96 w-auto object-contain rounded-xl shadow-xs"
          onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}'"
        />
        <div class="absolute top-4 left-4 flex flex-col gap-1.5">
          <span class="badge-pill bg-white text-[#4A2E29] font-medium">${p.category}</span>
          <span class="badge-pill bg-[#E6D7CD] text-[#7A3E36] border-[#DCCAC0] font-semibold">${p.badge}</span>
        </div>
      </div>

      <!-- Info column -->
      <div class="md:col-span-7 p-6 sm:p-8 overflow-y-auto max-h-[75vh]">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs uppercase tracking-wider font-bold text-[#9B8279]">${p.brand}</span>
          <button onclick="closeProductModal()" class="w-8 h-8 rounded-full bg-[#FAF7F3] text-[#7A3E36] flex items-center justify-center hover:bg-[#E6D7CD]">
            ✕
          </button>
        </div>

        <h2 class="font-serif text-2xl font-bold text-[#4A2E29] mb-2">${p.name}</h2>
        <div class="flex items-center gap-4 text-xs text-[#6E534C] mb-4 pb-4 border-b border-[#EFE5DC]">
          <span>•</span>
          <span>Ukuran: ${p.size}</span>
          <span>•</span>
          <span class="font-semibold text-[#4A2E29]">${p.priceEst}</span>
        </div>

        <!-- Non-commercial Notice -->
        <div class="p-3 bg-[#FAF2EE] rounded-xl border border-[#E5D7CE] text-[#5E453F] text-xs mb-5 flex items-start gap-2">
          <span class="text-sm font-bold text-red-600">!</span>
          <span><strong>Katalog Khusus Edukasi:</strong> Produk ini disajikan untuk mempelajari komposisi dan rekomendasi kecocokan formula. Platform ini tidak melayani transaksi atau penjualan langsung.</span>
        </div>

        <div class="space-y-4 text-xs sm:text-sm">
          <div>
            <h4 class="font-semibold text-[#4A2E29] mb-1">🌿 Mengapa Formula Ini Bekerja:</h4>
            <p class="text-[#5E453F] leading-relaxed">${p.whyWeLoveIt}</p>
          </div>

          <div>
            <h4 class="font-semibold text-[#4A2E29] mb-1.5">🧪 Kandungan Aktif Utama:</h4>
            <div class="flex flex-wrap gap-1.5">
              ${p.keyIngredients.map(ing => `<span class="px-2.5 py-1 bg-[#FAF7F3] text-[#4A2E29] rounded-full text-xs font-medium border border-[#E5D7CE]">${ing}</span>`).join('')}
            </div>
          </div>

          <div>
            <h4 class="font-semibold text-[#4A2E29] mb-1">⏱ Cara &amp; Waktu Pakai:</h4>
            <p class="text-[#5E453F] leading-relaxed mb-1">${p.howToUse}</p>
            <span class="inline-block text-[11px] font-semibold text-[#7A3E36] bg-[#FAF2EE] px-2.5 py-0.5 rounded-full border border-[#E5D7CE]">${p.whenToUse}</span>
          </div>

          <div>
            <h4 class="font-semibold text-[#4A2E29] mb-1">⚠️ Catatan Layering:</h4>
            <p class="text-[#5E453F] leading-relaxed">${p.avoidCombine}</p>
          </div>
        </div>

        <!-- Bottom Actions -->
        <div class="mt-8 pt-4 border-t border-[#EFE5DC] flex flex-wrap items-center justify-between gap-3">
          <button
            onclick="toggleBookmarkProduct('${p.id}', event); openProductModal('${p.id}');"
            class="px-4 py-2.5 rounded-full text-xs font-semibold border ${isSaved ? 'bg-rose-50 border-rose-200 text-rose-700' : 'bg-white border-[#E5D7CE] text-[#7A3E36] hover:bg-[#FAF7F3]'} flex items-center gap-1.5 transition-colors"
          >
            <span>${isSaved ? '♥ Tersimpan di Favorit' : '♡ Simpan ke Favorit'}</span>
          </button>
          <button
            onclick="closeProductModal(); navigateTo('quiz');"
            class="px-5 py-2.5 rounded-full text-xs font-semibold bg-[#7A3E36] text-white hover:bg-[#5E2E28] transition-colors"
          >
            Cek Kecocokan di Kuis →
          </button>
        </div>
      </div>
    </div>
  `;

  modal.classList.remove('hidden');
}

function closeProductModal() {
  const modal = document.getElementById('productDetailModal');
  if (modal) modal.classList.add('hidden');
  appState.activeProductModal = null;
}

// ==========================================
// 5. INTERACTIVE SKIN QUIZ & AI ENGINE (PDF Page 4 & 5)
// ==========================================
function initQuiz() {
  appState.quizStep = 0;
  appState.quizAnswers = {};
  renderQuizStep();
}

function renderQuizStep() {
  const totalSteps = SKINCARE_DATA.quizQuestions.length;
  const currentQ = SKINCARE_DATA.quizQuestions[appState.quizStep];

  const questionCard = document.getElementById('quizQuestionCard');
  if (!questionCard) return;

  const currentAnswer = appState.quizAnswers[currentQ.id];
  const progressPct = ((appState.quizStep + 1) / totalSteps) * 100;

  questionCard.innerHTML = `
    <div class="animate-fade-in">
      <!-- Langkah Badge -->
      <div class="flex items-center justify-between gap-2 mb-4">
        <span class="inline-block px-4 py-1.5 rounded-full bg-[#FAF7F3] text-[#7A3E36] text-xs font-bold shadow-2xs">
          Langkah ${appState.quizStep + 1}
        </span>
        <span class="text-xs font-semibold text-[#7A3E36]">
          Pertanyaan ${appState.quizStep + 1} dari ${totalSteps}
        </span>
      </div>

      <!-- Question Title & Subtitle -->
      <h3 class="font-serif text-xl sm:text-2xl font-bold text-[#4A2E29] mb-1.5 leading-snug">
        ${currentQ.question}
      </h3>
      <p class="text-xs sm:text-sm text-[#6E534C] mb-5">${currentQ.description}</p>

      <!-- Progress Bar matching PDF Page 4 -->
      <div class="w-full bg-[#FAF7F3] h-3 rounded-full overflow-hidden mb-7 shadow-inner">
        <div class="bg-[#7A2E26] h-full rounded-full transition-all duration-300" style="width: ${progressPct}%"></div>
      </div>

      <!-- Options Grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        ${currentQ.options.map(opt => `
          <div
            onclick="selectQuizOption(${currentQ.id}, '${opt.id}')"
            class="p-4 sm:p-5 rounded-2xl transition-all cursor-pointer flex items-start justify-between gap-3 ${currentAnswer === opt.id ? 'bg-white border-2 border-[#7A3E36] shadow-sm' : 'bg-[#F6EFE9] border border-[#E5D7CE]/60 hover:bg-[#FAF7F3] hover:border-[#BA8B7E]'}"
          >
            <div class="flex-1">
              <span class="font-semibold text-xs sm:text-sm text-[#4A2E29] block mb-1">${opt.label}</span>
              <p class="text-xs text-[#6E534C] leading-relaxed">${opt.desc}</p>
            </div>
            <span class="w-5 h-5 rounded-full border-2 shrink-0 mt-0.5 flex items-center justify-center text-[10px] ${currentAnswer === opt.id ? 'border-[#7A3E36] bg-[#7A3E36] text-white' : 'border-[#BFA99D] bg-white'}">
              ${currentAnswer === opt.id ? '✓' : ''}
            </span>
          </div>
        `).join('')}
      </div>

      <!-- Navigation buttons -->
      <div class="flex items-center justify-between pt-4 border-t border-[#D6C3B7]">
        <button
          onclick="prevQuizStep()"
          class="px-6 py-2.5 rounded-xl text-xs font-semibold bg-[#FAF7F3] text-[#7A3E36] hover:bg-white transition-colors shadow-2xs ${appState.quizStep === 0 ? 'opacity-40 cursor-not-allowed' : ''}"
          ${appState.quizStep === 0 ? 'disabled' : ''}
        >
          ← Sebelumnya
        </button>

        <button
          onclick="nextQuizStep()"
          class="px-6 py-2.5 rounded-xl text-xs font-semibold transition-colors shadow-2xs ${currentAnswer ? 'bg-[#7A3E36] text-white hover:bg-[#5E2E28]' : 'bg-[#FAF7F3] text-[#9B8279] opacity-60 cursor-not-allowed'}"
          ${!currentAnswer ? 'disabled' : ''}
        >
          ${appState.quizStep === totalSteps - 1 ? 'Analisis dengan AI ✨' : 'Lanjutkan →'}
        </button>
      </div>
    </div>
  `;
}

function selectQuizOption(questionId, optionId) {
  appState.quizAnswers[questionId] = optionId;
  renderQuizStep();
}

function prevQuizStep() {
  if (appState.quizStep > 0) {
    appState.quizStep--;
    renderQuizStep();
  }
}

function nextQuizStep() {
  const totalSteps = SKINCARE_DATA.quizQuestions.length;
  if (!appState.quizAnswers[SKINCARE_DATA.quizQuestions[appState.quizStep].id]) {
    showToast('Silakan pilih salah satu jawaban terlebih dahulu', 'warning');
    return;
  }

  if (appState.quizStep < totalSteps - 1) {
    appState.quizStep++;
    renderQuizStep();
  } else {
    runAISkinAnalysis();
  }
}

function runAISkinAnalysis() {
  // Hide Quiz Container, Show AI Simulation Loading
  const quizForm = document.getElementById('quizFormContainer');
  const aiLoading = document.getElementById('quizAiLoading');
  const quizResult = document.getElementById('quizResultContainer');

  if (quizForm) quizForm.classList.add('hidden');
  if (quizResult) quizResult.classList.add('hidden');
  if (aiLoading) aiLoading.classList.remove('hidden');

  const stepsList = [
    'Menganalisis matriks lipid & profil pelindung kulit (skin barrier)...',
    'Menghitung toleransi konsentrasi bahan aktif & riwayat reaktivitas...',
    'Mengevaluasi faktor lingkungan & beban polusi harian...',
    'Menyusun formulasi sinergis & urutan rutinitas optimal...'
  ];

  let currentStep = 0;
  const statusEl = document.getElementById('aiLoadingStatus');
  const progressInner = document.getElementById('aiLoadingBarInner');

  if (statusEl) statusEl.textContent = stepsList[0];
  if (progressInner) progressInner.style.width = '25%';

  const interval = setInterval(() => {
    currentStep++;
    if (statusEl && stepsList[currentStep]) {
      statusEl.textContent = stepsList[currentStep];
    }
    if (progressInner) {
      progressInner.style.width = `${Math.min(((currentStep + 1) / stepsList.length) * 100, 100)}%`;
    }

    if (currentStep >= stepsList.length) {
      clearInterval(interval);
      setTimeout(() => {
        aiLoading.classList.add('hidden');
        renderQuizAnalysisResult();
      }, 450);
    }
  }, 650);
}

function renderQuizAnalysisResult() {
  const quizResult = document.getElementById('quizResultContainer');
  if (!quizResult) return;

  const answers = appState.quizAnswers;

  // Calculate AI diagnostic logic based on answers
  const skinTypeMap = {
    oily: { title: 'Berminyak Sebum Berlebih', barrierHealth: 82, desc: 'Kulit memproduksi sebum aktif di seluruh zona wajah. Pori-pori membutuhkan eksfoliasi larut minyak tanpa membuat lapisan epidermis dehidrasi.' },
    combination: { title: 'Kombinasi (T-Zone Aktif)', barrierHealth: 78, desc: 'Perbedaan produksi minyak antara zona T (dahi/hidung) dan zona U (pipi). Memerlukan hidrasi berlayer ringan dan kontrol minyak terlokalisir.' },
    dry: { title: 'Kering Dehidrasi (Moisture Depleted)', barrierHealth: 64, desc: 'Lapisan lipid alami tipis sehingga penguapan air (TEWL) terjadi lebih cepat. Wajib mengunci hidrasi dengan Ceramide dan pelembap oklusif.' },
    normal: { title: 'Normal Seimbang', barrierHealth: 92, desc: 'Sirkulasi minyak dan hidrasi kulit berada pada rasio harmonis. Fokus pada perlindungan antioksidan dan pencegahan penuaan dini.' },
    sensitive: { title: 'Sensitif Reaktif (Compromised Barrier)', barrierHealth: 55, desc: 'Kondisi mikrobioma kulit mudah terganggu oleh iritan luar. Wajib menggunakan produk tanpa wewangian dengan bahan penenang ber-pH seimbang.' }
  };

  const currentSkinInfo = skinTypeMap[answers[1]] || skinTypeMap.combination;
  const concernAns = answers[2] || 'barrier';

  // Determine Do's and Don'ts
  let dos = [];
  let donts = [];

  if (concernAns === 'barrier') {
    dos = ['Ceramide NP / AP (Mengunci lipid)', 'Centella Asiatica (Penenang iritasi)', 'Hyaluronic Acid Multi-Weight', 'Sunscreen Mineral / Gentle Hybrid'];
    donts = ['Eksfoliasi kimiawi AHA konsentrasi tinggi', 'Scrub berbutir kasar (Physical Scrub)', 'Pewangi sintetis (Artificial Fragrance)', 'Mencuci muka dengan air terlalu panas'];
  } else if (concernAns === 'acne') {
    dos = ['Salicylic Acid 2% (Membersihkan pori)', 'Niacinamide 2-5% (Regulasi minyak)', 'Zinc PCA & Tea Tree', 'Pembersih ber-pH 5.5 gentle'];
    donts = ['Krim berat berkomedogenik tinggi', 'Memencet jerawat dengan tangan', 'Menggunakan terlalu banyak active sekaligus', 'Melewatkan pelembap karena takut berminyak'];
  } else if (concernAns === 'dull') {
    dos = ['Niacinamide (Memudarkan noda PIH)', 'Vitamin C derivatif lembut', 'Alpha Arbutin', 'Sunscreen SPF 50+ Broad Spectrum'];
    donts = ['Terpapar matahari tanpa perlindungan sunscreen', 'Mencampur Retinol dengan Vitamin C murni', 'Eksfoliasi berlebihan setiap hari', 'Tidur kurang dari 7 jam'];
  } else {
    dos = ['Peptide & Ceramide', 'Retinol dosis bertahap (PM)', 'Hyaluronic Acid mendalam', 'Antioksidan pelindung sel'];
    donts = ['Melewatkan sunscreen di siang hari', 'Menggunakan retinol tanpa pelembap barrier', 'Tidur dengan riasan wajah masih menempel', 'Kebiasaan merokok & dehidrasi'];
  }

  // Order available products by relevance so all 3 columns display cleanly
  let recommendedProducts = [...SKINCARE_DATA.products];
  if (answers[1] === 'oily' || concernAns === 'acne') {
    recommendedProducts = [
      SKINCARE_DATA.products.find(p => p.id === 'p1'),
      SKINCARE_DATA.products.find(p => p.id === 'p3'),
      SKINCARE_DATA.products.find(p => p.id === 'p2')
    ].filter(Boolean);
  }

  quizResult.innerHTML = `
    <div class="animate-fade-in">
      <!-- Result Header Card (#E6D7CD matching PDF Page 5) -->
      <div class="bg-[#E6D7CD] rounded-[28px] p-6 sm:p-9 border border-[#DCCAC0] mb-10 shadow-sm">
        <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-[#D6C3B7]">
          <div>
            <span class="inline-block px-4 py-1 rounded-full text-xs font-bold bg-[#FAF7F3] text-[#7A3E36] mb-3 shadow-2xs">
              Hasil Diagnosis AI Skin Engine
            </span>
            <h2 class="font-serif text-2xl sm:text-4xl font-bold text-[#7A3E36] mb-2">
              Profil: ${currentSkinInfo.title}
            </h2>
            <p class="text-xs sm:text-sm text-[#4A2E29] max-w-xl leading-relaxed">
              ${currentSkinInfo.desc}
            </p>
          </div>

          <!-- Score Gauge Badge (Deep Burgundy Box matching PDF Page 5) -->
          <div class="bg-[#7A2E26] text-white p-5 rounded-2xl text-center shrink-0 min-w-[148px] shadow-md">
            <span class="block text-3xl sm:text-4xl font-serif font-bold text-white">
              ${currentSkinInfo.barrierHealth}%
            </span>
            <span class="text-[11px] text-[#F5EBE4] font-medium block mt-1">Kekuatan Skin Barrier</span>
          </div>
        </div>

        <!-- Do's and Don'ts Matrix -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-5 pt-6">
          <div class="bg-[#FAF7F3] p-5 sm:p-6 rounded-2xl border border-[#DFCFC5] shadow-2xs">
            <h4 class="font-bold text-[#4A2E29] text-sm mb-3 flex items-center gap-2.5">
              <span class="w-4 h-4 rounded-full bg-[#8CC63F] shrink-0"></span>
              <span>Kandungan yang Disarankan (Do's)</span>
            </h4>
            <ul class="space-y-2 text-xs text-[#5E453F]">
              ${dos.map(d => `<li class="flex items-start gap-2"><span class="text-[#8CC63F] font-bold">•</span><span>${d}</span></li>`).join('')}
            </ul>
          </div>

          <div class="bg-[#FAF7F3] p-5 sm:p-6 rounded-2xl border border-[#DFCFC5] shadow-2xs">
            <h4 class="font-bold text-[#4A2E29] text-sm mb-3 flex items-center gap-2.5">
              <span class="w-4 h-4 rounded-full bg-[#C82829] shrink-0"></span>
              <span>Hindari / Gunakan Hati-Hati</span>
            </h4>
            <ul class="space-y-2 text-xs text-[#5E453F]">
              ${donts.map(d => `<li class="flex items-start gap-2"><span class="text-[#C82829] font-bold">•</span><span>${d}</span></li>`).join('')}
            </ul>
          </div>
        </div>
      </div>

      <!-- Personalized Routine AM & PM (Split Terracotta & Stone Panel matching PDF Page 5) -->
      <div class="mb-12">
        <h3 class="font-serif text-2xl sm:text-3xl font-bold text-[#7A3E36] mb-1">
          Rekomendasi Rutinitas Personal Harianmu
        </h3>
        <p class="text-xs sm:text-sm text-[#786059] mb-5">
          Urutan pengaplikasian produk yang seimbang dan tidak membebani kulit.
        </p>

        <div class="grid grid-cols-1 md:grid-cols-2 rounded-[28px] overflow-hidden shadow-md border border-[#E5D7CE]">
          <!-- AM Routine Card (Warm Terracotta Brown) -->
          <div class="bg-[#815546] text-white p-6 sm:p-8">
            <div class="flex items-center justify-between mb-5 pb-3 border-b border-white/20">
              <div class="flex items-center gap-3">
                <span class="w-7 h-7 rounded-full bg-amber-300/90 flex items-center justify-center text-sm shadow-2xs">☀️</span>
                <h4 class="font-serif text-lg sm:text-xl font-bold text-white">Rutinitas Pagi (AM)</h4>
              </div>
              <span class="text-[11px] px-2.5 py-0.5 rounded-full bg-white/15 text-[#F8EFEA] font-medium">3-4 Menit</span>
            </div>
            <ol class="space-y-4 text-xs text-[#F5EBE4]">
              <li class="flex items-start gap-3">
                <span class="w-6 h-6 rounded-full bg-white/20 text-white flex items-center justify-center font-bold text-xs shrink-0">1</span>
                <div>
                  <strong class="text-white block text-sm mb-0.5">Pembersih Lembut (Gentle Cleanser)</strong>
                  Basuh minyak berlebih selama tidur tanpa merusak kelembapan alami.
                </div>
              </li>
              <li class="flex items-start gap-3">
                <span class="w-6 h-6 rounded-full bg-white/20 text-white flex items-center justify-center font-bold text-xs shrink-0">2</span>
                <div>
                  <strong class="text-white block text-sm mb-0.5">Hydrating Toner / Essence</strong>
                  Persiapkan kulit agar menyerap nutrisi dengan baik saat masih lembap.
                </div>
              </li>
              <li class="flex items-start gap-3">
                <span class="w-6 h-6 rounded-full bg-white/20 text-white flex items-center justify-center font-bold text-xs shrink-0">3</span>
                <div>
                  <strong class="text-white block text-sm mb-0.5">Pelembap Ringan (Light Moisturizer)</strong>
                  Kunci air di dalam lapisan dermis agar kulit tidak overproduksi minyak.
                </div>
              </li>
              <li class="flex items-start gap-3">
                <span class="w-6 h-6 rounded-full bg-[#D6BA6E] text-[#4A2E29] flex items-center justify-center font-bold text-xs shrink-0">4</span>
                <div>
                  <strong class="text-white block text-sm mb-0.5">Sunscreen SPF 50+ (Wajib)</strong>
                  Perlindungan mutlak terhadap photo-aging dan noda hitam.
                </div>
              </li>
            </ol>
          </div>

          <!-- PM Routine Card (Warm Stone Gray) -->
          <div class="bg-[#D9D6D3] text-[#4A2E29] p-6 sm:p-8">
            <div class="flex items-center justify-between mb-5 pb-3 border-b border-[#BFB9B3]">
              <div class="flex items-center gap-3">
                <span class="w-7 h-7 rounded-full bg-white/80 flex items-center justify-center text-sm shadow-2xs">🌙</span>
                <h4 class="font-serif text-lg sm:text-xl font-bold text-[#4A2E29]">Rutinitas Malam (PM)</h4>
              </div>
              <span class="text-[11px] px-2.5 py-0.5 rounded-full bg-white/70 text-[#5E453F] font-medium">Perbaikan Sel</span>
            </div>
            <ol class="space-y-4 text-xs text-[#5E453F]">
              <li class="flex items-start gap-3">
                <span class="w-6 h-6 rounded-full bg-white text-[#4A2E29] flex items-center justify-center font-bold text-xs shrink-0">1</span>
                <div>
                  <strong class="text-[#4A2E29] block text-sm mb-0.5">Double Cleansing (Cleansing Balm/Gel)</strong>
                  Luruhkan residu sunscreen tahan air, polusi, dan makeup secara menyeluruh.
                </div>
              </li>
              <li class="flex items-start gap-3">
                <span class="w-6 h-6 rounded-full bg-white text-[#4A2E29] flex items-center justify-center font-bold text-xs shrink-0">2</span>
                <div>
                  <strong class="text-[#4A2E29] block text-sm mb-0.5">Calming Toner / Essence</strong>
                  Menenangkan stres oksidatif kulit setelah terpapar panas seharian.
                </div>
              </li>
              <li class="flex items-start gap-3">
                <span class="w-6 h-6 rounded-full bg-white text-[#4A2E29] flex items-center justify-center font-bold text-xs shrink-0">3</span>
                <div>
                  <strong class="text-[#4A2E29] block text-sm mb-0.5">Target Serum (Sesuai Kebutuhan)</strong>
                  Aplikasikan Ceramide/BHA/Peptide secara bergantian sesuai jadwal malammu.
                </div>
              </li>
              <li class="flex items-start gap-3">
                <span class="w-6 h-6 rounded-full bg-[#7A3E36] text-white flex items-center justify-center font-bold text-xs shrink-0">4</span>
                <div>
                  <strong class="text-[#4A2E29] block text-sm mb-0.5">Barrier Restoring Cream (Moisturizer)</strong>
                  Krim malam kaya nutrisi untuk mengunci regenerasi sel saat tidur lelap.
                </div>
              </li>
            </ol>
          </div>
        </div>
      </div>

      <!-- Curated Product Matches -->
      <div class="mb-10">
        <div class="flex flex-wrap items-baseline justify-between gap-4 mb-6">
          <h3 class="font-serif text-2xl sm:text-3xl font-bold text-[#7A3E36]">
            Rekomendasi Formula yang Kompatibel
          </h3>
          <button onclick="navigateTo('catalog')" class="text-xs sm:text-sm font-semibold text-[#4A2E29] hover:text-[#7A3E36] transition-colors inline-flex items-center gap-1.5">
            <span>Buka Katalog Lengkap</span>
            <span>→</span>
          </button>
        </div>

        <div class="warm-ambient-glow">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            ${recommendedProducts.map(p => {
              const isSaved = appState.savedProductIds.includes(p.id);
              return `
                <div class="bg-white rounded-[24px] overflow-hidden border border-[#E5D7CE]/80 shadow-md card-hover flex flex-col justify-between">
                  <div>
                    <div class="relative aspect-[4/3] w-full bg-[#FAF7F3]">
                      <img src="${p.image}" alt="${p.name}" class="w-full h-full object-cover" onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}'" />
                      <span class="absolute top-3 left-3 text-[10px] bg-emerald-600 text-white px-2.5 py-0.5 rounded-full font-semibold shadow-xs">
                        98% Match
                      </span>
                      <button
                        onclick="toggleBookmarkProduct('${p.id}', event); renderQuizAnalysisResult();"
                        title="Simpan Formula Ini"
                        class="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 flex items-center justify-center shadow-xs text-[#7A3E36]"
                      >
                        <span class="${isSaved ? 'text-rose-500' : 'text-[#885447]'} text-base leading-none">${isSaved ? '♥' : '♡'}</span>
                      </button>
                    </div>
                    <div class="p-5">
                      <span class="text-[10px] uppercase font-bold text-[#9B8279] block mb-0.5">${p.brand}</span>
                      <h4 class="font-serif text-base font-bold text-[#4A2E29] line-clamp-1 mb-1.5">${p.name}</h4>
                      <p class="text-xs text-[#6E534C] line-clamp-2 leading-relaxed">${p.shortDesc}</p>
                    </div>
                  </div>
                  <div class="p-5 pt-0">
                    <button onclick="openProductModal('${p.id}')" class="w-full py-2.5 bg-[#FAF2EE] hover:bg-[#7A3E36] hover:text-white transition-colors text-[#7A3E36] rounded-full text-xs font-semibold">
                      Lihat Detail Formula →
                    </button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>

      <!-- Bottom Actions matching PDF Page 5 -->
      <div class="flex flex-wrap items-center justify-center gap-4 py-6">
        <button onclick="initQuiz(); document.getElementById('quizFormContainer').classList.remove('hidden'); document.getElementById('quizResultContainer').classList.add('hidden');" class="px-7 py-3 rounded-full text-xs font-semibold bg-[#DCD9D6] text-[#4A2E29] hover:bg-[#CFCBC7] transition-colors inline-flex items-center gap-2">
          <span>↺</span>
          <span>Ulangi Kuis Diagnosa</span>
        </button>
        <button onclick="window.print()" class="px-7 py-3 rounded-full text-xs font-semibold bg-[#7A2E26] text-white hover:bg-[#5E201A] transition-colors shadow-sm inline-flex items-center gap-2">
          <span>🖨</span>
          <span>Cetak Ringkasan Analisis</span>
        </button>
      </div>
    </div>
  `;

  quizResult.classList.remove('hidden');
}

// ==========================================
// 6. BOOKMARKS & SAVED PRODUCTS DRAWER
// ==========================================
function toggleBookmarkProduct(productId, event) {
  if (event) event.stopPropagation();

  const idx = appState.savedProductIds.indexOf(productId);
  if (idx > -1) {
    appState.savedProductIds.splice(idx, 1);
    showToast('Produk dihapus dari simpanan', 'info');
  } else {
    appState.savedProductIds.push(productId);
    showToast('Produk berhasil disimpan ke daftar referensi!', 'success');
  }

  localStorage.setItem('beautyguide_saved_products', JSON.stringify(appState.savedProductIds));
  updateBookmarkCount();
  renderProductCatalog();
  renderDashboardEdu();
  renderSavedDrawerContent();
}

function updateBookmarkCount() {
  const badge = document.getElementById('headerSavedCount');
  if (badge) {
    badge.textContent = appState.savedProductIds.length;
    if (appState.savedProductIds.length > 0) {
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }
}

function toggleSavedDrawer() {
  const drawer = document.getElementById('savedDrawer');
  if (!drawer) return;

  const isHidden = drawer.classList.contains('hidden');
  if (isHidden) {
    renderSavedDrawerContent();
    drawer.classList.remove('hidden');
  } else {
    drawer.classList.add('hidden');
  }
}

function renderSavedDrawerContent() {
  const container = document.getElementById('savedDrawerList');
  if (!container) return;

  const saved = SKINCARE_DATA.products.filter(p => appState.savedProductIds.includes(p.id));

  if (saved.length === 0) {
    container.innerHTML = `
      <div class="py-16 text-center text-[#786059]">
        <span class="text-3xl block mb-2 text-[#BA8B7E]">♡</span>
        <p class="text-sm font-semibold text-[#4A2E29] mb-1">Belum ada formula yang disimpan</p>
        <p class="text-xs text-[#786059]">Klik ikon hati pada produk di katalog untuk menyimpannya di sini.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = saved.map(p => `
    <div class="flex items-center gap-3 p-3 bg-white rounded-2xl border border-[#E5D7CE]">
      <img src="${p.image}" alt="${p.name}" class="w-14 h-14 rounded-xl object-cover shrink-0 bg-[#FAF7F3]" onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}'" />
      <div class="flex-1 overflow-hidden">
        <span class="text-[10px] text-[#9B8279] uppercase font-bold block">${p.brand}</span>
        <h4 class="font-serif text-xs font-semibold text-[#4A2E29] truncate">${p.name}</h4>
        <span class="text-[11px] text-[#786059]">${p.priceEst}</span>
      </div>
      <div class="flex flex-col gap-1">
        <button onclick="toggleSavedDrawer(); openProductModal('${p.id}')" class="text-xs text-[#7A3E36] hover:text-[#4A2E29] font-semibold p-1">
          Lihat
        </button>
        <button onclick="toggleBookmarkProduct('${p.id}', event)" class="text-[11px] text-rose-600 hover:text-rose-800 p-1">
          Hapus
        </button>
      </div>
    </div>
  `).join('');
}

// ==========================================
// 7. GLOBAL SEARCH MODAL
// ==========================================
function setupGlobalSearch() {
  const searchInput = document.getElementById('globalSearchModalInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      runGlobalSearch(e.target.value);
    });
  }

  // Keyboard shortcut Ctrl+K or Cmd+K
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearchModal();
    }
    if (e.key === 'Escape') {
      closeSearchModal();
      closeVideoModal();
      closeProductModal();
      const savedDrawer = document.getElementById('savedDrawer');
      if (savedDrawer) savedDrawer.classList.add('hidden');
    }
  });
}

function openSearchModal() {
  const modal = document.getElementById('searchModal');
  if (modal) {
    modal.classList.remove('hidden');
    const input = document.getElementById('globalSearchModalInput');
    if (input) {
      input.value = '';
      input.focus();
    }
    runGlobalSearch('');
  }
}

function closeSearchModal() {
  const modal = document.getElementById('searchModal');
  if (modal) modal.classList.add('hidden');
}

function runGlobalSearch(query) {
  const resultsContainer = document.getElementById('globalSearchResults');
  if (!resultsContainer) return;

  const q = query.trim().toLowerCase();
  if (q === '') {
    resultsContainer.innerHTML = `
      <div class="p-6 text-center text-xs text-[#786059]">
        Ketik bahan aktif (contoh: <em>Ceramide</em>, <em>Retinol</em>), topik video, atau produk edukasi.
      </div>
    `;
    return;
  }

  // Match ingredients
  const matchedIngredients = SKINCARE_DATA.ingredients.filter(i =>
    i.name.toLowerCase().includes(q) || i.tag.toLowerCase().includes(q) || i.desc.toLowerCase().includes(q)
  );

  // Match products
  const matchedProducts = SKINCARE_DATA.products.filter(p =>
    p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.keyIngredients.some(k => k.toLowerCase().includes(q))
  );

  // Match videos
  const matchedVideos = SKINCARE_DATA.videos.filter(v =>
    v.title.toLowerCase().includes(q) || v.creator.toLowerCase().includes(q) || v.category.toLowerCase().includes(q)
  );

  const totalMatches = matchedIngredients.length + matchedProducts.length + matchedVideos.length;

  if (totalMatches === 0) {
    resultsContainer.innerHTML = `
      <div class="p-8 text-center text-[#786059]">
        <p class="text-sm font-semibold text-[#4A2E29]">Tidak ada hasil untuk "${escapeHtml(query)}"</p>
        <p class="text-xs text-[#786059] mt-1">Coba gunakan istilah bahan seperti Hyaluronic Acid atau Sunscreen.</p>
      </div>
    `;
    return;
  }

  let html = '';

  if (matchedIngredients.length > 0) {
    html += `
      <div class="mb-4">
        <span class="text-[11px] font-bold text-[#885447] uppercase tracking-wider block px-3 mb-2">Bahan Aktif (Ingredients)</span>
        <div class="space-y-1">
          ${matchedIngredients.map(i => `
            <div onclick="closeSearchModal(); navigateTo('home'); selectIngredient('${i.id}');" class="p-2.5 rounded-xl hover:bg-[#FAF7F3] cursor-pointer flex items-center justify-between border border-transparent hover:border-[#E5D7CE]">
              <div>
                <span class="font-semibold text-xs text-[#4A2E29]">${i.name}</span>
                <span class="text-[11px] text-[#786059] block">${i.tag}</span>
              </div>
              <span class="text-xs text-[#7A3E36]">Eksplor →</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  if (matchedProducts.length > 0) {
    html += `
      <div class="mb-4">
        <span class="text-[11px] font-bold text-[#885447] uppercase tracking-wider block px-3 mb-2">Formula Produk Edukasi</span>
        <div class="space-y-1">
          ${matchedProducts.map(p => `
            <div onclick="closeSearchModal(); openProductModal('${p.id}');" class="p-2.5 rounded-xl hover:bg-[#FAF7F3] cursor-pointer flex items-center justify-between border border-transparent hover:border-[#E5D7CE]">
              <div class="flex items-center gap-3">
                <img src="${p.image}" class="w-8 h-8 rounded-lg object-cover" onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}'" />
                <div>
                  <span class="font-semibold text-xs text-[#4A2E29]">${p.name}</span>
                  <span class="text-[11px] text-[#786059] block">${p.brand} · ${p.category}</span>
                </div>
              </div>
              <span class="text-xs text-[#7A3E36]">Detail →</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  if (matchedVideos.length > 0) {
    html += `
      <div>
        <span class="text-[11px] font-bold text-[#885447] uppercase tracking-wider block px-3 mb-2">Video Creator</span>
        <div class="space-y-1">
          ${matchedVideos.map(v => `
            <div onclick="closeSearchModal(); openVideoModal('${v.id}');" class="p-2.5 rounded-xl hover:bg-[#FAF7F3] cursor-pointer flex items-center justify-between border border-transparent hover:border-[#E5D7CE]">
              <div>
                <span class="font-semibold text-xs text-[#4A2E29] line-clamp-1">${v.title}</span>
                <span class="text-[11px] text-[#786059] block">${v.creator} · ${v.category}</span>
              </div>
              <span class="text-xs text-[#7A3E36]">Tonton →</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  resultsContainer.innerHTML = html;
}

// Toast notification helper
function showToast(message, type = 'info') {
  let toastContainer = document.getElementById('appToastContainer');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'appToastContainer';
    toastContainer.className = 'fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm';
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement('div');
  const bgType = type === 'success' ? 'bg-[#7A3E36] text-white' : type === 'warning' ? 'bg-amber-800 text-white' : 'bg-[#4A2E29] text-white';
  toast.className = `${bgType} px-4 py-3 rounded-xl shadow-lg text-xs font-medium flex items-center gap-2 transform translate-y-2 opacity-0 transition-all duration-300`;
  toast.innerHTML = `
    <span>${type === 'success' ? '✓' : type === 'warning' ? '⚠️' : 'ℹ️'}</span>
    <span class="flex-1">${message}</span>
  `;

  toastContainer.appendChild(toast);

  // Animate in
  setTimeout(() => {
    toast.classList.remove('translate-y-2', 'opacity-0');
  }, 10);

  // Animate out
  setTimeout(() => {
    toast.classList.add('translate-y-2', 'opacity-0');
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}