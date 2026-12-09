import heroBackground from "../assets/images/hero-background.jpg";
import "./AboutUs.css";

const features = [
  {
    number: "01",
    title: "Löydä",
    description:
      "Tutustu kaikkeen ajattomista klassikoista indie-elokuvien piilotettuihin helmiin. Löydä seuraava suosikkisi elokuvahaun ja monipuolisten suodattimien avulla.",
    className: "about-feature-discover",
  },
  {
    number: "02",
    title: "Jaa",
    description:
      "Anna mielipiteillesi merkitystä. Arvostele elokuvia, kirjoita arvioita ja vaihda suosituksia muiden elokuvaharrastajien kanssa.",
    className: "about-feature-share",
  },
  {
    number: "03",
    title: "Yhdisty",
    description:
      "Tapaa ihmisiä, joilla on samat kiinnostuksen kohteet. Liity keskusteluihin, löydä yhteisöjä ja tee elokuvailloista sosiaalisempia.",
    className: "about-feature-connect",
  },
];

const team = [
  {
    name: "Ella",
    initials: "E",
    github: "https://github.com/kanelietana",
    linkedin: "",
  },
  {
    name: "Jami",
    initials: "J",
    github: "https://github.com/jamsaa1",
    linkedin: "",
  },
  {
    name: "Kaj",
    initials: "K",
    github: "https://github.com/natejak",
    linkedin: "https://www.linkedin.com/in/zelech/",
  },
  {
    name: "Nhi",
    initials: "N",
    github: "https://github.com/nhiiluong",
    linkedin: "",
  },
];

