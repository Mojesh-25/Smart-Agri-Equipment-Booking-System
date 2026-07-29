import "./LocationSelector.css";

import React from "react";
import locationData from "../data/locationData";

const LocationSelector = ({
  selectedState,
  setSelectedState,
  selectedDistrict,
  setSelectedDistrict,
  selectedMandal,
  setSelectedMandal,
  selectedVillage,
  setSelectedVillage,
}) => {

  // STATES
  const states = Object.keys(locationData);

  // DISTRICTS
  const districts = selectedState
    ? Object.keys(locationData[selectedState])
    : [];

  // MANDALS
  const mandals =
    selectedState && selectedDistrict
      ? Object.keys(locationData[selectedState][selectedDistrict] || {})
      : [];

  // VILLAGES
  const villages =
    selectedState &&
    selectedDistrict &&
    selectedMandal
      ? locationData[selectedState][selectedDistrict][selectedMandal] || []
      : [];

  return (
    <div className="location-selector">

      {/* STATE */}
      <div className="location-field">
        <label>State</label>

        <select
          value={selectedState}
          onChange={(e) => {
            setSelectedState(e.target.value);
            setSelectedDistrict("");
            setSelectedMandal("");
            setSelectedVillage("");
          }}
        >
          <option value="">Select State</option>

          {states.map((state) => (
            <option key={state} value={state}>
              {state}
            </option>
          ))}
        </select>
      </div>

      {/* DISTRICT */}
      <div className="location-field">
        <label>District</label>

        <select
          value={selectedDistrict}
          onChange={(e) => {
            setSelectedDistrict(e.target.value);
            setSelectedMandal("");
            setSelectedVillage("");
          }}
        >
          <option value="">Select District</option>

          {districts.map((district) => (
            <option key={district} value={district}>
              {district}
            </option>
          ))}
        </select>
      </div>

      {/* MANDAL */}
      <div className="location-field">
        <label>Mandal</label>

        <select
          value={selectedMandal}
          onChange={(e) => {
            setSelectedMandal(e.target.value);
            setSelectedVillage("");
          }}
        >
          <option value="">Select Mandal</option>

          {mandals.map((mandal) => (
            <option key={mandal} value={mandal}>
              {mandal}
            </option>
          ))}
        </select>
      </div>

      {/* VILLAGE */}
      <div className="location-field">
        <label>Village</label>

        <select
          value={selectedVillage}
          onChange={(e) => setSelectedVillage(e.target.value)}
        >
          <option value="">Select Village</option>

          {villages.map((village) => (
            <option key={village} value={village}>
              {village}
            </option>
          ))}
        </select>
      </div>

    </div>
  );
};

export default LocationSelector;

