import peopleIcon from "../assets/icons/people.svg";
import lockIcon from "../assets/icons/lock.svg";
import unlockIcon from "../assets/icons/unlock.svg";
import "./GroupCard.css";

function GroupCard({ group, isMember = false, onJoin }) {
  const isPrivate = group.group_visibility === "private";

  return (
    <article className="group-card">
      <div className="group-card-content">
        <h3>{group.group_name}</h3>

        <p className="group-card-creator">Perustaja: {group.creator_name}</p>

        <p className="group-card-description">{group.group_description}</p>

        <div className="group-card-meta">
          <span>
            <img src={peopleIcon} alt="" />
            {group.member_count} jäsentä
          </span>

          <span>
            <img src={isPrivate ? lockIcon : unlockIcon} alt="" />
            {isPrivate ? "Yksityinen" : "Julkinen"}
          </span>
        </div>
      </div>

      <button
        type="button"
        className="group-card-button"
        onClick={() => {
          if (isMember) {
            window.location.href = `/ryhmat/${group.group_id}`;
          } else {
            onJoin(group.group_id);
          }
        }}
      >
        {isMember ? "Avaa" : "Liity"}
      </button>
    </article>
  );
}

export default GroupCard;
