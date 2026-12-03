const SESSION_KEY = "masjid_darussalam_admin_logged_in";
const GH_CFG_KEY = "masjid_darussalam_github_cfg_v1";

const TEMA_PRESET = {
  zamrud_emas: {
    nama: "Zamrud & Emas",
    primary: "#0c3525",
    secondary: "#15523a",
    accent: "#b88b1e",
    bg: "#f5f6f4",
    surface: "#ffffff",
    text: "#18201c",
    banner_start: "#081c14",
    banner_mid: "#0c3525",
    banner_end: "#17523b",
    banner_accent: "#d4a632",
    banner_text: "#ffffff"
  },
  safir_emas: {
    nama: "Biru Safir & Emas",
    primary: "#102b46",
    secondary: "#194570",
    accent: "#c49423",
    bg: "#f4f6f8",
    surface: "#ffffff",
    text: "#15212d",
    banner_start: "#091827",
    banner_mid: "#102b46",
    banner_end: "#1d4f7d",
    banner_accent: "#e0b341",
    banner_text: "#ffffff"
  },
  zaitun_hangat: {
    nama: "Zaitun & Krem",
    primary: "#243e29",
    secondary: "#375c3e",
    accent: "#b88928",
    bg: "#f7f6f1",
    surface: "#ffffff",
    text: "#1b241c",
    banner_start: "#142417",
    banner_mid: "#243e29",
    banner_end: "#3d6645",
    banner_accent: "#dfb44b",
    banner_text: "#ffffff"
  }
};

const defaultState = {
  tema: {
    preset: "zamrud_emas",
    primary: "#0c3525",
    secondary: "#15523a",
    accent: "#b88b1e",
    bg: "#f5f6f4",
    surface: "#ffffff",
    text: "#18201c",
    banner_start: "#081c14",
    banner_mid: "#0c3525",
    banner_end: "#17523b",
    banner_accent: "#d4a632",
    banner_text: "#ffffff"
  },
  profil: {
    nama_masjid: "MASJID DARUSSALAM",
    sub_nama_masjid: "AL-AMIN",
    kicker_hero: "DEWAN KEMAKMURAN MASJID",
    tagline: "Informasi peribadatan, kajian rutin, kegiatan jamaah, dan laporan kas Masjid Darussalam Al-Amin.",
    sambutan: "Assalamu'alaikum Warahmatullahi Wabarakatuh. Portal ini dikelola oleh pengurus DKM Masjid Darussalam Al-Amin untuk memudahkan jamaah mengakses jadwal kegiatan, warta pengumuman, dokumentasi, serta catatan keuangan kas masjid secara terbuka.",
    profil_singkat: "Masjid Darussalam Al-Amin melayani ibadah harian dan Jumat, pembinaan kajian keislaman, kegiatan sosial warga, serta pengelolaan dana infaq, sedekah, dan operasional masjid.",
    foto_hero: "",
    logo: "",
    alamat: "Jl. Darussalam Al-Amin, Lingkungan Masjid Darussalam Al-Amin",
    telepon: "+62 812-0000-0000",
    email: "sekretariat@masjiddarussalam-alamin.or.id",
    maps_embed_url: "https://maps.google.com/maps?q=Masjid%20Darussalam%20Al-Amin&t=&z=16&ie=UTF8&iwloc=&output=embed",
    maps_link_url: "https://www.google.com/maps/search/?api=1&query=Masjid+Darussalam+Al-Amin",
    catatan_footer: "Portal informasi dan pengelolaan administrasi DKM Masjid Darussalam Al-Amin.",
    hak_cipta_footer: "© 2026 DKM Masjid Darussalam Al-Amin."
  },
  berita: [],
  agenda: [],
  galeri: [],
  keuangan: []
};

function normalizeState(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  return {
    tema: { ...defaultState.tema, ...(src.tema || {}) },
    profil: { ...defaultState.profil, ...(src.profil || {}) },
    berita: Array.isArray(src.berita) ? src.berita : [],
    agenda: Array.isArray(src.agenda) ? src.agenda : [],
    galeri: Array.isArray(src.galeri) ? src.galeri : [],
    keuangan: Array.isArray(src.keuangan) ? src.keuangan : []
  };
}

function getGithubConfig() {
  try {
    const raw = localStorage.getItem(GH_CFG_KEY);
    if (!raw) return { owner: "", repo: "", branch: "main", token: "" };
    const p = JSON.parse(raw);
    return {
      owner: (p.owner || "").trim(),
      repo: (p.repo || "").trim(),
      branch: (p.branch || "main").trim() || "main",
      token: (p.token || "").trim()
    };
  } catch (e) {
    return { owner: "", repo: "", branch: "main", token: "" };
  }
}

function saveGithubConfig(cfg) {
  const clean = {
    owner: (cfg.owner || "").trim(),
    repo: (cfg.repo || "").trim(),
    branch: (cfg.branch || "main").trim() || "main",
    token: (cfg.token || "").trim()
  };
  localStorage.setItem(GH_CFG_KEY, JSON.stringify(clean));
  return clean;
}

