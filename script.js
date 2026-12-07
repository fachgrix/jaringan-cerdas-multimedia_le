/**
 * ============================================================================
 * DATA 10 TUGAS WEBSITE — FACHRY GRIBALDI (NIM 2390343041 / RJ23D)
 * ============================================================================
 * EDIT DI SINI:
 * Kamu cukup mengubah isi array `DAFTAR_TUGAS` di bawah tanpa menyentuh HTML.
 *
 * Penjelasan properti:
 * - nomor     : Nomor urut dua digit ("01" sampai "10")
 * - judul     : Nama tugas yang tampil di katalog
 * - deskripsi : Penjelasan singkat 1–2 kalimat
 * - tag       : Array teknologi yang dipakai (dipakai juga untuk filter)
 * - url       : Link website tugas (bisa link lokal "./tugas 1/..." atau "https://...")
 * - gambar    : Path thumbnail di folder assets/thumbs/ (biarkan "" jika belum ada)
 *               Contoh: "assets/thumbs/tugas-01.jpg" atau "assets/thumbs/tugas-01.webp"
 * - tanggal   : Bulan/tahun pengerjaan (bebas disesuaikan)
 * - motif     : Jenis ilustrasi placeholder otomatis jika gambar kosong
 * ============================================================================
 */
const DAFTAR_TUGAS = [
  {
    nomor: "01",
    judul: "Input Foto",
    deskripsi:
      "Halaman formulir unggah dan pratinjau foto yang terhubung ke basis data untuk mencatat berkas gambar secara langsung.",
    tag: ["HTML", "CSS", "PHP", "MySQL"],
    url: "./tugas1 jaringan multimedia/tugas 1/kirimfoto.html", // Versi statis GitHub Pages (asli PHP tetap ada di kirimfoto.php)
    gambar: "", // EDIT: isi misal "assets/thumbs/tugas-01.jpg"
    tanggal: "Okt 2026",
    motif: "camera"
  },
  {
    nomor: "02",
    judul: "Scanner",
    deskripsi:
      "Aplikasi pemindai berbasis peramban untuk membaca kode secara cepat dan menampilkan hasil pindaian di layar.",
    tag: ["HTML", "CSS", "JS", "PHP"],
    url: "./tugas 2 jaringan multimedia/tugas 2/scanner.html", // Versi statis GitHub Pages (asli PHP tetap ada di scanner.php)
    gambar: "", // EDIT: isi misal "assets/thumbs/tugas-02.jpg"
    tanggal: "Okt 2026",
    motif: "scanner"
  },
  {
    nomor: "03",
    judul: "Quiz Multimedia",
    deskripsi:
      "Kuis interaktif bertema multimedia dengan penilaian skor otomatis dan umpan balik jawaban di setiap soal.",
    tag: ["HTML", "CSS", "JS"],
    url: "./tugas 3/grilab_quiz.html", // EDIT: ganti dengan URL tugas 3
    gambar: "", // EDIT: isi misal "assets/thumbs/tugas-03.jpg"
    tanggal: "Okt 2026",
    motif: "quiz"
  },
  {
    nomor: "04",
    judul: "Text to Speech Multimedia",
    deskripsi:
      "Alat pengubah teks menjadi suara langsung di peramban dengan pengaturan intonasi dan pilihan bahasa baca.",
    tag: ["HTML", "CSS", "JS", "PHP"],
    url: "./tugas 4 jaringan multimedia/tugas 4/tts.html", // Versi statis GitHub Pages (asli PHP tetap ada di tts.php)
    gambar: "", // EDIT: isi misal "assets/thumbs/tugas-04.jpg"
    tanggal: "Okt 2026",
    motif: "speech"
  },
  {
    nomor: "05",
    judul: "Game Cerdas Multimedia",
    deskripsi:
      "Permainan asah logika dan wawasan multimedia yang dirancang dengan alur ronde singkat dan pencatatan poin.",
    tag: ["HTML", "CSS", "JS", "PHP"],
    url: "./tugas 5 jaringan multimedia/tugas 5/game.html", // Versi statis GitHub Pages (asli PHP tetap ada di game.php)
    gambar: "", // EDIT: isi misal "assets/thumbs/tugas-05.jpg"
    tanggal: "Nov 2026",
    motif: "logic"
  },
  {
    nomor: "06",
    judul: "Catur",
    deskripsi:
      "Papan catur digital interaktif dengan aturan langkah tiap bidak, deteksi giliran bermain, dan indikator petak aktif.",
    tag: ["HTML", "CSS", "JS"],
    url: "./tugas 6/catur.html", // EDIT: ganti dengan URL tugas 6
    gambar: "", // EDIT: isi misal "assets/thumbs/tugas-06.jpg"
    tanggal: "Nov 2026",
    motif: "chess"
  },
  {
    nomor: "07",
    judul: "WEBAMP",
    deskripsi:
      "Pemutar musik web bergaya dek audio klasik lengkap dengan daftar putar, kontrol pemutaran, dan tampilan trek aktif.",
    tag: ["HTML", "CSS", "JS", "Audio"],
    url: "./tugas 7/index.html", // EDIT: ganti dengan URL tugas 7
    gambar: "", // EDIT: isi misal "assets/thumbs/tugas-07.jpg"
    tanggal: "Nov 2026",
    motif: "webamp"
  },
  {
    nomor: "08",
    judul: "Snake.io",
    deskripsi:
      "Gim arena ular berbasis kanvas dengan kendali responsif, pertambahan panjang dinamis, dan pelacakan skor tertinggi.",
    tag: ["HTML", "CSS", "JS", "Canvas"],
    url: "./tugas 8/tugas/ulet/index.html", // EDIT: ganti dengan URL tugas 8
    gambar: "", // EDIT: isi misal "assets/thumbs/tugas-08.jpg"
    tanggal: "Nov 2026",
    motif: "snake"
  },
  {
    nomor: "09",
    judul: "Teka-Teki Silang",
    deskripsi:
      "Papan teka-teki silang interaktif dengan daftar petunjuk mendatar dan menurun serta pemeriksaan huruf otomatis.",
    tag: ["HTML", "CSS", "JS"],
    url: "./tugas 9/teka-teki-silang/index.html", // EDIT: ganti dengan URL tugas 9
    gambar: "", // EDIT: isi misal "assets/thumbs/tugas-09.jpg"
    tanggal: "Nov 2026",
    motif: "crossword"
  },
  {
    nomor: "10",
    judul: "Tetris",
    deskripsi:
      "Gim susun balok klasik dengan rotasi tetromino, percepatan level bertahap, dan papan skor lokal.",
    tag: ["HTML", "CSS", "JS", "Canvas"],
    url: "./tugas 10/aetherstack/index.html", // EDIT: ganti dengan URL tugas 10
    gambar: "", // EDIT: isi misal "assets/thumbs/tugas-10.jpg"
    tanggal: "Des 2026",
    motif: "tetris"
  }
];

