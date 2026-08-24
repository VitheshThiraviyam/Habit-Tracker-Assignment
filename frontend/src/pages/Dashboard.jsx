import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./Dashboard.css";

const Dashboard = () => {
  const navigate = useNavigate();

  const [habits, setHabits] = useState([]);
  const [today, setToday] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showCreate, setShowCreate] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchHabits();
  }, []);

  const fetchHabits = async () => {
    try {
      setError("");

      const [habitsResponse, todayResponse] =
        await Promise.all([
          api.get("/habits"),
          api.get("/auth/today"),
        ]);

      setHabits(habitsResponse.data.habits);
      setToday(todayResponse.data.today);
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      setError(
        error.response?.data?.message ||
          "Failed to load habits"
      );
    } finally {
      setLoading(false);
    }
  };

  const createHabit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      setError("Habit name is required");
      return;
    }

    try {
      setCreating(true);
      setError("");

      await api.post("/habits", {
        name,
        description,
      });

      setName("");
      setDescription("");
      setShowCreate(false);

      await fetchHabits();
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Failed to create habit"
      );
    } finally {
      setCreating(false);
    }
  };

  const checkInToday = async (habitId) => {
    try {
      setError("");

      if (!today) {
        setError("Unable to determine today's date");
        return;
      }

      await api.post(`/checkins/${habitId}`, {
        date: today,
      });

      await fetchHabits();
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Check-in failed"
      );
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        Loading...
      </div>
    );
  }

  return (
    <div className="dashboard">

      <header className="dashboard-header">
        <div>
          <h1>Habit Tracker</h1>
          <p>Build better habits every day.</p>
        </div>

        <button
          className="logout-button"
          onClick={logout}
        >
          Logout
        </button>
      </header>

      <main className="dashboard-content">

        <div className="dashboard-title">
          <div>
            <h2>My Habits</h2>

            <p>
              Stay consistent and keep your streak alive.
            </p>

            {today && (
              <p className="today-date">
                Today: {today}
              </p>
            )}
          </div>

          <button
            className="create-button"
            onClick={() =>
              setShowCreate(!showCreate)
            }
          >
            + Create Habit
          </button>
        </div>

        {error && (
          <div className="dashboard-error">
            {error}
          </div>
        )}

        {showCreate && (
          <form
            className="create-habit-form"
            onSubmit={createHabit}
          >
            <h3>Create New Habit</h3>

            <input
              type="text"
              placeholder="Habit name"
              value={name}
              onChange={(e) =>
                setName(e.target.value)
              }
            />

            <textarea
              placeholder="Description (optional)"
              value={description}
              onChange={(e) =>
                setDescription(e.target.value)
              }
            />

            <div className="form-buttons">
              <button
                type="submit"
                disabled={creating}
              >
                {creating
                  ? "Creating..."
                  : "Create"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowCreate(false);
                  setName("");
                  setDescription("");
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {habits.length === 0 ? (
          <div className="empty-state">
            <h3>No habits yet</h3>

            <p>
              Create your first habit and start
              building your streak.
            </p>

            <button
              className="create-button"
              onClick={() =>
                setShowCreate(true)
              }
            >
              + Create Your First Habit
            </button>
          </div>
        ) : (
          <div className="habit-grid">
            {habits.map((habit) => (
              <div
                className="habit-card"
                key={habit._id}
              >
                <div className="habit-card-header">
                  <div>
                    <h3>{habit.name}</h3>

                    {habit.description && (
                      <p>
                        {habit.description}
                      </p>
                    )}
                  </div>

                  <span className="habit-icon">
                    ✓
                  </span>
                </div>

                <div className="streak-container">

                  <div className="streak-box">
                    <span>🔥</span>

                    <div>
                      <strong>
                        {habit.currentStreak}
                      </strong>

                      <small>
                        Current Streak
                      </small>
                    </div>
                  </div>

                  <div className="streak-box">
                    <span>🏆</span>

                    <div>
                      <strong>
                        {habit.longestStreak}
                      </strong>

                      <small>
                        Longest Streak
                      </small>
                    </div>
                  </div>

                </div>

                <div className="habit-actions">

                  {habit.completedToday ? (
                    <button
                      className="completed-button"
                      disabled
                    >
                      ✓ Completed Today
                    </button>
                  ) : (
                    <button
                      className="checkin-button"
                      onClick={() =>
                        checkInToday(habit._id)
                      }
                    >
                      ✓ Check In Today
                    </button>
                  )}

                  <button
                    className="history-button"
                    onClick={() =>
                      navigate(
                        `/habits/${habit._id}`
                      )
                    }
                  >
                    View History
                  </button>

                </div>
              </div>
            ))}
          </div>
        )}

      </main>
    </div>
  );
};

export default Dashboard;