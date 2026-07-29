// src/pages/EquipmentDetail/EquipmentDetail.jsx

import React, { useState, useEffect } from "react";

import {
  useParams,
  useNavigate,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

import BookingForm from "../../components/BookingForm/BookingForm";

import { equipmentAPI } from "../../services/api";

import "./EquipmentDetail.css";

// =========================
// EQUIPMENT ICONS
// =========================

const equipmentIcons = {
  tractor: "🚜",
  harvester: "🌾",
  cultivator: "⚙️",
  sprayer: "💧",
};

// =========================
// MAIN COMPONENT
// =========================

const EquipmentDetail = () => {

  const { id } = useParams();

  const navigate = useNavigate();

  const location = useLocation();

  const { isAuthenticated } = useAuth();

  // =========================
  // FARM AREA FROM MAP
  // =========================

  const farmArea =
    location.state?.farmArea || "";

  // =========================
  // STATES
  // =========================

  const [equipment, setEquipment] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  // =========================
  // FETCH EQUIPMENT
  // =========================

  useEffect(() => {
    fetchEquipment();
  }, [id]);

  const fetchEquipment = async () => {

    try {

      const response =
        await equipmentAPI.getById(id);

      setEquipment(
        response.data.data
      );

    } catch (err) {

      console.log(err);

      setError(
        "Equipment not found"
      );

    } finally {

      setLoading(false);

    }
  };

  // =========================
  // LOADING
  // =========================

  if (loading) {

    return (

      <div className="loading-container">

        <div className="spinner"></div>

      </div>

    );
  }

  // =========================
  // ERROR
  // =========================

  if (error || !equipment) {

    return (

      <div className="error-page">

        <h2>
          Equipment Not Found
        </h2>

        <p>
          The equipment you are
          looking for does not exist.
        </p>

        <button
          onClick={() =>
            navigate("/equipment")
          }
          className="btn btn-primary"
        >
          Back to Equipment
        </button>

      </div>

    );
  }

  // =========================
  // UI
  // =========================

  return (

    <div className="equipment-detail-page">

      <div className="container">

        <div className="detail-grid">

          {/* ========================= */}
          {/* LEFT SIDE */}
          {/* ========================= */}

          <div className="detail-main">

            {/* IMAGE */}

            <div className="equipment-hero">

              {equipment.image_url ? (

                <img
                  src={equipment.image_url}
                  alt={equipment.name}
                />

              ) : (

                <div className="equipment-icon-large">

                  {
                    equipmentIcons[
                      equipment.type
                    ] || "🚜"
                  }

                </div>

              )}

            </div>

            {/* INFO */}

            <div className="equipment-info">

              <span className="equipment-type-badge">

                {equipment.type}

              </span>

              <h1>
                {equipment.name}
              </h1>

              {/* OWNER */}

              <p className="owner-info">

                Owned by

                {" "}

                <strong>
                  {equipment.owner_name}
                </strong>

                {equipment.owner_phone && (

                  <span className="owner-phone">

                    📞
                    {" "}
                    {equipment.owner_phone}

                  </span>

                )}

              </p>

              {/* FARM AREA */}

              {farmArea && (

                <div className="farm-area-display">

                  🌾 Selected Farm Area:
                  {" "}
                  <strong>
                    {farmArea}
                    {" "}
                    Acres
                  </strong>

                </div>

              )}

              {/* DESCRIPTION */}

              {equipment.description && (

                <div className="description">

                  <h3>
                    Description
                  </h3>

                  <p>
                    {equipment.description}
                  </p>

                </div>

              )}

              {/* SPECS */}

              <div className="specs-grid">

                <div className="spec-item">

                  <span className="spec-label">

                    Base Price

                  </span>

                  <span className="spec-value">

                    ₹
                    {equipment.base_price}
                    /hr

                  </span>

                </div>

                <div className="spec-item">

                  <span className="spec-label">

                    Speed

                  </span>

                  <span className="spec-value">

                    {
                      equipment.speed_per_acre
                    }
                    {" "}
                    acres/hr

                  </span>

                </div>

                <div className="spec-item">

                  <span className="spec-label">

                    Latitude

                  </span>

                  <span className="spec-value">

                    {Number(
                      equipment.latitude
                    ).toFixed(4)}

                  </span>

                </div>

                <div className="spec-item">

                  <span className="spec-label">

                    Longitude

                  </span>

                  <span className="spec-value">

                    {Number(
                      equipment.longitude
                    ).toFixed(4)}

                  </span>

                </div>

              </div>

              {/* PRICING */}

              <div className="pricing-info">

                <h3>
                  Pricing Rules
                </h3>

                <ul>

                  <li>
                    Base rate:
                    {" "}
                    ₹
                    {equipment.base_price}
                    /hour
                  </li>

                  <li>
                    Morning peak:
                    {" "}
                    +20%
                    {" "}
                    (6AM - 10AM)
                  </li>

                  <li>
                    Weekend:
                    {" "}
                    +10%
                  </li>

                  <li>
                    With driver:
                    {" "}
                    +30%
                  </li>

                </ul>

              </div>

            </div>

          </div>

          {/* ========================= */}
          {/* RIGHT SIDE */}
          {/* ========================= */}

          <div className="detail-sidebar">

            {isAuthenticated ? (

              <BookingForm
                equipment={equipment}
                farmArea={farmArea}
              />

            ) : (

              <div className="login-prompt">

                <h3>
                  Book this equipment
                </h3>

                <p>
                  Please login to continue booking
                </p>

                <button
                  onClick={() =>
                    navigate(
                      "/login",
                      {
                        state: {
                          from: {
                            pathname:
                              `/equipment/${id}`,
                          },
                        },
                      }
                    )
                  }
                  className="btn btn-primary"
                >
                  Login
                </button>

                <button
                  onClick={() =>
                    navigate(
                      "/register"
                    )
                  }
                  className="btn btn-outline"
                >
                  Register
                </button>

              </div>

            )}

          </div>

        </div>

      </div>

    </div>
  );
};

export default EquipmentDetail;