/* ============================================================================
 * ILUSTRASI GEOMETRIS PLACEHOLDER (TAMPIL BILA THUMBNAIL BELUM DIISI)
 * ============================================================================ */
const MOTIF_SVG = {
  camera: `
    <svg class="thumb-placeholder__svg" viewBox="0 0 220 120" aria-hidden="true">
      <rect class="svg-soft" x="20" y="14" width="180" height="92" />
      <path d="M36 36 V24 H52 M184 36 V24 H168 M36 84 V96 H52 M184 84 V96 H168" />
      <circle cx="110" cy="60" r="24" />
      <circle class="svg-accent-stroke" cx="110" cy="60" r="10" />
      <line class="svg-soft" x1="110" y1="24" x2="110" y2="96" />
      <line class="svg-soft" x1="74" y1="60" x2="146" y2="60" />
    </svg>
  `,
  scanner: `
    <svg class="thumb-placeholder__svg" viewBox="0 0 220 120" aria-hidden="true">
      <path d="M40 34 V20 H58 M180 34 V20 H162 M40 86 V100 H58 M180 86 V100 H162" />
      <line x1="66" y1="34" x2="66" y2="86" />
      <line x1="76" y1="34" x2="76" y2="86" stroke-width="3" />
      <line x1="88" y1="34" x2="88" y2="86" />
      <line x1="98" y1="34" x2="98" y2="86" stroke-width="2.5" />
      <line x1="112" y1="34" x2="112" y2="86" />
      <line x1="122" y1="34" x2="122" y2="86" stroke-width="3.5" />
      <line x1="136" y1="34" x2="136" y2="86" />
      <line x1="146" y1="34" x2="146" y2="86" stroke-width="2" />
      <line x1="154" y1="34" x2="154" y2="86" />
      <line class="svg-accent-stroke" x1="30" y1="60" x2="190" y2="60" stroke-width="2" />
    </svg>
  `,
  quiz: `
    <svg class="thumb-placeholder__svg" viewBox="0 0 220 120" aria-hidden="true">
      <rect x="34" y="18" width="152" height="22" />
      <rect class="svg-soft" x="34" y="49" width="70" height="22" />
      <rect class="svg-accent-stroke" x="116" y="49" width="70" height="22" />
      <rect class="svg-soft" x="34" y="80" width="70" height="22" />
      <rect class="svg-soft" x="116" y="80" width="70" height="22" />
      <circle class="svg-accent" cx="128" cy="60" r="3" />
      <line x1="46" y1="29" x2="154" y2="29" />
    </svg>
  `,
  speech: `
    <svg class="thumb-placeholder__svg" viewBox="0 0 220 120" aria-hidden="true">
      <line class="svg-soft" x1="22" y1="60" x2="198" y2="60" />
      <line x1="46" y1="48" x2="46" y2="72" />
      <line x1="60" y1="36" x2="60" y2="84" />
      <line x1="74" y1="26" x2="74" y2="94" />
      <line x1="88" y1="42" x2="88" y2="78" />
      <line class="svg-accent-stroke" x1="102" y1="18" x2="102" y2="102" stroke-width="2" />
      <line x1="116" y1="32" x2="116" y2="88" />
      <line x1="130" y1="24" x2="130" y2="96" />
      <line x1="144" y1="40" x2="144" y2="80" />
      <line x1="158" y1="48" x2="158" y2="72" />
      <line x1="172" y1="54" x2="172" y2="66" />
    </svg>
  `,
  logic: `
    <svg class="thumb-placeholder__svg" viewBox="0 0 220 120" aria-hidden="true">
      <line class="svg-soft" x1="56" y1="34" x2="110" y2="60" />
      <line class="svg-soft" x1="56" y1="86" x2="110" y2="60" />
      <line class="svg-accent-stroke" x1="110" y1="60" x2="164" y2="34" />
      <line class="svg-soft" x1="110" y1="60" x2="164" y2="86" />
      <rect x="44" y="22" width="24" height="24" />
      <rect x="44" y="74" width="24" height="24" />
      <circle cx="110" cy="60" r="14" />
      <circle class="svg-accent" cx="164" cy="34" r="6" />
      <rect x="152" y="74" width="24" height="24" />
    </svg>
  `,
  chess: `
    <svg class="thumb-placeholder__svg" viewBox="0 0 220 120" aria-hidden="true">
      <rect x="62" y="12" width="96" height="96" />
      <line x1="86" y1="12" x2="86" y2="108" />
      <line x1="110" y1="12" x2="110" y2="108" />
      <line x1="134" y1="12" x2="134" y2="108" />
      <line x1="62" y1="36" x2="158" y2="36" />
      <line x1="62" y1="60" x2="158" y2="60" />
      <line x1="62" y1="84" x2="158" y2="84" />
      <rect x="62" y="12" width="24" height="24" fill="currentColor" opacity="0.14" />
      <rect x="110" y="12" width="24" height="24" fill="currentColor" opacity="0.14" />
      <rect x="86" y="36" width="24" height="24" fill="currentColor" opacity="0.14" />
      <rect x="134" y="36" width="24" height="24" fill="currentColor" opacity="0.14" />
      <rect x="62" y="60" width="24" height="24" fill="currentColor" opacity="0.14" />
      <rect x="110" y="60" width="24" height="24" fill="currentColor" opacity="0.14" />
      <circle class="svg-accent" cx="98" cy="48" r="5" />
    </svg>
  `,
  webamp: `
    <svg class="thumb-placeholder__svg" viewBox="0 0 220 120" aria-hidden="true">
      <rect x="26" y="20" width="168" height="80" />
      <rect class="svg-soft" x="38" y="32" width="72" height="30" />
      <rect x="122" y="32" width="60" height="30" />
      <rect class="svg-accent" x="44" y="48" width="6" height="10" />
      <rect x="54" y="42" width="6" height="16" />
      <rect x="64" y="38" width="6" height="20" />
      <rect x="74" y="46" width="6" height="12" />
      <rect x="84" y="40" width="6" height="18" />
      <rect x="94" y="50" width="6" height="8" />
      <line x1="38" y1="80" x2="182" y2="80" />
      <rect class="svg-accent" x="86" y="75" width="12" height="10" />
    </svg>
  `,
  snake: `
    <svg class="thumb-placeholder__svg" viewBox="0 0 220 120" aria-hidden="true">
      <rect class="svg-soft" x="30" y="16" width="160" height="88" />
      <polyline points="54,82 54,44 106,44 106,74 148,74 148,38" stroke-width="5" stroke-linejoin="miter" />
      <rect class="svg-accent" x="166" y="33" width="10" height="10" />
    </svg>
  `,
  crossword: `
    <svg class="thumb-placeholder__svg" viewBox="0 0 220 120" aria-hidden="true">
      <rect x="52" y="46" width="22" height="22" />
      <rect x="74" y="46" width="22" height="22" />
      <rect class="svg-accent-stroke" x="96" y="46" width="22" height="22" />
      <rect x="118" y="46" width="22" height="22" />
      <rect x="140" y="46" width="22" height="22" />
      <rect x="96" y="24" width="22" height="22" />
      <rect x="96" y="68" width="22" height="22" />
      <rect x="96" y="90" width="22" height="22" />
      <rect x="140" y="24" width="22" height="22" />
    </svg>
  `,
  tetris: `
    <svg class="thumb-placeholder__svg" viewBox="0 0 220 120" aria-hidden="true">
      <rect class="svg-soft" x="62" y="12" width="96" height="96" />
      <rect x="70" y="84" width="20" height="20" />
      <rect x="90" y="84" width="20" height="20" />
      <rect x="110" y="84" width="20" height="20" />
      <rect x="130" y="84" width="20" height="20" />
      <rect x="70" y="64" width="20" height="20" />
      <rect x="130" y="64" width="20" height="20" />
      <rect class="svg-accent-stroke" x="90" y="34" width="20" height="20" />
      <rect class="svg-accent-stroke" x="110" y="34" width="20" height="20" />
      <rect class="svg-accent-stroke" x="110" y="54" width="20" height="20" />
      <rect class="svg-accent-stroke" x="90" y="54" width="20" height="20" />
    </svg>
  `
};

