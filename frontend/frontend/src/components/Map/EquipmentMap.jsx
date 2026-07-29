// src/components/Map/EquipmentMap.jsx

import React, {
  useState,
  useMemo,
} from "react";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents,
  FeatureGroup,
} from "react-leaflet";

import { EditControl } from "react-leaflet-draw";

import * as turf from "@turf/turf";

import "leaflet/dist/leaflet.css";
import "leaflet-draw/dist/leaflet.draw.css";

import L from "leaflet";

import { Link } from "react-router-dom";

import "./EquipmentMap.css";

import LocationSelector from "../LocationSelector";

// =========================
// FIX LEAFLET ICON
// =========================

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",

  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",

  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// =========================
// MAP CLICK HANDLER
// =========================

const LocationSelectorMap = ({
  onLocationSelect,
}) => {

  useMapEvents({

    click(e) {

      if (onLocationSelect) {

        onLocationSelect({
          lat: e.latlng.lat,
          lng: e.latlng.lng,
        });

      }

    },

  });

  return null;
};

// =========================
// MAIN COMPONENT
// =========================

const EquipmentMap = ({
  equipment = [],
  userLocation,
  onLocationSelect,
}) => {

  // =========================
  // STATES
  // =========================

  const [selectedState,
    setSelectedState] =
    useState("");

  const [selectedDistrict,
    setSelectedDistrict] =
    useState("");

  const [selectedMandal,
    setSelectedMandal] =
    useState("");

  const [selectedVillage,
    setSelectedVillage] =
    useState("");

  const [searchedLocation,
    setSearchedLocation] =
    useState(null);

  const [farmArea,
    setFarmArea] =
    useState(null);

  // =========================
  // MAP CENTER
  // =========================

  const mapCenter = useMemo(() => {

    if (searchedLocation) {

      return [
        searchedLocation.lat,
        searchedLocation.lng,
      ];

    }

    if (userLocation) {

      return [
        userLocation.lat,
        userLocation.lng,
      ];

    }

    return [20.5937, 78.9629];

  }, [searchedLocation, userLocation]);

  // =========================
  // SEARCH LOCATION
  // =========================

  const handleLocationSearch =
    async () => {

    if (
      !selectedState ||
      !selectedDistrict ||
      !selectedMandal ||
      !selectedVillage
    ) {

      alert(
        "Please select all fields"
      );

      return;
    }

    const fullLocation = `
      ${selectedVillage},
      ${selectedMandal},
      ${selectedDistrict},
      ${selectedState},
      India
    `.trim();

    try {

      const response =
        await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(fullLocation)}`
        );

      const data =
        await response.json();

      if (data.length > 0) {

        const coords = {

          lat: parseFloat(
            data[0].lat
          ),

          lng: parseFloat(
            data[0].lon
          ),

        };

        setSearchedLocation(
          coords
        );

        if (onLocationSelect) {

          onLocationSelect(
            coords
          );

        }

      } else {

        alert(
          "Location not found"
        );

      }

    } catch (error) {

      console.log(
        "Location Search Error:",
        error
      );

      alert(
        "Unable to fetch location"
      );

    }

  };

  // =========================
  // DRAW FARM
  // =========================

  const onCreated = (e) => {

    const layer = e.layer;

    if (
      e.layerType === "polygon"
    ) {

      const latlngs =
        layer.getLatLngs()[0];

      const coordinates =
        latlngs.map(
          (point) => [
            point.lng,
            point.lat,
          ]
        );

      coordinates.push(
        coordinates[0]
      );

      const polygon =
        turf.polygon([
          coordinates,
        ]);

      const area =
        turf.area(
          polygon
        );

      const acres =
        area * 0.000247105;

      const finalArea =
        acres.toFixed(2);

      setFarmArea(
        finalArea
      );

      localStorage.setItem(
        "farmArea",
        finalArea
      );

      alert(
        `Farm Area: ${finalArea} Acres`
      );

    }

  };

  return (

    <div className="equipment-map">

      {/* LOCATION SELECTOR */}

      <LocationSelector

        selectedState={
          selectedState
        }

        setSelectedState={
          setSelectedState
        }

        selectedDistrict={
          selectedDistrict
        }

        setSelectedDistrict={
          setSelectedDistrict
        }

        selectedMandal={
          selectedMandal
        }

        setSelectedMandal={
          setSelectedMandal
        }
    
        selectedVillage={
          selectedVillage
        }
  
        setSelectedVillage={
          setSelectedVillage
        }
      />

      {/* SEARCH BUTTON */}

      <div className="search-btn-container">

        <button
          type="button"
          className="location-search-btn"
          onClick={
            handleLocationSearch
          }
        >
          Search Location
        </button>

      </div>

      {/* FARM AREA */}

      {farmArea && (

        <div className="farm-area-box">

          🌾 Farm Area:
          {" "}

          <strong>
            {farmArea}
          </strong>

          {" "}
          Acres

        </div>

      )}

      {/* MAP */}

      <MapContainer

        center={mapCenter}

        zoom={7}

        scrollWheelZoom={true}

        zoomAnimation={false}

        fadeAnimation={false}

        markerZoomAnimation={false}

        style={{
          height: "600px",
          width: "100%",
        }}
      >

        {/* TILE */}

        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* CLICK LOCATION */}

        <LocationSelectorMap
          onLocationSelect={
            onLocationSelect
          }
        />

        {/* DRAW FARM */}

        <FeatureGroup>

          <EditControl

            position="topright"

            onCreated={
              onCreated
            }

            draw={{
              rectangle: false,
              circle: false,
              circlemarker: false,
              marker: false,
              polyline: false,
            }}
          />

        </FeatureGroup>

        {/* SEARCHED LOCATION */}

        {searchedLocation && (

          <Marker
            position={[
              searchedLocation.lat,
              searchedLocation.lng,
            ]}
          >

            <Popup>
              Selected Location 📍
            </Popup>

          </Marker>

        )}

        {/* USER LOCATION */}

        {userLocation && (

          <Marker
            position={[
              userLocation.lat,
              userLocation.lng,
            ]}
          >

            <Popup>
              You are here 📍
            </Popup>

          </Marker>

        )}

        {/* EQUIPMENT */}

        {equipment.map((eq) => {

          if (
            !eq.latitude ||
            !eq.longitude
          ) {
            return null;
          }

          return (

            <Marker
              key={eq.id}

              position={[
                Number(eq.latitude),
                Number(eq.longitude),
              ]}
            >

              <Popup>

                <div className="map-info-window">

                  <h3>
                    {eq.name}
                  </h3>

                  <p>
                    {eq.type}
                  </p>

                  <p>
                    ₹{eq.base_price}/hr
                  </p>

                  <p>
                    by {eq.owner_name}
                  </p>

                  {farmArea && (

                    <p>

                      🌾 Area:
                      {" "}
                      {farmArea}
                      {" "}
                      Acres

                    </p>

                  )}

                  <Link
                    to={`/equipment/${eq.id}`}

                    state={{
                      farmArea:
                        farmArea,
                    }}

                    className="btn-sm"
                  >
                    Book Now
                  </Link>

                </div>

              </Popup>

            </Marker>

          );

        })}

      </MapContainer>

    </div>
  );
};

export default EquipmentMap;