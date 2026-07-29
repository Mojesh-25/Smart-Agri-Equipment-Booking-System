import React, {
  useState,
  useEffect,
} from "react";

import { useNavigate } from "react-router-dom";

import {
  bookingAPI,
  driverAPI,
} from "../../services/api";

import "./BookingForm.css";

const BookingForm = ({
  equipment,
  farmArea,
}) => {

  const navigate = useNavigate();

  const [formData, setFormData] =
    useState({
      date: "",
      time: "",
      landSize: farmArea || "",
      serviceType:
        "equipment_only",
      driverId: "",
    });

  const [estimate, setEstimate] =
    useState(null);

  const [drivers, setDrivers] =
    useState([]);

  const [lockData, setLockData] =
    useState(null);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [countdown, setCountdown] =
    useState(0);

  // =========================
  // FETCH DRIVERS
  // =========================

  useEffect(() => {

    if (
      formData.serviceType ===
      "with_driver"
    ) {
      fetchDrivers();
    }

  }, [formData.serviceType]);

  const fetchDrivers = async () => {

    try {

      const res =
        await driverAPI.getAvailable(
          equipment.id
        );

      setDrivers(
        res.data.data || []
      );

    } catch (err) {

      console.error(err);

    }
  };

  // =========================
  // COUNTDOWN
  // =========================

  useEffect(() => {

    if (countdown <= 0) return;

    const timer =
      setTimeout(() => {
        setCountdown(
          countdown - 1
        );
      }, 1000);

    return () =>
      clearTimeout(timer);

  }, [countdown]);

  // =========================
  // HANDLE INPUT
  // =========================

  const handleChange = (e) => {

    setFormData({
      ...formData,
      [e.target.name]:
        e.target.value,
    });

    setEstimate(null);

    setError("");
  };

  // =========================
  // GET ESTIMATE
  // =========================

  const handleGetEstimate =
    async () => {

      if (
        !formData.date ||
        !formData.time ||
        !formData.landSize
      ) {
        return setError(
          "Fill all fields"
        );
      }

      try {

        setLoading(true);

        const res =
          await bookingAPI.getEstimate({
            equipmentId:
              equipment.id,

            landSize:
              Number(
                formData.landSize
              ),

            date:
              formData.date,

            time:
              formData.time,

            withDriver:
              formData.serviceType ===
              "with_driver",
          });

        setEstimate(
          res.data.data
        );

      } catch (err) {

        setError(
          err.response?.data
            ?.message ||
            "Estimate failed"
        );

      } finally {

        setLoading(false);

      }
    };

  // =========================
  // LOCK SLOT
  // =========================

  const handleLockSlot =
    async () => {

      try {

        setLoading(true);

        const res =
          await bookingAPI.lockSlot({
            equipmentId:
              equipment.id,

            date:
              formData.date,

            time:
              formData.time,

            landSize:
              Number(
                formData.landSize
              ),

            serviceType:
              formData.serviceType,

            driverId:
              formData.driverId ||
              null,
          });

        setLockData(
          res.data.data
        );

        setCountdown(300);

      } catch (err) {

        setError(
          err.response?.data
            ?.message ||
            "Lock failed"
        );

      } finally {

        setLoading(false);

      }
    };

  // =========================
  // CONFIRM BOOKING
  // =========================

  const handleConfirm =
    async () => {

      try {

        setLoading(true);

        await bookingAPI.confirm(
          lockData.bookingId
        );

        navigate("/bookings", {
          state: {
            message:
              "Booking confirmed successfully!",
          },
        });

      } catch (err) {

        setError(
          err.response?.data
            ?.message ||
            "Confirm failed"
        );

      } finally {

        setLoading(false);

      }
    };

  // =========================
  // FORMAT TIME
  // =========================

  const formatTime = (s) => {

    const m =
      Math.floor(s / 60);

    const r = s % 60;

    return `${m}:${r
      .toString()
      .padStart(2, "0")}`;
  };

  const minDate =
    new Date(
      Date.now() + 86400000
    )
      .toISOString()
      .split("T")[0];

  return (

    <div className="booking-form">

      <h2>
        Book {equipment.name}
      </h2>

      {farmArea > 0 && (

        <div className="farm-area-display">

          🌾 Farm Area:
          {" "}
          {farmArea}
          {" "}
          Acres

        </div>

      )}

      {error && (
        <p className="error">
          {error}
        </p>
      )}

      {lockData ? (

        <div>

          <h3>
            Time Left:
            {" "}
            {formatTime(
              countdown
            )}
          </h3>

          <p>
            Start:
            {" "}
            {formData.time}
          </p>

          <p>
            End:
            {" "}
            {lockData.endTime}
          </p>

          <p>
            Hours:
            {" "}
            {lockData.estimatedHours}
          </p>

          <h3>
            Total:
            ₹
            {lockData.totalPrice}
          </h3>

          <button
            onClick={
              handleConfirm
            }
            disabled={loading}
          >
            Confirm Booking
          </button>

        </div>

      ) : (

        <>

          <input
            type="date"
            name="date"
            value={
              formData.date
            }
            min={minDate}
            onChange={
              handleChange
            }
          />

          <input
            type="time"
            name="time"
            value={
              formData.time
            }
            onChange={
              handleChange
            }
          />

          <input
            type="number"
            name="landSize"
            placeholder="Land Size"
            value={
              formData.landSize
            }
            onChange={
              handleChange
            }
          />

          <select
            name="serviceType"
            onChange={
              handleChange
            }
          >
            <option value="equipment_only">
              Equipment Only
            </option>

            <option value="with_driver">
              With Driver
            </option>

          </select>

          {/* AVAILABILITY */}

          <div className="availability-box">

            {formData.date &&
            formData.time ? (

              <p>
                ✅ Available
              </p>

            ) : (

              <p>
                Select Date & Time
              </p>

            )}

          </div>

          {/* ESTIMATE */}

          {estimate && (

            <div className="estimate-box">

              <p>
                🌾 Area:
                {" "}
                {
                  formData.landSize
                }
                {" "}
                Acres
              </p>

              <p>
                ⏱ Hours:
                {" "}
                {
                  estimate.estimatedHours
                }
              </p>

              <p>
                💰 Total:
                ₹
                {
                  estimate.totalPrice
                }
              </p>

            </div>

          )}

          {!estimate ? (

            <button
              onClick={
                handleGetEstimate
              }
              disabled={loading}
            >
              Get Estimate
            </button>

          ) : (

            <button
              onClick={
                handleLockSlot
              }
              disabled={loading}
            >
              Lock Slot
            </button>

          )}

        </>

      )}

    </div>
  );
};

export default BookingForm;