/* ============================================================================
 * STATE & REFERENSI DOM
 * ============================================================================ */
const state = {
  activeTag: "Semua",
  ascending: true
};

const els = {
  filterBar: document.getElementById("filter-bar"),
  catalogGrid: document.getElementById("catalog-grid"),
  resultCount: document.getElementById("result-count"),
  sortToggle: document.getElementById("sort-toggle"),
  sortLabel: document.getElementById("sort-label"),
  totalKarya: document.getElementById("total-karya")
};

/* ============================================================================
 * UTILITAS
 * ============================================================================ */
function escapeHTML(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getAllTagsWithCount(items) {
  const counts = new Map();
  items.forEach((item) => {
    item.tag.forEach((t) => {
      counts.set(t, (counts.get(t) || 0) + 1);
    });
  });

  // Urutkan tag dari yang paling sering dipakai
  return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
}

function createPlaceholderMarkup(item) {
  const svg = MOTIF_SVG[item.motif] || MOTIF_SVG.logic;
  const primaryTag = item.tag[item.tag.length - 1] || "WEB";

  return `
    <div class="thumb-placeholder" role="img" aria-label="Pratinjau ilustratif untuk ${escapeHTML(item.judul)}">
      <div class="thumb-placeholder__top">
        <span class="thumb-placeholder__code">FIG. ${escapeHTML(item.nomor)}</span>
        <span class="thumb-placeholder__badge">${escapeHTML(primaryTag)}</span>
      </div>
      <div class="thumb-placeholder__art">
        ${svg}
      </div>
      <div class="thumb-placeholder__bottom">
        <span>ARSIP TUGAS ${escapeHTML(item.nomor)}</span>
        <span>SIAP DIISI THUMBNAIL</span>
      </div>
    </div>
  `;
}

/* ============================================================================
 * RENDER FILTER BAR
 * ============================================================================ */
function renderFilters() {
  const tagEntries = getAllTagsWithCount(DAFTAR_TUGAS);
  const allButtons = [
    { name: "Semua", count: DAFTAR_TUGAS.length },
    ...tagEntries.map(([name, count]) => ({ name, count }))
  ];

  els.filterBar.innerHTML = allButtons
    .map(({ name, count }) => {
      const isActive = state.activeTag === name;
      return `
        <button
          type="button"
          class="filter-btn ${isActive ? "is-active" : ""}"
          data-tag="${escapeHTML(name)}"
          aria-pressed="${isActive ? "true" : "false"}"
        >
          ${escapeHTML(name)}<span class="filter-btn__count">${count}</span>
        </button>
      `;
    })
    .join("");
}

/* ============================================================================
 * RENDER KATALOG TUGAS
 * ============================================================================ */
function renderCatalog() {
  const filtered = DAFTAR_TUGAS.filter((item) => {
    if (state.activeTag === "Semua") return true;
    return item.tag.includes(state.activeTag);
  });

  const sorted = [...filtered].sort((a, b) => {
    const numA = parseInt(a.nomor, 10);
    const numB = parseInt(b.nomor, 10);
    return state.ascending ? numA - numB : numB - numA;
  });

  const isFullEditorial = state.activeTag === "Semua" && sorted.length === DAFTAR_TUGAS.length;
  els.catalogGrid.className = `catalog__grid ${
    isFullEditorial ? "catalog__grid--editorial" : "catalog__grid--filtered"
  }`;

  els.resultCount.textContent = `Menampilkan ${sorted.length} dari ${DAFTAR_TUGAS.length} karya`;

  if (sorted.length === 0) {
    els.catalogGrid.innerHTML = `
      <p class="empty-state">Tidak ada tugas dengan tag "${escapeHTML(state.activeTag)}".</p>
    `;
    return;
  }

  els.catalogGrid.innerHTML = sorted
    .map((item, idx) => {
      const isLeadFeature = isFullEditorial && idx === 0;
      const isMidFeature = isFullEditorial && idx === 5;
      const featureClass = isLeadFeature
        ? "work-item--feature"
        : isMidFeature
          ? "work-item--feature work-item--feature-flip"
          : "";

      const hasImage = Boolean(item.gambar && item.gambar.trim() !== "");
      const safeUrl = escapeHTML(item.url);
      const safeTitle = escapeHTML(item.judul);

      const mediaContent = hasImage
        ? `<img
            class="work-item__img"
            src="${escapeHTML(item.gambar)}"
            alt="Cuplikan tampilan website ${safeTitle}"
            loading="lazy"
            decoding="async"
            data-fallback-nomor="${escapeHTML(item.nomor)}"
          >`
        : createPlaceholderMarkup(item);

      const tagsMarkup = item.tag
        .map((t) => `<li class="tag">${escapeHTML(t)}</li>`)
        .join("");

      return `
        <article class="work-item ${featureClass}" aria-labelledby="judul-${escapeHTML(item.nomor)}">
          <div class="work-item__body">
            <div>
              <div class="work-item__head">
                <span class="work-item__num" aria-hidden="true">${escapeHTML(item.nomor)}</span>
                <time class="work-item__date">${escapeHTML(item.tanggal)}</time>
              </div>
              <h2 id="judul-${escapeHTML(item.nomor)}" class="work-item__title">${safeTitle}</h2>
            </div>

            <p class="work-item__desc">${escapeHTML(item.deskripsi)}</p>

            <div class="work-item__foot">
              <ul class="work-item__tags" aria-label="Teknologi yang digunakan">
                ${tagsMarkup}
              </ul>

              <a
                class="work-item__cta"
                href="${safeUrl}"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Buka Website ${safeTitle} di tab baru"
              >
                <span>Buka Website</span>
                <span class="work-item__arrow" aria-hidden="true">↗</span>
              </a>
            </div>
          </div>

          <a
            class="work-item__media"
            href="${safeUrl}"
            target="_blank"
            rel="noopener noreferrer"
            tabindex="-1"
            aria-hidden="true"
          >
            ${mediaContent}
          </a>
        </article>
      `;
    })
    .join("");

  // Fallback otomatis ke placeholder grafis bila file gambar thumbnail belum tersedia/gagal dimuat
  els.catalogGrid.querySelectorAll("img.work-item__img").forEach((img) => {
    img.addEventListener("error", () => {
      const nomor = img.dataset.fallbackNomor;
      const item = DAFTAR_TUGAS.find((d) => d.nomor === nomor);
      if (item && img.parentElement) {
        img.parentElement.innerHTML = createPlaceholderMarkup(item);
      }
    });
  });
}

/* ============================================================================
 * EVENT LISTENERS & INISIALISASI
 * ============================================================================ */
function init() {
  if (els.totalKarya) {
    els.totalKarya.textContent = String(DAFTAR_TUGAS.length).padStart(2, "0");
  }

  renderFilters();
  renderCatalog();

  els.filterBar.addEventListener("click", (event) => {
    const btn = event.target.closest(".filter-btn");
    if (!btn) return;

    const selectedTag = btn.dataset.tag;
    if (selectedTag === state.activeTag) return;

    state.activeTag = selectedTag;
    renderFilters();
    renderCatalog();
  });

  els.sortToggle.addEventListener("click", () => {
    state.ascending = !state.ascending;
    els.sortToggle.setAttribute("aria-pressed", String(!state.ascending));
    els.sortLabel.textContent = state.ascending ? "01 → 10" : "10 → 01";
    renderCatalog();
  });
}

document.addEventListener("DOMContentLoaded", init);
