import { useEffect, useState } from "react";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import GroupsPage from "./components/GroupsPage";
import MovieSearch from "./components/MovieSearch";
import RecommendedMovies from "./components/RecommendedMovies";
import RecentReviews from "./components/RecentReviews";
import ProfilePage from "./components/profileComponents/ProfilePage";
import UserSearch from "./components/profileComponents/UserSearch";
import PublicProfile from "./components/profileComponents/PublicProfile";
import Register from "./components/profileComponents/Register";
import MovieDetails from "./components/MovieDetails";
import ListDetails from "./components/ListDetails";
import GroupHero from "./components/GroupHero";
import AboutUs from "./components/AboutUs";
import GroupDetails from "./components/GroupDetails";
import Footer from "./components/Footer";
import Logout from "./components/Logout";
import Lists from "./components/Lists";
import Login from "./components/Login";
import "./App.css";

function App() {
  const currentPath = window.location.pathname;

  const [user, setUser] = useState(null);
  const [checkingLogin, setCheckingLogin] = useState(true);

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
                <a href="/listat" className="lista">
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

        {/* Ryhmien pääsivu */}
        {currentPath === "/ryhmat" && !checkingLogin && (
          <GroupsPage user={user} />
        )}

        {/* Yksittäisen ryhmän oma sivu */}
        {/^\/ryhmat\/\d+$/.test(currentPath) &&
          !checkingLogin && (
            <GroupDetails user={user} />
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

        {currentPath === "/listat" && <Lists />}

        {/^\/listat\/\d+$/.test(currentPath) && (
          <ListDetails />
        )}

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