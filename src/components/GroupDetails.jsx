import { useEffect, useState } from "react";

import peopleIcon from "../assets/icons/people.svg";
import lockIcon from "../assets/icons/lock.svg";
import unlockIcon from "../assets/icons/unlock.svg";
import filmIcon from "../assets/icons/film.svg";

import "./GroupDetails.css";

function GroupDetails() {
  const groupId = window.location.pathname.split("/")[2];

  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Haetaan ryhmän tiedot
  useEffect(() => {
    async function fetchGroup() {
      try {
        const response = await fetch(`/api/groups/${groupId}`, {
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Ryhmää ei löytynyt");
        }

        setGroup(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchGroup();
  }, [groupId]);

  if (loading) {
    return <p className="groups-status">Ladataan...</p>;
  }

  if (error || !group) {
    return (
      <div className="group-details-page">
        <a href="/ryhmat">← Takaisin ryhmiin</a>
        <p role="alert">{error || "Ryhmää ei löytynyt"}</p>
      </div>
    );
  }

  const isPrivate = group.group_visibility === "private";

  const isAdmin = group.member_role === "admin";

  return (
    <div className="group-details-page">
      <a className="group-back-link" href="/ryhmat">
        ← Takaisin ryhmiin
      </a>

      <section className="group-details-header">
        <div className="group-details-icon">
          <img src={filmIcon} alt="" />
        </div>

        <div className="group-details-info">
          <h1>{group.group_name}</h1>

          <p>Perustaja: {group.creator_name}</p>

          <div className="group-details-meta">
            <span>
              <img src={peopleIcon} alt="" />
              {group.member_count} jäsentä
            </span>

            <span>
              <img src={isPrivate ? lockIcon : unlockIcon} alt="" />
              {isPrivate ? "Yksityinen" : "Julkinen"}
            </span>

            {group.is_member && (
              <span className="group-details-role">
                {isAdmin ? "Ylläpitäjä" : "Jäsen"}
              </span>
            )}
          </div>

          <p className="group-details-description">{group.group_description}</p>
        </div>
      </section>

      {group.is_member && (
        <>
          <nav className="group-details-navigation">
            <button type="button" className="active">
              Yleiskatsaus
            </button>
            <button type="button" disabled>
              Elokuvat
            </button>
            <button type="button" disabled>
              Keskustelut
            </button>
            <button type="button" disabled>
              Tapahtumat
            </button>
            <button type="button" disabled>
              Jäsenet
            </button>
          </nav>

          <div className="group-details-content">
            <section className="group-details-panel">
              <h2>Ryhmän elokuvat</h2>
              <p>Toiminto tulossa myöhemmin.</p>
            </section>

            <aside className="group-details-members">
              <h2>Jäsenet ({group.member_count})</h2>
              <p>Jäsenlista tulossa myöhemmin.</p>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}

export default GroupDetails;
