import { useState } from "react";

function SearchBar({ onSearch }) {
  const [city, setCity] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (city.trim()) onSearch(city.trim());
  }

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <label>
        <span>Destination</span>
        <input
          type="text"
          placeholder="Enter city, e.g. Murree"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
      </label>
      <button type="submit" className="btn">
        Search hotels
      </button>
    </form>
  );
}

export default SearchBar;