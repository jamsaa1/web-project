# Vaatimusmäärittely: Web project

**Versio:** 0.1   
**Päivämäärä:** 28.10.2026  
**Laatija:** Ryhmä 7
**Tila:** Esimerkkidokumentti – ei oikean asiakkaan hyväksymä

## 1. Tausta ja tavoite

Kaveriporukalla on ollut pitkään jo ryhmä, jossa katsotaan, ehdotetaan ja arvostellaan elokuvia. Ajan mittaa oli vaikea muistaa kaikkia elokuvia mitä oli ehdotettu ja ryhmä kaipaa alustaa, jolla voisi luoda ryhmiä ja jakaa arvosteluja ryhmälleen.

**Tavoite:** Käyttät voivat luoda joko yksityisiä tai julkisia ryhmiä ja kirjoittaa 1-5 tähden arvosteluja muille ryhmän jäsenille. Julkisiin ryhmiin voi liittyä vapaasti, mutta yksityisiin ryhmiin tarvitsee kutsun. Näin ryhmän jäsenet voivat lukea arvosteluja ja keskustella ryhmän chatissa. Käyttäjät voivat luoda/muokata/poistaa/jakaa elokuva listoja itselleen tai ryhmälle.

**Onnistumisen mittarit (sovittava asiakkaan kanssa):**
- Henkilö voi luoda käyttäjän ja kirjautua sivulle omalla sähköpostilla, uniikilla 	käyttäjänimellä ja salasanalla. Käyttäjän voi myös poistaa, joka samalla poistaa kaiken, mitä käyttäjä on luonut.
- Käyttäjä voi liittyä/luoda/kutsua ihmisiä ryhmiin
- Käyttäjä voi kirjoittaa arvosteluja ja antaa 1-5 tähteä elokuvalle
- Käyttäjä näkee missä elokuvateatterissa kyseisen elokuvan näytösaikoja ja 	suoratoistopalveluja, josta elokuvan voi katsoa
- Käyttäjä voi hakea elokuvia nimellä, sekä elokuvan kategorian, vuoden ja näyttelijän mukaan, sekä järjestää tulokset suosion tai julkaisujärjestyksen mukaan.


## 2. Käyttäjät ja roolit

| Rooli | Tarve | Oikeudet |
|---|---|---|
| Ryhmän ylläpitäjä | Nähdä muiden käyttäjien arvosteluja. Ylläpitää/moderoida ryhmää. Kutsua muita käyttäjiä ryhmään. Lisätä/poistaa/äänestää elokuvia ryhmän listalla. | Nähdä itsensä ja muiden käyttäjien kirjoittamat arvostelut. Nähdä muut käyttäjät ryhmässä. Poistaa/kutsua käyttäjiä ryhmään. Voi siirtää/antaa ylläpitäjän oikeudet toisille käyttäjille. Voi keskustella chatissä muiden ryhmän jäsenten kanssa. |
| Ryhmän jäsen | Nähdä muiden käyttäjien arvosteluja. Liittyä ryhmiin. Lisätä/poistaa/äänestää elokuvia ryhmän listalla.| Nähdä itsensä ja muiden käyttäjien kirjoittamat arvostelut. Nähdä muut käyttäjät ryhmässä. Poistua ryhmästä. Keskustella chatissä muiden ryhmän jäsenten kanssa. | 


## 3. Käyttötilanne
1. Kirjautunut käyttäjä hakee elokuvan ja avaa sen informaatio sivun.
2. Käyttäjä selaa sivun loppuun luodakseen arvostelun kyseiselle elokuvalle.
3. Käyttäjä valitsee 0.5-5.0 tähteä. Tähdet ovat porrastettu 1 desimaalin tarkkuudelle.
4. Käyttäjä voi halutessaan kirjoittaa arvosteluun tekstiä 5000 merkin edestä.
5. Käyttäjä valitsee onko arvostelu julkinen tai yksityinen, jonka jälkeen sen voi julkaista.


## 4. Toiminnalliset vaatimukset