// Otomatis membaca data langsung dari file data/portal.json di website GitHub/Vercel Anda (tanpa perlu konfigurasi apa pun untuk pengunjung!)
async function loadPortalData() {
  try {
    const res = await fetch("data/portal.json?v=" + Date.now(), { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      return normalizeState(json);
    }
  } catch (e) {}
  return normalizeState(defaultState);
}

// Simpan perubahan dari Dashboard langsung ke file data/portal.json di GitHub repo Anda
async function savePortalDataToGithub(stateObj) {
  const cfg = getGithubConfig();
  if (!cfg.owner || !cfg.repo || !cfg.token) {
    alert("Isi dulu pengaturan GitHub (Username, Nama Repo, dan Token) di tab 'Hubungkan GitHub' agar perubahan langsung tersimpan ke website online.");
    return false;
  }

  const apiUrl = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/data/portal.json`;
  let sha = undefined;

  try {
    const checkRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(cfg.branch)}`, {
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        Accept: "application/vnd.github+json"
      }
    });
    if (checkRes.ok) {
      const existing = await checkRes.json();
      sha = existing.sha;
    }

    const jsonText = JSON.stringify(normalizeState(stateObj), null, 2);
    const bytes = new TextEncoder().encode(jsonText);
    let binStr = "";
    bytes.forEach((b) => { binStr += String.fromCharCode(b); });
    const base64Content = btoa(binStr);

    const bodyPayload = {
      message: "Update data portal Masjid Darussalam Al-Amin",
      content: base64Content,
      branch: cfg.branch
    };
    if (sha) bodyPayload.sha = sha;

    const putRes = await fetch(apiUrl, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json"
      },
      body: JSON.stringify(bodyPayload)
    });

    if (!putRes.ok) {
      const errData = await putRes.json().catch(() => ({}));
      alert("Gagal menyimpan ke GitHub: " + (errData.message || putRes.status));
      return false;
    }
    return true;
  } catch (err) {
    alert("Gagal terhubung ke GitHub: " + (err.message || err));
    return false;
  }
}

function applyTheme(temaObj) {
  const t = { ...defaultState.tema, ...(temaObj || {}) };
  const root = document.documentElement;
  root.style.setProperty("--hijau-tua", t.primary);
  root.style.setProperty("--hijau-sedang", t.secondary);
  root.style.setProperty("--emas", t.accent);
  root.style.setProperty("--emas-terang", t.banner_accent || t.accent);
  root.style.setProperty("--latar", t.bg);
  root.style.setProperty("--putih", t.surface);
  root.style.setProperty("--teks", t.text);
  root.style.setProperty("--banner-mulai", t.banner_start);
  root.style.setProperty("--banner-tengah", t.banner_mid);
  root.style.setProperty("--banner-akhir", t.banner_end);
  root.style.setProperty("--banner-aksen", t.banner_accent);
  root.style.setProperty("--banner-teks", t.banner_text);
}

function applyHeroBanner(profil, temaObj) {
  const heroEl = document.getElementById("beranda");
  if (!heroEl) return;
  const t = { ...defaultState.tema, ...(temaObj || {}) };
  if (profil && profil.foto_hero) {
    heroEl.style.backgroundImage = `linear-gradient(180deg, ${t.banner_start}c2 0%, ${t.banner_mid}d9 55%, ${t.banner_start}ec 100%), url("${profil.foto_hero}")`;
  } else {
    heroEl.style.backgroundImage = `linear-gradient(135deg, ${t.banner_start} 0%, ${t.banner_mid} 55%, ${t.banner_end} 100%)`;
  }
}

function resolveMapsEmbedUrl(profil) {
  const raw = (profil.maps_embed_url || "").trim();
  if (raw) {
    const match = raw.match(/src=["']([^"']+)["']/i);
    if (match && match[1]) return match[1];
    if (raw.startsWith("http") && (raw.includes("output=embed") || raw.includes("/maps/embed"))) return raw;
  }
  return "https://maps.google.com/maps?q=" + encodeURIComponent(profil.alamat || "Masjid Darussalam Al-Amin") + "&t=&z=16&ie=UTF8&iwloc=&output=embed";
}

function resolveMapsLinkUrl(profil) {
  const link = (profil.maps_link_url || "").trim();
  if (link && link.startsWith("http")) return link;
  return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(profil.alamat || "Masjid Darussalam Al-Amin");
}

function formatRupiah(angka) {
  return "Rp " + (Number(angka) || 0).toLocaleString("id-ID");
}

function formatTanggal(isoStr) {
  if (!isoStr) return "-";
  const d = new Date(isoStr);
  return isNaN(d.getTime()) ? isoStr : d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
}

function formatTanggalWaktu(isoStr) {
  if (!isoStr) return "-";
  const d = new Date(isoStr);
  return isNaN(d.getTime()) ? isoStr : d.toLocaleString("id-ID", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function readFileAsData(fileInput) {
  return new Promise((resolve) => {
    const file = fileInput && fileInput.files && fileInput.files[0];
    if (!file) return resolve(null);
    const reader = new FileReader();
    reader.onload = () => resolve({ name: file.name, type: file.type || "", dataUrl: reader.result || "" });
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

function isPdfLampiran(item) {
  if (!item || !item.lampiran_url) return false;
  const mime = (item.lampiran_tipe || "").toLowerCase();
  const nama = (item.lampiran_nama || "").toLowerCase();
  return mime.includes("pdf") || nama.endsWith(".pdf") || item.lampiran_url.startsWith("data:application/pdf");
}

function escapeHTML(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
