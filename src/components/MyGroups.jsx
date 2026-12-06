import peopleIcon from "../assets/icons/people.svg";
import lockIcon from "../assets/icons/lock.svg";
import unlockIcon from "../assets/icons/unlock.svg";
import "./MyGroups.css";

function MyGroups({ groups, user, onCreateGroup }) {
  return (
    <aside className="my-groups">
      <h2>Omat ryhmät ({groups.length})</h2>

      <div className="my-groups-panel">
        {!user ? (
          <p>
            <a href="/kirjaudu">Kirjaudu sisään</a> nähdäksesi omat ryhmäsi.
          </p>
        ) : (
          <>
            {groups.length === 0 && <p>Et kuulu vielä mihinkään ryhmään.</p>}

            {groups.map((group) => (
              <article className="my-group-card" key={group.group_id}>
                <div className="my-group-title">
                  <h3>{group.group_name}</h3>

                  <img
                    src={
                      group.group_visibility === "private"
                        ? lockIcon
                        : unlockIcon
                    }
                    alt={
                      group.group_visibility === "private"
                        ? "Yksityinen"
                        : "Julkinen"
                    }
                  />
                </div>

                <div className="my-group-members">
                  <img src={peopleIcon} alt="" />
                  {group.member_count} jäsentä
                </div>

                <p className="my-group-role">
                  {group.member_role === "admin" ? "Ylläpitäjä" : "Jäsen"}
                </p>

                <button
                  type="button"
                  onClick={() => {
                    window.location.href = `/ryhmat/${group.group_id}`;
                  }}
                >
                  Avaa
                </button>
              </article>
            ))}

            <button
              type="button"
              className="create-group-button"
              onClick={onCreateGroup}
            >
              + Luo ryhmä
            </button>
          </>
        )}
      </div>
    </aside>
  );
}

export default MyGroups;
