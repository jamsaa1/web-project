import Logout from '../Logout'
import './ProfilePage.css'

export default function ProfilePage({ user }) {
  return (
    <div className="profiilisivu">
      <h1 id="Otsikko">Oma profiili</h1>

      {user ? (
        <>
          <div className="profiilitiedot">
            <div className="profiilikuva">👤</div>
            <h2>{user.name}</h2>
          </div>

          <div className="profiilisisalto">
            <section className="profiiliosio">
              <h3>Omat listat (0)</h3>
              <p>Sinulla ei ole vielä elokuvalistoja.</p>
            </section>

            <section className="profiiliosio">
              <h3>Omat ryhmät (0)</h3>
              <p>Et kuulu vielä yhteenkään ryhmään.</p>
            </section>
          </div>

          <div className="toimintoNapit">
            <Logout />
          </div>
        </>
      ) : (
        <div className="toimintoNapit">
          <a href="/kirjaudu" className="nav-link">
            Kirjaudu sisään
          </a>

          <a href="/profiili/rekisteroidy" className="nav-link">
            Rekisteröidy
          </a>
        </div>
      )}
    </div>
  )
}
