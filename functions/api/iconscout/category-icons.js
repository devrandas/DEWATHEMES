const CATEGORY_SEARCHES = {
  ALL: "gamepad",
  "New Games": "level up gaming",
  "Adventure Games": "adventure videogame treasure map",
  "Action Games": "sword gaming",
  "Casual Games": "dice gaming",
  "Logical Games": "brain",
  "Puzzle Games": "puzzle piece",
  "Shooter Games": "target crosshair"
};

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
      "X-Content-Type-Options": "nosniff",
      ...extraHeaders
    }
  });
}

function getItems(payload) {
  const candidates = [
    payload?.response?.items?.data,
    payload?.response?.items,
    payload?.data,
    payload?.items
  ];
  return candidates.find(Array.isArray) || [];
}

function getImage(item) {
  const urls = item?.urls || {};
  return urls.png_512 || urls.png_256 || urls.png || item?.image ||
    item?.preview_url || item?.preview?.url || item?.thumbnail || null;
}

export async function onRequestGet({ request, env }) {
  if (!env.ICONSCOUT_CLIENT_ID) {
    return json({ error: "IconScout Client ID is not configured." }, 503);
  }

  const cache = caches.default;
  const cacheKey = new Request(new URL("/api/iconscout/category-icons", request.url).toString(), { method: "GET" });
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  const headers = { "Client-ID": env.ICONSCOUT_CLIENT_ID, "Accept": "application/json" };
  const entries = await Promise.all(Object.entries(CATEGORY_SEARCHES).map(async ([category, query]) => {
    const params = new URLSearchParams({
      query,
      asset: "3d",
      price: "free",
      sort: "popular",
      "formats[]": "png"
    });
    const apiResponse = await fetch("https://api.iconscout.com/v3/search?" + params.toString(), {
      headers,
      cf: { cacheTtl: 86400, cacheEverything: true }
    });
    if (!apiResponse.ok) return [category, null];
    const payload = await apiResponse.json();
    const item = getItems(payload).find(candidate => candidate && candidate.is_premium === false && getImage(candidate));
    if (!item) return [category, null];
    const image = getImage(item);
    let parsed;
    try { parsed = new URL(image); } catch (_) { return [category, null]; }
    if (parsed.protocol !== "https:" || !parsed.hostname.endsWith("iconscout.com")) return [category, null];
    return [category, {
      name: String(item.name || query).slice(0, 90),
      image: parsed.href,
      page: typeof item.url === "string" && item.url.startsWith("https://iconscout.com/") ? item.url : "https://iconscout.com/free-3d-icons"
    }];
  }));

  const icons = Object.fromEntries(entries.filter(([, value]) => value));
  const result = json({ source: "IconScout", freeOnly: true, icons });
  await cache.put(cacheKey, result.clone());
  return result;
}
