import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import "./Habitdetails.css";

const HabitDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [habit, setHabit] = useState(null);
  const [checkIns, setCheckIns] = useState([]);

  const [date, setDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [checkingIn, setCheckingIn] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchHabitDetails();
  }, [id]);

  const fetchHabitDetails = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/habits/${id}/details`
      );

      setHabit(response.data.habit);
      setCheckIns(response.data.checkIns);
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      setError(
        error.response?.data?.message ||
          "Failed to load habit"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleBackfill = async (e) => {
    e.preventDefault();

    if (!date) {
      setError("Please select a date");
      return;
    }

    try {
      setCheckingIn(true);
      setError("");
      setSuccess("");

      await api.post(`/checkins/${id}`, {
        date,
      });

      setSuccess("Check-in added successfully");

      setDate("");

      await fetchHabitDetails();
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Failed to add check-in"
      );
    } finally {
      setCheckingIn(false);
    }
  };

  if (loading) {
    return (
      <div className="details-loading">
        Loading...
      </div>
    );
  }

  if (!habit) {
    return (
      <div className="details-loading">
        Habit not found
      </div>
    );
  }

  return (
    <div className="details-page">

      <header className="details-header">
        <button
          className="back-button"
          onClick={() => navigate("/dashboard")}
        >
          ← Back
        </button>

        <h1>Habit Details</h1>
      </header>

      <main className="details-content">

        <section className="habit-info-card">

          <div className="habit-title">
            <div>
              <h2>{habit.name}</h2>

              {habit.description && (
                <p>{habit.description}</p>
              )}
            </div>

            <div className="habit-check-icon">
              ✓
            </div>
          </div>

          <div className="stats">

            <div className="stat">
              <span>🔥</span>

              <strong>
                {habit.currentStreak}
              </strong>

              <small>
                Current Streak
              </small>
            </div>

            <div className="stat">
              <span>🏆</span>

              <strong>
                {habit.longestStreak}
              </strong>

              <small>
                Longest Streak
              </small>
            </div>

            <div className="stat">
              <span>📅</span>

              <strong>
                {checkIns.length}
              </strong>

              <small>
                Total Check-ins
              </small>
            </div>

          </div>

        </section>

        <section className="backfill-card">

          <h2>Add Check-in</h2>

          <p>
            Select today or a previous date.
          </p>

          <form onSubmit={handleBackfill}>

            <input
              type="date"
              value={date}
              onChange={(e) =>
                setDate(e.target.value)
              }
            />

            <button
              type="submit"
              disabled={checkingIn}
            >
              {checkingIn
                ? "Adding..."
                : "Add Check-in"}
            </button>

          </form>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {success && (
            <div className="success-message">
              {success}
            </div>
          )}

        </section>

        <section className="history-card">

          <div className="history-header">
            <div>
              <h2>Check-in History</h2>

              <p>
                All days you completed this habit.
              </p>
            </div>

            <span>
              {checkIns.length} days
            </span>
          </div>

          {checkIns.length === 0 ? (
            <div className="no-history">
              <p>No check-ins yet.</p>
            </div>
          ) : (
            <div className="history-list">

              {checkIns.map((checkIn) => (
                <div
                  className="history-item"
                  key={checkIn._id}
                >
                  <div className="history-date">
                    <span>✓</span>

                    <strong>
                      {checkIn.localDate}
                    </strong>
                  </div>

                  <small>
                    {new Date(
                      checkIn.checkedAt
                    ).toLocaleString()}
                  </small>
                </div>
              ))}

            </div>
          )}

        </section>

      </main>
    </div>
  );
};

export default HabitDetails;