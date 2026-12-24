# Feedback, ideas, polls and the review desk

- Visitor page: `js/features/voice.js` (home → Feedback, ideas, polls). Owner page: `desk.html` + `js/desk.js`.
- The only code that sends anything: `js/features/voice-api.js`. It never imports the map, the answers or the vault.
- Database: `supabase/migrations/20261223_feedback.sql`. Private schema `voice`; the only doors are 8 functions.
  Test: `npm i --prefix /tmp/pg @electric-sql/pglite && node tools/test-feedback-db.mjs`.
- Not connected (`FEEDBACK` empty in `js/config.js`): hidden on the live site, example content elsewhere.

## To connect (Claude can do 1, 2 and 4)
**Owner decision 2026-12-24: inside the existing project ART-INSIGHTS** (`qhsghvlyudalvcfkpyno`, Canada Central). It has one table
(`items`), one function and no users; no names clash. Status: migration not applied yet, it waits for his click in Supabase's own question.
Free projects are paused after about a week with little use: then the page fails until he restores it.
1. Apply the migration file (name `kinky_synapses_feedback`).
2. Put the project address and its **publishable** key in `js/config.js` → `FEEDBACK`. Never a secret key.
3. Owner: in Supabase → Authentication, add yourself as a user (leave sign-ups as they are: ART-INSIGHTS may need them; a stranger's account opens nothing here), and add
   `https://baobab-caboy.github.io/KINKSYN-APP/desk.html` to the redirect addresses.
4. `insert into voice.owners select id from auth.users where email = '<owner email>';`
5. Send one test message, read it at the desk, delete it. Then complete the contact lines in `privacy.html`.

## Rules
Free text is never public: an idea is rewritten by the owner before it is shown. Vote codes are hashed and never stored
next to a message. A vote can be repeated from another browser: polls guide choices, they prove nothing.
Messages stay until the owner deletes them (owner decision).
