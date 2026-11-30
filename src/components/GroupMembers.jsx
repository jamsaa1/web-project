import { useEffect, useState } from "react";
import userIcon from "../assets/icons/person-circle.svg";
import "./GroupMembers.css";

function GroupMembers({ groupId, isAdmin, currentUserId, onMemberRemoved }) {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [removingMemberId, setRemovingMemberId] = useState(null);
  const [updatingMemberId, setUpdatingMemberId] = useState(null);

  // Haetaan ryhmän jäsenet
  useEffect(() => {
    async function fetchMembers() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`/api/groups/${groupId}/members`, {
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Jäsenten hakeminen epäonnistui");
        }

        setMembers(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchMembers();
  }, [groupId]);

  // Poistetaan jäsen ryhmästä
  async function handleRemoveMember(member) {
    const confirmed = window.confirm(
      `Haluatko varmasti poistaa käyttäjän ${member.user_name} ryhmästä?`
    );

    if (!confirmed) return;

    try {
      setRemovingMemberId(member.user_id);

      const response = await fetch(
        `/api/groups/${groupId}/members/${member.user_id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Jäsenen poistaminen epäonnistui");
      }

      // Päivitetään jäsenlista
      setMembers((previous) =>
        previous.filter((item) => item.user_id !== member.user_id)
      );

      // Päivitetään ryhmän jäsenmäärä
      onMemberRemoved?.();
    } catch (error) {
      alert(error.message);
    } finally {
      setRemovingMemberId(null);
    }
  }

  // Muutetaan jäsenen roolia
  async function handleChangeRole(member) {
    const newRole = member.member_role === "admin" ? "member" : "admin";

    const message =
      newRole === "admin"
        ? `Haluatko antaa käyttäjälle ${member.user_name} ylläpitäjän oikeudet?`
        : `Haluatko poistaa käyttäjän ${member.user_name} ylläpitäjän oikeudet?`;

    if (!window.confirm(message)) return;

    try {
      setUpdatingMemberId(member.user_id);

      const response = await fetch(
        `/api/groups/${groupId}/members/${member.user_id}/role`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            role: newRole,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Roolin muuttaminen epäonnistui");
      }

      // Päivitetään jäsenen rooli
      setMembers((previous) =>
        previous.map((item) =>
          item.user_id === member.user_id
            ? { ...item, member_role: data.member_role }
            : item
        )
      );
    } catch (error) {
      alert(error.message);
    } finally {
      setUpdatingMemberId(null);
    }
  }

  return (
    <aside className="group-details-members">
      <h2>Jäsenet ({members.length})</h2>

      {loading && <p>Ladataan jäseniä...</p>}

      {error && <p role="alert">{error}</p>}

      {!loading && !error && (
        <div className="group-members-list">
          {members.map((member) => (
            <article className="group-member" key={member.user_id}>
              <img className="group-member-avatar" src={userIcon} alt="" />

              <div className="group-member-info">
                <h3>{member.user_name}</h3>

                <span className="group-member-role">
                  {member.member_role === "admin" ? "Ylläpitäjä" : "Jäsen"}
                </span>

                <small className="group-member-date">
                  Liittynyt:{" "}
                  {new Date(member.joined_date).toLocaleDateString("fi-FI")}
                </small>

                {isAdmin &&
                  currentUserId != null &&
                  Number(member.user_id) !== Number(currentUserId) && (
                    <div className="group-member-actions">
                      <button
                        type="button"
                        className="group-member-role-button"
                        onClick={() => handleChangeRole(member)}
                        disabled={
                          updatingMemberId !== null || removingMemberId !== null
                        }
                      >
                        {updatingMemberId === member.user_id
                          ? "Päivitetään..."
                          : member.member_role === "admin"
                          ? "Poista ylläpitäjän oikeudet"
                          : "Tee ylläpitäjäksi"}
                      </button>

                      <button
                        type="button"
                        className="group-member-remove-button"
                        onClick={() => handleRemoveMember(member)}
                        disabled={
                          removingMemberId !== null || updatingMemberId !== null
                        }
                      >
                        {removingMemberId === member.user_id
                          ? "Poistetaan..."
                          : "Poista jäsen"}
                      </button>
                    </div>
                  )}
              </div>
            </article>
          ))}
        </div>
      )}
    </aside>
  );
}

export default GroupMembers;
