const SERVERS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
];

async function getLocation(city) {
  const url =
    "https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=pk&q=" +
    encodeURIComponent(city);

  let places;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error();
    places = await res.json();
  } catch {
    throw new Error("Could not find location. Please try again.");
  }

  if (places.length === 0) {
    throw new Error("City not found. Check the spelling.");
  }

  return { lat: Number(places[0].lat), lon: Number(places[0].lon) };
}

async function fetchFromServers(query) {
  for (const server of SERVERS) {
    try {
      const res = await fetch(`${server}?data=${encodeURIComponent(query)}`, {
        signal: AbortSignal.timeout(30000),
      });
      if (!res.ok) continue;

      const data = await res.json();
      if (!data.remark) return data;
    } catch {
      // try the next server
    }
  }

  throw new Error("Server is busy. Please try again in a minute.");
}

async function fetchHotels(lat, lon, radius) {
  const query = `[out:json][timeout:25];
    nwr["tourism"~"^(hotel|guest_house)$"](around:${radius},${lat},${lon});
    out center;`;

  const data = await fetchFromServers(query);

  return data.elements
    .filter((el) => el.tags?.name)
    .map((el) => {
      const t = el.tags;

      return {
        id: `${el.type}-${el.id}`,
        name: t.name,
        type: t.tourism === "guest_house" ? "Guest House" : "Hotel",
        stars: t.stars || null,
        phone: t.phone || t["contact:phone"] || null,
        email: t.email || t["contact:email"] || null,
        website: t.website || t["contact:website"] || null,
        address:
          t["addr:full"] ||
          [t["addr:housenumber"], t["addr:street"], t["addr:city"]]
            .filter(Boolean)
            .join(", ") ||
          null,
        rooms: t.rooms || null,
        wifi: t.internet_access || null,
        lat: el.lat ?? el.center?.lat,
        lon: el.lon ?? el.center?.lon,
      };
    })
}

export async function getHotels(city) {
  const { lat, lon } = await getLocation(city);
  return fetchHotels(lat, lon, 15000);
}

export async function getNearbyHotels(lat, lon) {
  const hotels = await fetchHotels(lat, lon, 10000);
  const scale = Math.cos((lat * Math.PI) / 180);
  const distance = (h) => Math.hypot(h.lat - lat, (h.lon - lon) * scale);

  return hotels.sort((a, b) => distance(a) - distance(b));
}