import { useRef } from "react";

function HotelCard({ hotel, city, isFavorite, onToggleFavorite }) {
  const dialogRef = useRef(null);
  const mapLink = `https://www.openstreetmap.org/?mlat=${hotel.lat}&mlon=${hotel.lon}#map=17/${hotel.lat}/${hotel.lon}`;
  const photoLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${hotel.name} ${city} Pakistan`
  )}`;

  const phone = hotel.phone?.split(/[;,]/)[0].replace(/[^\d+]/g, "");
  const mobile = phone?.match(/^(?:\+92|0092|92|0)(3\d{9})$/)?.[1];
  const rating = hotel.stars ? `${hotel.stars}-star` : "Not rated";

  const details = [
    ["Type", hotel.type],
    ["Rating", rating],
    ["Address", hotel.address],
    ["Phone", hotel.phone],
    ["Email", hotel.email],
    ["Rooms", hotel.rooms],
    ["Internet", hotel.wifi],
  ];

  return (
    <article className="hotel-card">
      <div className="card-top">
        <span className="type">{hotel.type || "Hotel"}</span>
        <span className="badge">{rating}</span>
      </div>

      <h3>{hotel.name}</h3>
      <p>{hotel.address || (city ? `${city}, Pakistan` : "Pakistan")}</p>

      <div className="card-actions">
        <button
          type="button"
          className="btn"
          onClick={() => dialogRef.current.showModal()}
        >
          View details
        </button>
        <div className="row">
          {phone && (
            <a className="btn-outline" href={`tel:${phone}`}>
              Call
            </a>
          )}
          <a
            className="btn-outline"
            href={mapLink}
            target="_blank"
            rel="noreferrer"
          >
            Map
          </a>
          <button
            type="button"
            className={isFavorite ? "btn-outline saved" : "btn-outline"}
            onClick={() => onToggleFavorite(hotel)}
          >
            {isFavorite ? "Saved" : "Save"}
          </button>
        </div>
      </div>

      <dialog ref={dialogRef} className="details">
        <h2>{hotel.name}</h2>

        <ul>
          {details.map(([label, value]) => (
            <li key={label}>
              <strong>{label}</strong>
              <span>{value || "Not available"}</span>
            </li>
          ))}
        </ul>

        <div className="row">
          <a
            className="btn-outline"
            href={photoLink}
            target="_blank"
            rel="noreferrer"
          >
            Photos
          </a>
          {mobile && (
            <a
              className="btn-outline"
              href={`https://wa.me/92${mobile}`}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp
            </a>
          )}
          {hotel.website?.startsWith("http") && (
            <a
              className="btn-outline"
              href={hotel.website}
              target="_blank"
              rel="noreferrer"
            >
              Website
            </a>
          )}
        </div>

        <button
          type="button"
          className="btn"
          onClick={() => dialogRef.current.close()}
        >
          Close
        </button>
      </dialog>
    </article>
  );
}

export default HotelCard;