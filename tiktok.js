const cheerio = require("cheerio");

const HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0.0.0 Safari/537.36",
  "Accept": "text/html,application/xhtml+xml"
};

function findUserModule(value) {
  if (!value || typeof value !== "object") return null;
  if (value.userInfo?.user) return value.userInfo;
  for (const child of Object.values(value)) {
    const found = findUserModule(child);
    if (found) return found;
  }
  return null;
}

async function lookupProfile(username) {
  const url = `https://www.tiktok.com/@${encodeURIComponent(username)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12_000);
  let response;
  try {
    response = await fetch(url, { headers: HEADERS, signal: controller.signal, redirect: "follow" });
  } catch (e) {
    const err = new Error("Falha de conexão com o TikTok. Verifique sua internet e tente novamente.");
    err.status = 502; err.publicMessage = err.message; throw err;
  } finally {
    clearTimeout(timer);
  }

  if (response.status === 404) {
    const err = new Error("Perfil não encontrado ou indisponível publicamente.");
    err.status = 404; err.publicMessage = err.message; throw err;
  }
  if (!response.ok) {
    const err = new Error("O TikTok não liberou a consulta neste momento (HTTP " + response.status + ").");
    err.status = 502; err.publicMessage = err.message; throw err;
  }

  const html = await response.text();
  const $ = cheerio.load(html);
  let data = null;
  const scripts = [
    $("#__UNIVERSAL_DATA_FOR_REHYDRATION__").html(),
    $("#SIGI_STATE").html()
  ].filter(Boolean);

  for (const raw of scripts) {
    try {
      const parsed = JSON.parse(raw);
      data = findUserModule(parsed) || parsed;
      if (data?.user) break;
    } catch {}
  }

  if (!data?.user) {
    const err = new Error("Não foi possível ler os dados públicos. O TikTok pode ter alterado a página, aplicado uma restrição ou exigido verificação.");
    err.status = 502; err.publicMessage = err.message; throw err;
  }

  const u = data.user || {};
  const s = data.stats || {};
  const sec = data.user?.secUid;
  const profile = {
    username: u.uniqueId || username,
    nickname: u.nickname || "",
    bio: u.signature || "",
    avatar: u.avatarLarger || u.avatarMedium || u.avatarThumb || "",
    verified: Boolean(u.verified),
    privateAccount: Boolean(u.privateAccount),
    region: u.region || null,
    language: u.language || null,
    followers: Number.isFinite(Number(s.followerCount)) ? Number(s.followerCount) : null,
    following: Number.isFinite(Number(s.followingCount)) ? Number(s.followingCount) : null,
    likes: Number.isFinite(Number(s.heartCount ?? s.heart)) ? Number(s.heartCount ?? s.heart) : null,
    videos: Number.isFinite(Number(s.videoCount)) ? Number(s.videoCount) : null,
    profileUrl: `https://www.tiktok.com/@${encodeURIComponent(u.uniqueId || username)}`,
    secUidAvailable: Boolean(sec),
    source: "Página pública do TikTok"
  };
  return profile;
}

module.exports = { lookupProfile };
