import { useEffect, useState } from "react";
import "./GroupActivity.css";

function GroupActivity({ groupId }) {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    let requestInProgress = false;

    async function fetchActivity() {
      if (requestInProgress) return;

      requestInProgress = true;

      try {
        const response = await fetch(
          `/api/groups/${groupId}/activity`,
          { credentials: "include" }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || "Aktiivisuuden hakeminen epäonnistui"
          );
        }

        if (!cancelled) {
          setActivities(Array.isArray(data) ? data : []);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        requestInProgress = false;

        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    setLoading(true);
    fetchActivity();

    const intervalId = setInterval(fetchActivity, 15000);

    return () => {
      cancelled = true;
      clearInterval(intervalId);
    };
  }, [groupId]);

  function formatDate(dateString) {
    return new Date(dateString).toLocaleString("fi-FI", {
      day: "numeric",
      month: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function renderActorName(activity) {
    return (
      <a
        href={`/kayttajat/${activity.actor_id}`}
        className="activity-user-link"
      >
        <strong>{activity.actor_name}</strong>
      </a>
    );
  }

  function renderActivity(activity) {
    if (activity.activity_type === "message") {
      return (
        <>
          <p>
            {renderActorName(activity)} lähetti viestin
          </p>
          <p className="activity-description">
            {activity.message_text}
          </p>
        </>
      );
    }

    if (activity.activity_type === "review") {
      return (
        <>
          <p>
            {renderActorName(activity)} arvosteli elokuvan{" "}
            <a
              href={`/elokuvat/${activity.tmdb_id}`}
              className="activity-movie-link"
            >
              <strong>{activity.movie_name}</strong>
            </a>
          </p>
          <p className="activity-description">
            Arvio: {Number(activity.rating_starsnumber).toFixed(1)} / 5
          </p>
          {activity.rating_text && (
            <p className="activity-description">
              {activity.rating_text}
            </p>
          )}
        </>
      );
    }

    if (activity.activity_type === "movie_added") {
      return (
        <>
          <p>Elokuva lisättiin ryhmän watchlistille</p>
          <p className="activity-description">
            <a
              href={`/elokuvat/${activity.tmdb_id}`}
              className="activity-movie-link"
            >
              <strong>{activity.movie_name}</strong>
            </a>
          </p>
        </>
      );
    }

    return null;
  }

  return (
    <section className="group-activity">
      <h2>Ryhmän aktiivisuus – 3 viimeisintä tapahtumaa</h2>

      {loading && <p>Ladataan aktiivisuutta...</p>}

      {error && <p role="alert">{error}</p>}

      {!loading && !error && activities.length === 0 && (
        <p>Tapahtumat näkyvät täällä myöhemmin!</p>
      )}

      {!loading && !error && activities.length > 0 && (
        <div className="group-activity-list">
          {activities.map((activity) => (
            <article
              className="group-activity-item"
              key={`${activity.activity_type}-${activity.activity_id}`}
            >
              <div className="group-activity-item-content">
                {renderActivity(activity)}
              </div>

              <time
                className="group-activity-date"
                dateTime={activity.activity_date}
              >
                {formatDate(activity.activity_date)}
              </time>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default GroupActivity;