Jokaisella vaatimuksella on yksilöllinen tunniste. **Must** tarkoittaa ensimmäisen käyttökelpoisen version kannalta välttämätöntä, **Should** tärkeää mutta lykättävissä olevaa ja **Could** mahdollista lisäominaisuutta.

| ID | Vaatimus | Prioriteetti |
|---|---|---|
| US-01 | Käyttäjätilin luominen. | MUST
| US-02 | Sisään- ja uloskirjautuminen. | MUST
| US-03 | Käyttäjän oma profiili sivu. | MUST
| US-04 | Vieraskäyttöoikeudet. | MUST
| US-05 | Hakukenttä elokuville. | MUST 
| US-06 | Elokuvan tiedot sivu. | MUST
| US-09 | Omat listat. | MUST
| US-13 | Arvostele elokuvia. | MUST
| US-16 | Luo ryhmiä. | MUST
| US-17 | Kutsu käyttäjiä ryhmään. | MUST
| US-18 | Ryhmän keskeinen elokuvalista. | MUST
| US-19 | Näe ryhmän jäsenten arvosteluja. | MUST
| US-22 | Löydä julkisia ryhmiä. | MUST
| US-31 | Löydä julkisia arvosteluja. | MUST
| US-33 | Sujuva navigaatio. | MUST
| US-34 | Käyttäjälle sopivat virheilmoitukset. | MUST
| US-40 | Liity ja lähde ryhmistä. | MUST
| US-41 | Ryhmien ylläpito-oikeudet. | MUST
|---|---|---|
| US-07 | Edistynyt elokuvien haku. | SHOULD
| US-15 | Arvostelun näkyvyys (julkinen, yksityinen). | SHOULD
| US-21 | Ryhmä chat. | SHOULD
| US-28 | Katsele toisten käyttäjien profiileja. | SHOULD
| US-35 | Salasanan resetointi. | SHOULD
|---|---|---|
| US-08 | Elokuvien saatavuus. | COULD
| US-20 | Ryhmän elokuvalistalla elokuvien äänestäminen. | COULD
| US-32 | Saavutettava käyttöliittymä. | COULD
| US-36 | Käyttäjätilin poistaminen. | COULD
| US-37 | Yksityisyysasetukset. | COULD
| US-38 | Tapahtumien luominen ryhmissä. | COULD
| US-30 | Sosiaalinen sivu. | COULD
|---|---|---|
| US-10 | Suosikkilista elokuville. | WON'T
| US-12 | Omien listojen jakaminen. | WON'T
| US-23 | Seuraa muita käyttäjiä. | WON'T
| US-26 | Monikielinen käyttöliittymä. | WON'T
| US-42 | Estä käyttäjiä. | WON'T

### 4.1 Tarkemmat hyväksymiskriteerit: 
- US-01 | Käyttäjä voi rekisteröityä, jolloin hän syöttää kelvollisen sähköpostiosoitteen, käyttäjänimen, sekä salasanan, jonka tulee olla vähintään 8 merkkiä pitkä. Tämän jälkeen käyttäjä voi kirjautua tililleen.
- US-13 | Omaa arvostelua voi myöhemmin muokata ja käyttäjä voi päättää sen yksityisyydestä.
- US-21 | Ryhmissä voi keskustella muiden jäsenten kanssa ja jakaa elokuvia/arvosteluita. Ryhmät voivat olla joko julkisia tai yksityisiä sekä niissä on admin joka voi hallita ryhmää.
- US-07 | Elokuvia voi hakea myös näyttelijän, vuoden tai genren perusteella.

## 5. Ei-toiminnalliset vaatimukset

Numeeriset rajat ovat **esimerkkitavoitteita**, jotka tulee oikeassa projektissa sopia asiakkaan kanssa ja testata.

| ID | Vaatimus | Todentaminen |
|---|---|---|
| NFR-01 |
| NFR-02 |
| NFR-03 |
| NFR-04 |
| NFR-05 |

## 6. Tiedot ja alustava tietomalli
TBA

## 7. Projektin rajaus
TBA

## 8. Toteutusjärjestys ja alustava viikkosuunnitelma

