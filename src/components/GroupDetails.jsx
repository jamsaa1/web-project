import { useEffect, useState } from "react";
import peopleIcon from "../assets/icons/people.svg";
import lockIcon from "../assets/icons/lock.svg";
import unlockIcon from "../assets/icons/unlock.svg";
import filmIcon from "../assets/icons/film.svg";
import "./GroupDetails.css";
import GroupMembers from "./GroupMembers";
import CreateGroupModal from "./CreateGroupModal";
import InviteMembersModal from "./InviteMembersModal";
import GroupWatchlist from "./GroupWatchlist";
import GroupChat from "./GroupChat";
import GroupActivity from "./GroupActivity";
import GroupOverview from "./GroupOverview";

function GroupDetails({ user }) {
  const groupId = window.location.pathname.split("/")[2];

  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [leaving, setLeaving] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Valittu välilehti
  const [activeTab, setActiveTab] = useState("overview");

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

  // Poistutaan ryhmästä
  async function handleLeaveGroup() {
    const confirmed = window.confirm(
      `Haluatko varmasti poistua ryhmästä ${group.group_name}?`
    );

    if (!confirmed) return;

    try {
      setLeaving(true);

      const response = await fetch(`/api/groups/${groupId}/leave`, {
        method: "DELETE",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Ryhmästä poistuminen epäonnistui");
      }

      window.location.href = "/ryhmat";
    } catch (error) {
      alert(error.message);
    } finally {
      setLeaving(false);
    }
  }

  // Päivitetään ryhmän tiedot muokkauksen jälkeen
  function handleGroupUpdated(updatedGroup) {
    setGroup((previous) => ({
      ...previous,
      ...updatedGroup,
    }));

    setShowEditModal(false);
  }

  // Poistetaan ryhmä
  async function handleDeleteGroup() {
    const confirmed = window.confirm(
      `Haluatko varmasti poistaa ryhmän ${group.group_name}?\n\n` +
        "Kaikki ryhmän tiedot poistetaan pysyvästi. " +
        "Toimintoa ei voi peruuttaa."
    );

    if (!confirmed) return;

    try {
      setDeleting(true);

      const response = await fetch(`/api/groups/${groupId}`, {
        method: "DELETE",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Ryhmän poistaminen epäonnistui");
      }

      window.location.href = "/ryhmat";
    } catch (error) {
      alert(error.message);
    } finally {
      setDeleting(false);
    }
  }

  // Päivitetään ryhmän jäsenmäärä
  function handleMemberRemoved() {
    setGroup((previous) => ({
      ...previous,
      member_count: Math.max(0, Number(previous.member_count) - 1),
    }));
  }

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

          <p className="group-details-description">
            {group.group_description}
          </p>

          {group.is_member && (
            <div className="group-details-actions">
              {isAdmin && (
                <button
                  type="button"
                  className="group-edit-button"
                  onClick={() => setShowInviteModal(true)}
                  disabled={deleting || leaving}
                >
                  Kutsu jäseniä
                </button>
              )}

              {isAdmin && (
                <button
                  type="button"
                  className="group-edit-button"
                  onClick={() => setShowEditModal(true)}
                  disabled={deleting || leaving}
                >
                  Muokkaa ryhmää
                </button>
              )}

              <button
                type="button"
                className="group-leave-button"
                onClick={handleLeaveGroup}
                disabled={leaving || deleting}
              >
                {leaving ? "Poistutaan..." : "Poistu ryhmästä"}
              </button>

              {isAdmin && (
                <button
                  type="button"
                  className="group-delete-button"
                  onClick={handleDeleteGroup}
                  disabled={deleting || leaving}
                >
                  {deleting ? "Poistetaan..." : "Poista ryhmä"}
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {group.is_member && (
        <>
          <nav className="group-details-navigation">
            <button
              type="button"
              className={activeTab === "overview" ? "active" : ""}
              onClick={() => setActiveTab("overview")}
            >
              Yleiskatsaus
            </button>

            <button
              type="button"
              className={activeTab === "movies" ? "active" : ""}
              onClick={() => setActiveTab("movies")}
            >
              Elokuvat
            </button>

            <button
              type="button"
              className={activeTab === "chat" ? "active" : ""}
              onClick={() => setActiveTab("chat")}
            >
              Keskustelut
            </button>

            <button type="button" disabled>
              Tapahtumat
            </button>

            <button
              type="button"
              className={activeTab === "members" ? "active" : ""}
              onClick={() => setActiveTab("members")}
            >
              Jäsenet
            </button>
          </nav>

          {/* Ryhmän yleiskatsaus */}
          {activeTab === "overview" && (
            <>
              <GroupOverview group={group} />
              <GroupActivity groupId={groupId} />
            </>
          )}

          {/* Ryhmän elokuvat */}
          {activeTab === "movies" && (
            <GroupWatchlist groupId={groupId} />
          )}

          {/* Ryhmän jäsenet */}
          {activeTab === "members" && (
            <GroupMembers
              groupId={groupId}
              isAdmin={isAdmin}
              currentUserId={user?.id}
              onMemberRemoved={handleMemberRemoved}
            />
          )}

          {/* Ryhmän keskustelut */}
          {activeTab === "chat" && user && (
            <GroupChat
              key={groupId}
              groupId={Number(groupId)}
              currentUserId={user.id}
            />
          )}
        </>
      )}

      {showEditModal && isAdmin && (
        <CreateGroupModal
          group={group}
          onClose={() => setShowEditModal(false)}
          onCreated={handleGroupUpdated}
        />
      )}

      {showInviteModal && isAdmin && (
        <InviteMembersModal
          groupId={groupId}
          onClose={() => setShowInviteModal(false)}
        />
      )}
    </div>
  );
}

export default GroupDetails;