
import React, { useState, useEffect, useCallback } from "react";
import EquipmentCard from "../../components/EquipmentCard/EquipmentCard";
import EquipmentMap from "../../components/Map/EquipmentMap";
import { equipmentAPI } from "../../services/api";
import "./EquipmentList.css";

const EquipmentList = () => {
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);

  // GRID OR MAP VIEW
  const [viewMode, setViewMode] = useState("grid");

  // FILTERS
  const [filters, setFilters] = useState({
    type: "",
    radius: 50,
  });

  // USER LOCATION FROM MAP SEARCH
  const [userLocation, setUserLocation] = useState(null);

  // =========================
  // FETCH EQUIPMENT
  // =========================
  const fetchEquipment = useCallback(async () => {
    setLoading(true);

    try {
      const params = {
        type: filters.type || undefined,

        ...(userLocation && {
          lat: userLocation.lat,
          lng: userLocation.lng,
          radius: filters.radius,
        }),
      };

      const response = await equipmentAPI.getAll(params);

      setEquipment(response.data.data || []);
    } catch (error) {
      console.error("Failed to fetch equipment:", error);
      setEquipment([]);
    } finally {
      setLoading(false);
    }
  }, [filters, userLocation]);

  // FETCH WHEN FILTERS CHANGE
  useEffect(() => {
    fetchEquipment();
  }, [fetchEquipment]);

  // =========================
  // FILTER CHANGE
  // =========================
  const handleFilterChange = (e) => {
    const { name, value } = e.target;

    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =========================
  // LOCATION SELECTED FROM MAP
  // =========================
  const handleLocationSelect = (coords) => {
    setUserLocation(coords);

    console.log("Selected Location:", coords);
  };

  return (
    <div className="equipment-list-page">
      <div className="container">

        {/* PAGE HEADER */}
        <header className="page-header">
          <h1>Available Equipment</h1>
          <p>
            Find and book agricultural equipment near your village
          </p>
        </header>

        {/* FILTER BAR */}
        <div className="filters-bar">

          {/* LEFT FILTERS */}
          <div className="filter-group">

            {/* EQUIPMENT TYPE */}
            <select
              name="type"
              value={filters.type}
              onChange={handleFilterChange}
              className="form-control"
            >
              <option value="">All Equipment</option>
              <option value="tractor">Tractors</option>
              <option value="harvester">Harvesters</option>
            </select>

            {/* RADIUS */}
            <select
              name="radius"
              value={filters.radius}
              onChange={handleFilterChange}
              className="form-control"
            >
              <option value="10">Within 10 KM</option>
              <option value="25">Within 25 KM</option>
              <option value="50">Within 50 KM</option>
              <option value="100">Within 100 KM</option>
            </select>

          </div>

          {/* VIEW TOGGLE */}
          <div className="view-toggle">

            <button
              className={`toggle-btn ${
                viewMode === "grid" ? "active" : ""
              }`}
              onClick={() => setViewMode("grid")}
            >
              Grid View
            </button>

            <button
              className={`toggle-btn ${
                viewMode === "map" ? "active" : ""
              }`}
              onClick={() => setViewMode("map")}
            >
              Map View
            </button>

          </div>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="loading-container">
            <div className="spinner"></div>
          </div>
        ) : viewMode === "grid" ? (
          <>
            {/* RESULTS */}
            <p className="results-count">
              {equipment.length} equipment found
            </p>

            {/* GRID */}
            <div className="equipment-grid">
              {equipment.map((eq) => (
                <EquipmentCard
                  key={eq.id}
                  equipment={eq}
                />
              ))}
            </div>

            {/* NO RESULTS */}
            {equipment.length === 0 && (
              <div className="no-results">
                <p>
                  No equipment found for selected location.
                </p>
              </div>
            )}
          </>
        ) : (
          <EquipmentMap
            equipment={equipment}
            userLocation={userLocation}
            onLocationSelect={handleLocationSelect}
          />
        )}
      </div>
    </div>
  );
};

export default EquipmentList;