Tämä on **esimerkkisuunnitelma**, ei asiakkaan hyväksymä aikataulu. Ensimmäinen arvo syntyy, kun tapahtumia voi nähdä ja ilmoittautua niihin; tekniset riippuvuudet, kuten tunnistautuminen, toteutetaan hallitusti tämän ympärille.

| Viikko | Tavoite ja näytettävä tulos |
|---|---|
| 1 | Vaatimukset, tietokantasuunnitelma, backlog ja ensimmäinen Azure-julkaisu hyväksyttyyn pohjaan |
| 2 | Käyttöliittymäsuunnittelua Figmassa ja jotain toiminnallisuutta. |
| 3 | Yksinkertainen elokuvahaku, loput käyttöliittymäsuunnitelusta valmiiksi, API. |
| 4 | Käyttäjärekisteröinti ja kirjautuminen, arvostelut, suositellut elokuvat. |
| 5 | Listat, arvostelut, ryhmä chat, elokuvien tiedot. |
| 6 | Listat, ryhmät + chat, profiilisivut, ryhmien aktiivisuus. |
| 7 | Viimeistely, dokumentit, testaus ja tuotantoversion vakauttaminen |
| 8 | Loppuesitys ja toimivan julkaistun sovelluksen esittely |

**Huom.** Varhaisissa demoissa voidaan käyttää rajattua testikäyttäjää tai testitunnistusta. Oikeat käyttöoikeudet ja turvallisuusvaatimukset on toteutettava ennen todellisten käyttäjien käyttöönottoa.

## 9. Definition of Done – milloin vaatimus on valmis?

Vaatimusta ei merkitä valmiiksi vain siksi, että se toimii kehittäjän omalla koneella. Valmis ominaisuus täyttää kaikki seuraavat ehdot:

- [ ] Toteutus vastaa hyväksyttyjä vaatimuksia ja hyväksymiskriteerejä.
- [ ] Koodi on GitHubissa, katselmoitu ja yhdistetty yhteiseen haaraan.
- [ ] Tarvittavat automaattiset testit menevät läpi.
- [ ] Ominaisuus toimii oikean palvelimen ja tietokannan kanssa.
- [ ] Ominaisuus on julkaistu Azureen ja testattu julkaistusta osoitteesta.
- [ ] Tiimi osaa esitellä ja selittää toteutuksen.
- [ ] Tarvittava dokumentaatio on päivitetty.

## 10. Avoimet kysymykset ja oletukset

| ID | Kysymys asiakkaalle | Tila |
|---|---|---|
| Q-01 | Voiko arvosteluille jättää tykkäyksiä tai kommentteja? | Ominaisuutta ei tarvita projektiin. |
| Q-02 | Tuleeko sovelluksen olla käytettävissä myös mobiililaitteilla? | Se olisi suositeltavaa. |
| Q-03 | Tuleeko käyttäjien pystyä lisäämään toisiaan kaverlistalle? | Ei. |

## 11. Hyväksyntä ja muutosten hallinta

Vaatimusmäärittely käydään asiakkaan kanssa läpi **ennen varsinaisen toteutuksen etenemistä**. Hyväksynnässä tarkistetaan erityisesti tavoitteet, ensimmäisen version rajaus, Must-vaatimukset ja avoimet kysymykset.

| Kenttä | Arvo |
|---|---|
| Asiakkaan edustaja | Lasse Haverinen |
| Hyväksytty versio | 0.1 |
| Hyväksynnän päivämäärä | 1.11.2026 |
| Mahdolliset ehdot | Dokumentti hyväksytty, mutta pieniä muutoksia tulee tehdä. |

Muutokset kirjataan dokumentin versiohistoriaan ja GitHubin backlogiin. Asiakas ja tiimi arvioivat yhdessä niiden vaikutuksen aikatauluun ja prioriteetteihin.

## 12. Versiohistoria

| Versio | Päivä | Muutos |
|---|---|---|
| 0.1 | 28.10.2026 | Alustava vaatimusmäärittely |
| 0.2 | 16.12.2026 | Päivitetty vaatimusmäärittely |

