import { useEffect, useState } from "react";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import GroupHero from "./components/GroupHero";
import GroupChat from "./components/GroupChat";
import MovieSearch from "./components/MovieSearch";
import RecommendedMovies from "./components/RecommendedMovies";
import RecentReviews from "./components/RecentReviews";
import ProfilePage from "./components/profileComponents/ProfilePage";
import UserSearch from "./components/profileComponents/UserSearch";
import PublicProfile from "./components/profileComponents/PublicProfile";
import Register from "./components/profileComponents/Register";
import RecommendedMovies from "./components/RecommendedMovies";
import RecentReviews from "./components/RecentReviews";
import MovieDetails from "./components/MovieDetails";
import ListDetails from "./components/ListDetails";
import MovieSearch from "./components/MovieSearch";
import GroupHero from "./components/GroupHero";
import AboutUs from "./components/AboutUs";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Logout from "./components/Logout";
import Lists from "./components/Lists";
import Login from "./components/Login";
import Hero from "./components/Hero";
import "./App.css";

function App() {
  const currentPath = window.location.pathname;

  const [user, setUser] = useState(null);
  const [checkingLogin, setCheckingLogin] = useState(true);

  // Käyttäjän ryhmät
  const [groups, setGroups] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState(null);
  const [loadingGroups, setLoadingGroups] = useState(false);
  const [groupsError, setGroupsError] = useState("");

  // Tarkistetaan kirjautuminen
  useEffect(() => {
    async function checkLogin() {
      try {
        const response = await fetch("/api/auth/me", {
          credentials: "include",
        });

        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error(
          "Kirjautumistilan tarkistus epäonnistui:",
          error
        );
        setUser(null);
      } finally {
        setCheckingLogin(false);
      }
    }

    checkLogin();
  }, []);

  // Haetaan kirjautuneen käyttäjän ryhmät
  useEffect(() => {
    if (
      currentPath !== "/ryhmat" ||
      checkingLogin ||
      !user
    ) {
      return;
    }

    let cancelled = false;

    async function loadGroups() {
      setLoadingGroups(true);
      setGroupsError("");

      try {
        const response = await fetch("/api/groups/mine", {
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error("Ryhmien hakeminen epäonnistui.");
        }

        const data = await response.json();

        if (!cancelled) {
          setGroups(data.groups || []);
        }
      } catch (error) {
        console.error("Ryhmien hakeminen epäonnistui:", error);

        if (!cancelled) {
          setGroupsError(error.message);
        }
      } finally {
        if (!cancelled) {
          setLoadingGroups(false);
        }
      }
    }

    loadGroups();

    return () => {
      cancelled = true;
    };
  }, [currentPath, checkingLogin, user]);

  return (
    <div className="app-layout">
      <Navbar user={user} />

      <main className="app-main">
        {currentPath === "/" && (
          <>
            <Hero />

            <div className="home-layout">
              <div className="home-main">
                <RecommendedMovies />
              </div>
              
              <aside className="home-sidebar">
                <RecentReviews />
                {/* aktiiviset ryhmät tähän myöhemmin */}
              </aside>

              <div className="home-main">
                <h2>Listat</h2>
                <a 
                  href="/listat" className="lista"
                >
                  Siirry luomaan listoja
                </a>
              </div>

            </div>
          </>
        )}

        {currentPath === "/elokuvat" && (
          <MovieSearch
            initialQuery={
              new URLSearchParams(
                window.location.search
              ).get("query") || ""
            }
          />
        )}

        {/^\/elokuvat\/\d+$/.test(currentPath) && (
          <MovieDetails user={user} />
        )}

        {/* Ryhmät-sivu */}
        {currentPath === "/ryhmat" && (
          <>
            <GroupHero />

            {!checkingLogin && (
              user ? (
                <section
                  style={{
                    maxWidth: "800px",
                    margin: "30px auto",
                    padding: "20px",
                  }}
                >
                  <h2>Omat ryhmät</h2>

                  {loadingGroups && (
                    <p>Ladataan ryhmiä...</p>
                  )}

                  {groupsError && (
                    <p role="alert">{groupsError}</p>
                  )}

                  {!loadingGroups &&
                    !groupsError &&
                    groups.length === 0 && (
                      <p>
                        Et kuulu vielä yhteenkään ryhmään.
                      </p>
                    )}

                  {!loadingGroups &&
                    !groupsError &&
                    groups.length > 0 && (
                      <>
                        <p>
                          Valitse ryhmä avataksesi keskustelun.
                        </p>

                        <div
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: "10px",
                            marginBottom: "20px",
                          }}
                        >
                          {groups.map((group) => (
                            <button
                              key={group.group_id}
                              type="button"
                              onClick={() =>
                                setSelectedGroupId(
                                  group.group_id
                                )
                              }
                              style={{
                                padding: "10px 16px",
                                cursor: "pointer",
                                borderRadius: "8px",
                                border:
                                  selectedGroupId ===
                                  group.group_id
                                    ? "2px solid #4caf50"
                                    : "1px solid #aaa",
                              }}
                            >
                              {group.group_name}
                            </button>
                          ))}
                        </div>
                      </>
                    )}

                  {!loadingGroups &&
                    !groupsError &&
                    groups.some(
                      (group) =>
                        group.group_id === selectedGroupId
                    ) && (
                      <GroupChat
                        key={selectedGroupId}
                        groupId={selectedGroupId}
                        currentUserId={user.id}
                      />
                    )}
                </section>
              ) : (
                <p>
                  Kirjaudu sisään käyttääksesi
                  ryhmäkeskustelua.
                </p>
              )
            )}
          </>
        )}

        {currentPath === "/profiili" &&
          !checkingLogin && (
            <ProfilePage user={user} />
          )}

        {currentPath === "/kayttajat" && (
          <UserSearch />
        )}

        {/^\/kayttajat\/\d+$/.test(currentPath) && (
          <PublicProfile />
        )}

        {currentPath === "/profiili/rekisteroidy" && (
          <Register />
        )}

        {currentPath === "/listat" && <Lists/>}

        {/^\/listat\/\d+$/.test(currentPath) && <ListDetails />}

        {currentPath === "/kirjaudu" &&
          !checkingLogin &&
          (user ? (
            <>
              <h2>Olet kirjautunut sisään!</h2>
              <p>Tervetuloa, {user.name}!</p>
              <Logout />
            </>
          ) : (
            <Login />
          ))}

        {currentPath === "/about-us" && (
          <AboutUs />
        )}
      </main>

      <Footer />
    </div>
  );
}

export default App;