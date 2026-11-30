import { useEffect, useState } from "react";
import SearchBar from "./components/SearchBar";
import HotelCard from "./components/HotelCard";
import { getHotels, getNearbyHotels } from "./services/hotelApi";

const PAGE_SIZE = 12;

function loadFavorites() {
  try {
    return JSON.parse(localStorage.getItem("favorites")) || [];
  } catch {
    return [];
  }
}

function getPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Location is not supported in this browser"));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      resolve,
      () => reject(new Error("Could not get location. Check permission.")),
      { timeout: 10000 }
    );
  });
}

function App() {
  const [city, setCity] = useState("");
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [starFilter, setStarFilter] = useState("all");
  const [nameFilter, setNameFilter] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [favorites, setFavorites] = useState(loadFavorites);
  const [showFavorites, setShowFavorites] = useState(false);

  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(favorites));
  }, [favorites]);

  function toggleFavorite(hotel) {
    setFavorites((current) =>
      current.some((f) => f.id === hotel.id)
        ? current.filter((f) => f.id !== hotel.id)
        : [...current, { ...hotel, city: hotel.city || city }]
    );
  }

  async function runSearch(label, fetcher) {
    if (loading) return;

    setShowFavorites(false);
    setCity(label);
    setHotels([]);
    setError("");
    setStarFilter("all");
    setNameFilter("");
    setVisibleCount(PAGE_SIZE);
    setLoading(true);

    try {
      setHotels(await fetcher());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleSearch(selectedCity) {
    runSearch(selectedCity, () => getHotels(selectedCity));
  }

  function handleNearMe() {
    runSearch("Near Me", async () => {
      const { coords } = await getPosition();
      return getNearbyHotels(coords.latitude, coords.longitude);
    });
  }

  const filteredHotels = hotels.filter((hotel) => {
    const matchesName = hotel.name
      .toLowerCase()
      .includes(nameFilter.trim().toLowerCase());

    if (!matchesName) return false;
    if (starFilter === "all") return true;
    if (starFilter === "none") return !hotel.stars;
    return parseInt(hotel.stars, 10) === Number(starFilter);
  });

  const visibleHotels = showFavorites
    ? favorites
    : filteredHotels.slice(0, visibleCount);

  let title = "";
  if (showFavorites) title = "Saved hotels";
  else if (city === "Near Me") title = "Hotels near you";
  else if (city) title = `Hotels in ${city}`;

  return (
    <>
      <nav className="navbar">
        <span className="logo">
          HotelFinder<span>.pk</span>
        </span>
        <div className="nav-links">
          <button
            type="button"
            className={showFavorites ? "" : "active"}
            onClick={() => setShowFavorites(false)}
          >
            Search
          </button>
          <button type="button" onClick={handleNearMe}>
            Near Me
          </button>
          <button
            type="button"
            className={showFavorites ? "active" : ""}
            onClick={() => setShowFavorites(true)}
          >
            Favorites ({favorites.length})
          </button>
        </div>
      </nav>

      <header className="hero">
        <div className="container">
          <h1>Find hotels across Pakistan</h1>
          <p>Search hotels and guest houses by city</p>
        </div>
      </header>

      <main className="container">
        <SearchBar onSearch={handleSearch} />

        <div className="toolbar">
          <h2>{title}</h2>

          {!showFavorites && hotels.length > 0 && (
            <div className="filters">
              <input
                type="text"
                placeholder="Search by name"
                aria-label="Search hotel by name"
                value={nameFilter}
                onChange={(e) => {
                  setNameFilter(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
              />
              <select
                aria-label="Filter by rating"
                value={starFilter}
                onChange={(e) => {
                  setStarFilter(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
              >
                <option value="all">All ratings</option>
                <option value="5">5-star</option>
                <option value="4">4-star</option>
                <option value="3">3-star</option>
                <option value="2">2-star</option>
                <option value="1">1-star</option>
                <option value="none">Not rated</option>
              </select>
              <span>{filteredHotels.length} results</span>
            </div>
          )}
        </div>

        {!showFavorites && (
          <>
            {loading && <p className="message">Loading hotels...</p>}
            {error && <p className="message">{error}</p>}
            {city && !loading && !error && filteredHotels.length === 0 && (
              <p className="message">No hotels found</p>
            )}
          </>
        )}

        {showFavorites && favorites.length === 0 && (
          <p className="message">You have no saved hotels yet</p>
        )}

        <div className="hotel-grid">
          {visibleHotels.map((hotel) => {
            const hotelCity = hotel.city || city;

            return (
              <HotelCard
                key={hotel.id}
                hotel={hotel}
                city={hotelCity === "Near Me" ? "" : hotelCity}
                isFavorite={favorites.some((f) => f.id === hotel.id)}
                onToggleFavorite={toggleFavorite}
              />
            );
          })}
        </div>

        {!showFavorites && visibleCount < filteredHotels.length && (
          <button
            type="button"
            className="btn load-more"
            onClick={() => setVisibleCount(visibleCount + PAGE_SIZE)}
          >
            Load more
          </button>
        )}
      </main>

      <footer>Data © OpenStreetMap contributors</footer>
    </>
  );
}

export default App;