// frontend/src/components/EquipmentCard/EquipmentCard.js
import React from "react";
import { Link } from "react-router-dom";
import "./EquipmentCard.css";

const equipmentIcons = {
  tractor: "🚜",
  harvester: "🌾",
  cultivator: "⚙️",
  sprayer: "💧"
};

const EquipmentCard = ({ equipment }) => {
  if (!equipment) return null;

  const {
    id,
    name = "Unknown Equipment",
    type = "tractor",
    base_price = 0,
    speed_per_acre = 0,
    owner_name = "Unknown Owner",
    distance,
    total_bookings = 0,
    image_url
  } = equipment;

  return (
    <div className="equipment-card">

      {/* IMAGE SECTION */}
      <div className="equipment-image">
        {image_url ? (
          <img src={image_url} alt={name} />
        ) : (
          <div className="equipment-icon">
            {equipmentIcons[type] || "🚜"}
          </div>
        )}

        <span className="equipment-type-badge">
          {type}
        </span>
      </div>

      {/* CONTENT */}
      <div className="equipment-content">

        <h3 className="equipment-name">{name}</h3>

        <p className="equipment-owner">
          by {owner_name}
        </p>

        {/* STATS */}
        <div className="equipment-stats">

          <div className="stat">
            <span className="stat-label">Base Price</span>
            <span className="stat-value">
              ₹{Number(base_price).toFixed(0)}/hr
            </span>
          </div>

          <div className="stat">
            <span className="stat-label">Speed</span>
            <span className="stat-value">
              {Number(speed_per_acre).toFixed(1)} acres/hr
            </span>
          </div>

        </div>

        {/* DISTANCE */}
        {distance !== undefined && distance !== null && (
          <p className="equipment-distance">
            📍 {Number(distance).toFixed(1)} km away
          </p>
        )}

        {/* FOOTER */}
        <div className="equipment-footer">

          <span className="booking-count">
            {total_bookings} bookings
          </span>

          <Link
            to={`/equipment/${id}`}
            className="btn btn-primary btn-sm"
          >
            View Details
          </Link>

        </div>
      </div>
    </div>
  );
};

export default EquipmentCard;