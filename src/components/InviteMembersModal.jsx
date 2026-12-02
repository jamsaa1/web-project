import { useState } from "react";
import userIcon from "../assets/icons/person-circle.svg";
import searchIcon from "../assets/icons/search.svg";
import "./InviteMembersModal.css";

function InviteMembersModal({ groupId, onClose }) {
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [invitingUserId, setInvitingUserId] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Etsitään kutsuttavia käyttäjiä
  async function handleSearch(event) {
    event.preventDefault();

    setError(null);
    setSuccess(null);

    if (search.trim().length < 2) {
      setError("Kirjoita vähintään kaksi merkkiä.");
      return;
    }

    try {
      setLoading(true);
      setHasSearched(true);
      setUsers([]);

      const response = await fetch(
        `/api/groups/${groupId}/invitable-users?q=${encodeURIComponent(
          search.trim()
        )}`,
        {
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Käyttäjien hakeminen epäonnistui");
      }

      setUsers(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  // Lähetetään kutsu käyttäjälle
  async function handleInvite(user) {
    try {
      setInvitingUserId(user.user_id);
      setError(null);
      setSuccess(null);

      const response = await fetch(`/api/groups/${groupId}/invitations`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: user.user_id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Kutsun lähettäminen epäonnistui");
      }

      // Poistetaan kutsuttu käyttäjä hakutuloksista
      setUsers((previous) =>
        previous.filter((item) => item.user_id !== user.user_id)
      );

      setSuccess(`Kutsu lähetetty käyttäjälle ${user.user_name}.`);
    } catch (error) {
      setError(error.message);
    } finally {
      setInvitingUserId(null);
    }
  }

  return (
    <div className="invite-modal-overlay">
      <section
        className="invite-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="invite-modal-title"
      >
        <div className="invite-modal-header">
          <h2 id="invite-modal-title">Kutsu jäseniä</h2>

          <button
            type="button"
            className="invite-modal-close"
            onClick={onClose}
            aria-label="Sulje"
          >
            ×
          </button>
        </div>

        <p className="invite-modal-description">
          Etsi käyttäjiä ja kutsu heidät ryhmään.
        </p>

        <form className="invite-search-form" onSubmit={handleSearch}>
          <input
            type="search"
            placeholder="Etsi käyttäjiä..."
            aria-label="Etsi käyttäjiä"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            maxLength={50}
            autoFocus
          />

          <button
            type="submit"
            className="invite-search-button"
            disabled={loading || invitingUserId !== null}
          >
            <img src={searchIcon} alt="" />
            {loading ? "Haetaan..." : "Hae"}
          </button>
        </form>

        {error && (
          <p className="invite-error" role="alert">
            {error}
          </p>
        )}

        {success && (
          <p className="invite-success" role="status">
            {success}
          </p>
        )}

        {!loading && !error && hasSearched && users.length === 0 && (
          <p className="invite-empty">Kutsuttavia käyttäjiä ei löytynyt.</p>
        )}

        <div className="invite-users-list">
          {users.map((user) => (
            <article className="invite-user" key={user.user_id}>
              <img className="invite-user-avatar" src={userIcon} alt="" />

              <span className="invite-user-name">{user.user_name}</span>

              <button
                type="button"
                className="invite-user-button"
                onClick={() => handleInvite(user)}
                disabled={invitingUserId !== null || loading}
              >
                {invitingUserId === user.user_id ? "Lähetetään..." : "Kutsu"}
              </button>
            </article>
          ))}
        </div>

        <div className="invite-modal-footer">
          <button
            type="button"
            className="invite-cancel-button"
            onClick={onClose}
          >
            Sulje
          </button>
        </div>
      </section>
    </div>
  );
}

export default InviteMembersModal;
