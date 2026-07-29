// frontend/src/pages/Home/Home.js
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import EquipmentMap from "../../components/Map/EquipmentMap";
import EquipmentCard from "../../components/EquipmentCard/EquipmentCard";
import { equipmentAPI } from "../../services/api";
import "./Home.css";

const Home = () => {
  const [equipment, setEquipment] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          console.log("Location access denied");
        }
      );
    }

    fetchEquipment();
  }, []);

  useEffect(() => {
    if (userLocation) {
      fetchEquipment(userLocation);
    }
  }, [userLocation]);

  const fetchEquipment = async (location) => {
    try {
      const params = location
        ? { lat: location.lat, lng: location.lng, radius: 50 }
        : {};

      const response = await equipmentAPI.getAll(params);
      setEquipment(response.data.data || []);
    } catch (error) {
      console.error("Failed to fetch equipment:", error);
      setEquipment([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home-page">
      {/* HERO */}
      <section className="hero">
        <div className="hero-content">
          <h1>Smart Agricultural Equipment Booking</h1>
          <p>
            Rent tractors, harvesters, and more with intelligent pricing, real-time availability, and hassle-free booking.
          </p>

          <div className="hero-actions">
            <Link to="/equipment" className="btn btn-primary btn-lg">
              Browse Equipment
            </Link>
            <Link to="/register" className="btn btn-outline btn-lg">
              Get Started
            </Link>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="features">
        <div className="container">
          <h2 className="section-title">Why Choose AgriBook?</h2>

          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🗺️</div>
              <h3>Map-Based Selection</h3>
              <p>Find equipment near you with our interactive map</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">⏱️</div>
              <h3>Smart Time Estimation</h3>
              <p>Get accurate time estimates based on your land size</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">💰</div>
              <h3>Dynamic Pricing</h3>
              <p>Transparent pricing with surge rates for peak times</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">🔒</div>
              <h3>Slot Locking</h3>
              <p>Reserve your slot for 5 minutes while you confirm</p>
            </div>
          </div>
        </div>
      </section>

      {/* MAP */}
      <section className="map-section">
        <div className="container">
          <h2 className="section-title">Equipment Near You</h2>

          {!loading && (
            <EquipmentMap
              equipment={equipment}
              userLocation={userLocation}
            />
          )}
        </div>
      </section>

      {/* FEATURED EQUIPMENT */}
      <section className="featured-equipment">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Featured Equipment</h2>
            <Link to="/equipment" className="view-all-link">
              View All →
            </Link>
          </div>

          {loading ? (
            <div className="loading-container">
              <div className="spinner"></div>
            </div>
          ) : (
            <div className="equipment-grid">
              {equipment.slice(0, 4).map((eq) => (
                <EquipmentCard key={eq.id} equipment={eq} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2>Own Agricultural Equipment?</h2>
            <p>
              Register as an owner and start earning by renting your equipment.
            </p>

            <Link to="/register" className="btn btn-secondary btn-lg">
              Register as Owner
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;