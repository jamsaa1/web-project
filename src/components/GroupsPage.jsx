import { useEffect, useState } from "react";

import GroupHero from "./GroupHero";
import GroupCard from "./GroupCard";
import GroupFilters from "./GroupFilters";
import MyGroups from "./MyGroups";
import CreateGroupModal from "./CreateGroupModal";
import GroupInvitations from "./GroupInvitations";

import "./GroupsPage.css";

function GroupsPage({ user }) {
  const [groups, setGroups] = useState([]);
  const [myGroups, setMyGroups] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showCreateModal, setShowCreateModal] = useState(false);

  const [refreshKey, setRefreshKey] = useState(0);

  // Haetaan ryhmät palvelimelta
  useEffect(() => {
    async function fetchGroups() {
      try {
        setLoading(true);
        setError(null);
        setMyGroups([]);

        const response = await fetch("/api/groups");

        if (!response.ok) {
          throw new Error("Ryhmien hakeminen epäonnistui");
        }

        setGroups(await response.json());

        if (user) {
          const myResponse = await fetch("/api/groups/my", {
            credentials: "include",
          });

          if (!myResponse.ok) {
            throw new Error("Omien ryhmien hakeminen epäonnistui");
          }

          setMyGroups(await myResponse.json());
        }
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchGroups();
  }, [user, refreshKey]);

  // Päivitetään ryhmät uuden ryhmän luomisen jälkeen
  function handleGroupCreated() {
    setShowCreateModal(false);
    setSearch("");
    setRefreshKey((previous) => previous + 1);
  }

  // Päivitetään ryhmät kutsun hyväksymisen jälkeen
  function handleInvitationAccepted() {
    setRefreshKey((previous) => previous + 1);
  }

  // Liitytään julkiseen ryhmään
  async function handleJoinGroup(groupId) {
    if (!user) {
      window.location.href = "/kirjaudu";
      return;
    }

    try {
      const response = await fetch(`/api/groups/${groupId}/join`, {
        method: "POST",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Ryhmään liittyminen epäonnistui");
      }

      setRefreshKey((previous) => previous + 1);
    } catch (error) {
      alert(error.message);
    }
  }

  // Suodatetaan ryhmät hakusanan perusteella
  const filteredGroups = groups.filter((group) => {
    const query = search.trim().toLowerCase();

    return (
      group.group_name.toLowerCase().includes(query) ||
      (group.group_description || "").toLowerCase().includes(query) ||
      (group.creator_name || "").toLowerCase().includes(query)
    );
  });

  // Tarkistetaan ryhmän jäsenyys
  const myGroupIds = new Set(myGroups.map((group) => group.group_id));

  return (
    <>
      <GroupHero />

      {loading && <p className="groups-status">Ladataan ryhmiä...</p>}

      {error && (
        <p className="groups-error" role="alert">
          {error}
        </p>
      )}

      {!error && (
        <div className="groups-layout">
          <GroupFilters search={search} setSearch={setSearch} />

          <section className="all-groups">
            <h2>Kaikki ryhmät ({filteredGroups.length})</h2>

            {filteredGroups.length === 0 && <p>Ryhmää ei löytynyt.</p>}

            {filteredGroups.map((group) => (
              <GroupCard
                key={group.group_id}
                group={group}
                isMember={myGroupIds.has(group.group_id)}
                onJoin={handleJoinGroup}
              />
            ))}
          </section>

          <div className="groups-right-column">
            {user && (
              <GroupInvitations
                key={user.id}
                user={user}
                onAccepted={handleInvitationAccepted}
              />
            )}

            <MyGroups
              groups={myGroups}
              user={user}
              onCreateGroup={() => setShowCreateModal(true)}
            />
          </div>
        </div>
      )}

      {showCreateModal && user && (
        <CreateGroupModal
          onClose={() => setShowCreateModal(false)}
          onCreated={handleGroupCreated}
        />
      )}
    </>
  );
}

export default GroupsPage;
