async function getLocation(city) {
  const url =
    "https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=pk&q=" +
    encodeURIComponent(city);

  const res = await fetch(url);

  if (!res.ok) {
    throw new Error("Location load nahi hui, thori dair baad try karein");
  }

  const places = await res.json();

  if (places.length === 0) {
    throw new Error("Shehar nahi mila, spelling check karein");
  }

  return { lat: places[0].lat, lon: places[0].lon };
}

async function fetchHotels(lat, lon, radius) {
  const query = `[out:json][timeout:25];
    nwr["tourism"~"^(hotel|guest_house)$"](around:${radius},${lat},${lon});
    out center;`;

  const url =
    "https://overpass-api.de/api/interpreter?data=" +
    encodeURIComponent(query);

  const res = await fetch(url);

  if (!res.ok) {
    throw new Error("Hotels load nahi hue, thori dair baad try karein");
  }

  const data = await res.json();

  if (data.remark) {
    throw new Error("Server busy hai, thori dair baad try karein");
  }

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
    });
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