import { useEffect, useState } from "react";
import lockIcon from "../assets/icons/lock.svg";
import unlockIcon from "../assets/icons/unlock.svg";
import "./GroupInvitations.css";

function GroupInvitations({ user, onAccepted }) {
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [respondingId, setRespondingId] = useState(null);

  const userId = user?.id;

  // Haetaan käyttäjän avoimet ryhmäkutsut
  useEffect(() => {
    let cancelled = false;

    async function fetchInvitations() {
      setLoading(true);
      setError(null);
      setSuccess(null);
      setInvitations([]);

      try {
        const response = await fetch("/api/groups/invitations", {
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Kutsujen hakeminen epäonnistui");
        }

        if (!cancelled) {
          setInvitations(data);
        }
      } catch (error) {
        if (!cancelled) {
          setError(error.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    if (userId) {
      fetchInvitations();
    }

    return () => {
      cancelled = true;
    };
  }, [userId]);

  // Hyväksytään tai hylätään ryhmäkutsu
  async function handleResponse(invitation, decision) {
    try {
      setRespondingId(invitation.invitation_id);
      setError(null);
      setSuccess(null);

      const response = await fetch(
        `/api/groups/invitations/${invitation.invitation_id}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ decision }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Kutsuun vastaaminen epäonnistui");
      }

      // Poistetaan käsitelty kutsu listalta
      setInvitations((previous) =>
        previous.filter(
          (item) => item.invitation_id !== invitation.invitation_id
        )
      );

      setSuccess(data.message);

      // Päivitetään omat ryhmät hyväksymisen jälkeen
      if (decision === "accepted") {
        onAccepted?.();
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setRespondingId(null);
    }
  }

  if (!userId) return null;

  return (
    <section className="group-invitations-section">
      <h2>Omat kutsut ({invitations.length})</h2>

      <div className="group-invitations">
        {loading && (
          <p className="group-invitations-empty">Ladataan kutsuja...</p>
        )}

        {error && (
          <p className="group-invitations-error" role="alert">
            {error}
          </p>
        )}

        {success && (
          <p className="group-invitations-success" role="status">
            {success}
          </p>
        )}

        {!loading && !error && invitations.length === 0 && (
          <p className="group-invitations-empty">Ei avoimia ryhmäkutsuja.</p>
        )}

        <div className="group-invitations-list">
          {invitations.map((invitation) => (
            <article
              className="group-invitation-card"
              key={invitation.invitation_id}
            >
              <h3>{invitation.group_name}</h3>

              <p>Kutsuja: {invitation.inviter_name}</p>

              <div className="group-invitation-visibility">
                <img
                  src={
                    invitation.group_visibility === "private"
                      ? lockIcon
                      : unlockIcon
                  }
                  alt=""
                />

                <span>
                  {invitation.group_visibility === "private"
                    ? "Yksityinen ryhmä"
                    : "Julkinen ryhmä"}
                </span>
              </div>

              <div className="group-invitation-actions">
                <button
                  type="button"
                  className="group-invitation-accept"
                  disabled={respondingId !== null}
                  onClick={() => handleResponse(invitation, "accepted")}
                >
                  Hyväksy
                </button>

                <button
                  type="button"
                  className="group-invitation-decline"
                  disabled={respondingId !== null}
                  onClick={() => handleResponse(invitation, "declined")}
                >
                  Hylkää
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default GroupInvitations;
