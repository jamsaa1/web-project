import { useEffect, useState } from "react";
import userIcon from "../assets/icons/person-circle.svg";
import "./GroupMembers.css";

function GroupMembers({ groupId }) {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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
              </div>
            </article>
          ))}
        </div>
      )}
    </aside>
  );
}

export default GroupMembers;