function AboutUs() {
  return (
    <div className="moviety-about">
      {/* HERO */}
      <header
        className="moviety-about-hero"
        style={{
          backgroundImage: `
            linear-gradient(
              90deg,
              rgba(20, 20, 18, 0.82) 0%,
              rgba(20, 20, 18, 0.36) 65%,
              rgba(20, 20, 18, 0.12) 100%
            ),
            url("${heroBackground}")
          `,
        }}
      >
        <div className="moviety-about-hero-inner">
          <p className="about-eyebrow">TERVETULOA MOVIETYYN</p>

          <h1>
            Elokuvat tuovat
            <br />
            meidät <em>yhteen.</em>
          </h1>

          <p className="about-hero-description">
            Löydä elokuvia. Jaa mielipiteitä. Tutustu ihmisiin.
          </p>

          <a className="about-hero-link" href="/elokuvat">
            Tutustu elokuviin
            <span aria-hidden="true">↗</span>
          </a>
        </div>

        <div className="about-hero-index" aria-hidden="true">
          TARINA, JOKA ANSAITSEE TULLA JAETUKSI / 2026
        </div>
      </header>

      {/* INTRO */}
      <section className="about-introduction">
        <div className="about-intro-heading">
          <span className="about-section-kicker">01 / TARINAMME</span>

          <h2>
            Enemmän kuin
            <br />
            <span>elokuvia.</span>
          </h2>
        </div>

        <div className="about-intro-content">
          <span className="about-intro-asterisk" aria-hidden="true">
            ✳
          </span>

          <p>
            Tervetuloa elokuvayhteisöömme, paikkaan jossa elokuvien ystävät
            kokoontuvat löytämään uusia suosikkeja, jakamaan ajatuksiaan ja
            tutustumaan toisiinsa elokuvien taian kautta.
          </p>

          <p>
            Piditpä sitten toiminnantäyteisistä menestyselokuvista, ajattomista
            klassikoista, romanttisista komedioista tai indie-elokuvien
            piilotetuista helmistä, Moviety tekee elokuvien tutkimisesta
            henkilökohtaisempaa ja hauskempaa.
          </p>
        </div>
      </section>

      {/* FEATURES */}
      <section className="about-experience">
        <div className="about-section-heading">
          <div>
            <span className="about-section-kicker">02 / KOKEMUS</span>

            <h2>
              Sinun elokuvamaailmasi,
              <br />
              <span>sinun tavallasi.</span>
            </h2>
          </div>

          <p>
            Yksi paikka tarinoiden löytämiseen, itsensä ilmaisemiseen ja
            samanhenkisten ihmisten kohtaamiseen.
          </p>
        </div>

        <div className="about-features">
          {features.map((feature) => (
            <article
              key={feature.number}
              className={`about-feature ${feature.className}`}
            >
              <div className="about-feature-top">
                <span>{feature.number} / 03</span>
                <span aria-hidden="true">✳</span>
              </div>

              <div className="about-feature-body">
                <h3>
                  {feature.title}
                  <span>.</span>
                </h3>
                <p>{feature.description}</p>
              </div>

              <div className="about-feature-bottom" aria-hidden="true">
                MOVIETY-KOKEMUS
                <span>↗</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* STATEMENT */}
      <section className="about-statement">
        <span className="about-section-kicker">MOVIETYN IDEA</span>

        <blockquote>
          Hyvät elokuvat ovat vielä
          <br />
          parempia, kun ne <em>jaetaan.</em>
        </blockquote>

        <p>
          Tavoitteemme on yksinkertainen: tuoda elokuvien ystävät yhteen ja
          tehdä elokuvien löytämisestä, niistä keskustelemisesta ja niiden
          kokemisesta sosiaalisempaa.
        </p>

        <div className="about-statement-decoration" aria-hidden="true">
          ✳
        </div>
      </section>

      {/* TEAM */}
      <section className="about-team-section">
        <div className="about-section-heading">
          <div>
            <span className="about-section-kicker">03 / IHMISET</span>

            <h2>
              Tutustu
              <br />
              <span>tekijöihin.</span>
            </h2>
          </div>

          <p>Neljä tieto- ja viestintätekniikan opiskelijaa. Yksi yhteinen projekti.</p>
        </div>

        <div className="about-team-grid">
          {team.map((member, index) => (
            <article className="about-member" key={member.name}>
              <div className="about-member-avatar">
                <span>{member.initials}</span>
                <span className="about-member-number">0{index + 1}</span>
              </div>

              <div className="about-member-info">
                <h3>{member.name}</h3>
                <p>Kehitystiimi</p>

                <div className="about-member-socials">
                  {member.github ? (
                    <a
                      href={member.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="about-social-link about-social-github"
                      aria-label={`${member.name}: GitHub`}
                    >
                      GitHub ↗
                    </a>
                  ) : (
                    <span className="about-social-link about-social-disabled">
                      GitHub
                    </span>
                  )}

                  {member.linkedin ? (
                    <a
                      href={member.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="about-social-link about-social-linkedin"
                      aria-label={`${member.name}: LinkedIn`}
                    >
                      LinkedIn ↗
                    </a>
                  ) : (
                    <span className="about-social-link about-social-disabled">
                      LinkedIn
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* PROJECT INFORMATION */}
      <section className="about-project-section">
        <div className="about-project-heading">
          <span className="about-section-kicker">04 / PROJEKTIN TAUSTALLA</span>

          <h2>
            Oppimisen vuoksi tehty.
            <br />
            Elokuvien ystäville rakennettu.
          </h2>
        </div>

        <div className="about-project-details">
          <div className="about-project-fact">
            <span>OPPILAITOS</span>
            <strong>Oulun ammattikorkeakoulu</strong>
            <small className="about-programme-finnish">
              Oulu University of Applied Sciences
            </small>
          </div>

          <div className="about-project-fact">
            <span>KOULUTUSOHJELMA</span>
            <strong>Tieto- ja viestintätekniikka</strong>
            <small className="about-programme-finnish">
              ICT Engineering
            </small>
          </div>

          <div className="about-project-fact">
            <span>PROJEKTI</span>
            <strong>Web-sovelluksen kehittäminen</strong>
            <small className="about-programme-finnish">
              Web Application Development
            </small>
          </div>

          <div className="about-project-fact">
            <span>VUOSI</span>
            <strong>2026</strong>
          </div>
        </div>

        <p className="about-project-note">
          Moviety on Oulun ammattikorkeakoulun (OAMK) tieto- ja
          viestintätekniikan opiskelijoiden toteuttama opinto- ja
          esittelyprojekti. Projektia ei ole tarkoitettu kaupalliseen käyttöön.
        </p>

        <p className="about-project-note">
          Elokuvatiedot ja kuvat voivat olla peräisin kolmansien osapuolten
          palveluista, kuten The Movie Database (TMDB) -palvelusta. Tämä tuote
          käyttää TMDB:n rajapintaa, mutta TMDB ei ole hyväksynyt tai
          sertifioinut sitä.
        </p>
      </section>

      {/* FINAL CTA */}
      <section className="about-final-cta">
        <span>SEURAAVA SUOSIKKIELOKUVASI ODOTTAA</span>

        <h2>
          Valmiina
          <br />
          seuraavaan kohtaukseen?
        </h2>

        <a href="/elokuvat">
          Tutustu elokuviin
          <span aria-hidden="true">↗</span>
        </a>
      </section>
    </div>
  );
}

export default AboutUs;