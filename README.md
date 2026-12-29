# Rideshare: Datenschutz für den Google Play Store

## Checkliste

- [ ] Datenschutzerklärung als öffentliche Webseite veröffentlichen (HTTPS, kein Login, kein Geofencing, kein PDF)
- [ ] URL in der Play Console eintragen
- [ ] Link in der App einbauen (Registrierung und Profil)
- [ ] Kontolöschung in der App einbauen (Konto **und** zugehörige Daten, Sperren reicht nicht)
- [ ] Webseite für Löschanfragen erstellen (mit App- oder Entwicklername)
- [ ] Formular "Datensicherheit" in der Play Console ausfüllen, passend zur Erklärung
- [ ] In der App vor der Identitätsprüfung klar informieren und Zustimmung einholen
- [ ] Text rechtlich prüfen lassen

## Vorlage Datenschutzerklärung

Alles in [Klammern] ausfüllen und gegen die App prüfen.

---

### Datenschutzerklärung der App "Rideshare"

Stand: 29.12.2026

#### 1. Verantwortlich

Efe Bora Saglam, St. Gallen 9000, efebora.saglam@hotmail.com

#### 2. Welche Daten wir bearbeiten

- Konto: E-Mail-Adresse, Anmeldedaten, [Name, Telefon, Profilbild]
- Identitätsprüfung: Ausweisdokument und Selfie, inkl. biometrischem Gesichtsabgleich
- Fahrten: Start, Ziel, Zeiten, Preise, Anfragen, [Standort des Geräts]
- Chat-Nachrichten, Meldungen und Sperren
- Zahlungen und Auszahlungen: Beträge, Status und bei Stripe eingegebene Daten

#### 3. Zweck

Konto, Vermittlung von Fahrten, Zahlungen, Sicherheit und Betrugsschutz.

#### 4. Rechtsgrundlagen (DSGVO)

[Pro Zweck festlegen, z. B. Vertragserfüllung, ausdrückliche Einwilligung für Biometrie, berechtigtes Interesse beim Betrugsschutz]

#### 5. Weitergabe

- Amazon Web Services (Hosting, Login, Datenbank), Region [Region]
- Didit (Identitätsprüfung)
- Stripe (Zahlungen)
- Andere Nutzer: [welche Angaben Fahrer und Passagiere sehen]
- Administratoren: Konto- und Fahrtdaten, Meldungen [und gemeldete Chats]
- Behörden, wenn gesetzlich vorgeschrieben

#### 6. Übermittlung ins Ausland

[Länder und Schutzgarantien]

#### 7. Aufbewahrung

[Dauer je Datenart, auch Ausweisbilder bei Didit]

#### 8. Konto und Daten löschen

In der App unter [Pfad] oder über [URL]. [Was aus gesetzlichen Gründen wie lange gespeichert bleibt]

#### 9. Deine Rechte

Auskunft, Berichtigung, Löschung, Datenherausgabe, Widerspruch und Widerruf einer Einwilligung. Kontakt: [E-Mail]. Du kannst dich auch bei einer Datenschutzbehörde beschweren (in der Schweiz: EDÖB).

---

## Quellen (Google)

- Nutzerdaten-Richtlinie: https://support.google.com/googleplay/android-developer/answer/10144311
- Kontolöschung: https://support.google.com/googleplay/android-developer/answer/13327111
