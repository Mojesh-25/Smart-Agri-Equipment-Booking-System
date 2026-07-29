// frontend/src/pages/FarmerDashboard/FarmerDashboard.jsx

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { statsAPI, bookingAPI } from "../../services/api";
import "./Dashboard.css";

const FarmerDashboard = () => {
  const { user } = useAuth();

  const [stats, setStats] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const [statsRes, bookingsRes, alertsRes] = await Promise.all([
        statsAPI.getFarmerStats(),
        bookingAPI.getMyBookings({ limit: 5 }),
        bookingAPI.getAlerts(),
      ]);

      setStats(statsRes.data.data);
      setRecentBookings(bookingsRes.data.data.slice(0, 5));
      setAlerts(alertsRes.data.data.filter((a) => !a.is_read).slice(0, 5));
    } catch (err) {
      console.error("Dashboard load failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const markAlertRead = async (id) => {
    try {
      await bookingAPI.markAlertRead(id);
      setAlerts((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const getBadge = (status) => {
    const map = {
      confirmed: "badge-success",
      pending: "badge-warning",
      completed: "badge-info",
      cancelled: "badge-danger",
      locked: "badge-warning",
    };
    return map[status] || "badge-info";
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="container">

        {/* HEADER */}
        <div className="dashboard-header">
          <div>
            <h1>Welcome, {user?.name} 👋</h1>
            <p>Your farming activity overview</p>
          </div>

          <Link to="/equipment" className="btn btn-primary">
            Book Equipment
          </Link>
        </div>

        {/* STATS */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📋</div>
            <div>
              <span className="stat-value">{stats?.total_bookings || 0}</span>
              <span className="stat-label">Total Bookings</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">💰</div>
            <div>
              <span className="stat-value">
                ₹{stats?.total_spent?.toLocaleString() || 0}
              </span>
              <span className="stat-label">Total Spent</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">⏱️</div>
            <div>
              <span className="stat-value">{stats?.total_hours || 0}</span>
              <span className="stat-label">Hours Used</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">📅</div>
            <div>
              <span className="stat-value">
                {stats?.last_booking_date
                  ? formatDate(stats.last_booking_date)
                  : "N/A"}
              </span>
              <span className="stat-label">Last Booking</span>
            </div>
          </div>
        </div>

        {/* CONTENT */}
        <div className="dashboard-content">

          {/* ALERTS */}
          {alerts.length > 0 && (
            <section className="dashboard-section">
              <h2>🔔 Notifications</h2>

              <div className="alerts-list">
                {alerts.map((alert) => (
                  <div key={alert.id} className="alert-item">
                    <p>{alert.message}</p>
                    <button
                      className="btn-dismiss"
                      onClick={() => markAlertRead(alert.id)}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* BOOKINGS */}
          <section className="dashboard-section">
            <div className="section-header">
              <h2>Recent Bookings</h2>
              <Link to="/bookings" className="view-all-link">
                View All →
              </Link>
            </div>

            {recentBookings.length ? (
              <div className="bookings-table">
                <table>
                  <thead>
                    <tr>
                      <th>Equipment</th>
                      <th>Date</th>
                      <th>Time</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentBookings.map((b) => (
                      <tr key={b.id}>
                        <td>
                          <strong>{b.equipment_name}</strong>
                          <div className="text-secondary">
                            {b.equipment_type}
                          </div>
                        </td>
                        <td>{formatDate(b.booking_date)}</td>
                        <td>
                          {b.start_time} - {b.end_time}
                        </td>
                        <td>₹{b.total_price}</td>
                        <td>
                          <span className={`badge ${getBadge(b.status)}`}>
                            {b.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state">
                <p>No bookings yet</p>
                <Link to="/equipment" className="btn btn-primary">
                  Browse Equipment
                </Link>
              </div>
            )}
          </section>

          {/* USAGE */}
          {stats?.bookingsByType?.length > 0 && (
            <section className="dashboard-section">
              <h2>Usage by Equipment Type</h2>

              <div className="usage-grid">
                {stats.bookingsByType.map((item) => (
                  <div key={item.type} className="usage-card">
                    <div className="usage-type">{item.type}</div>
                    <div className="usage-count">{item.count} bookings</div>
                    <div className="usage-total">
                      ₹{item.total?.toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

        </div>
      </div>
    </div>
  );
};

export default FarmerDashboard;