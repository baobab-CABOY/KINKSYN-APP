// App-wide constants.
export const VAULT_STORAGE_KEY = 'synapse_v4_vault';
export const APP_VERSION = '0.13.1-beta';

// Ask "set a passphrase?" before the first private note / boundary / hard limit.
// Owner decision 2026-12-10: ON (toolkit holds health, repair and drop notes). Asked once per session;
// "Continue without encryption" stays available. Tests that don't exercise it set app.privatePromptEnabled = false.
export const PRIVATE_WRITE_PROMPT = true;

// Feedback, ideas, polls and desk.html (docs/FEEDBACK.md). Both values are public by design: the database rules decide
// who can do what. Only `site` is connected: any other address (preview, tests)
// shows an example and sends nothing. Empty url = the live site hides the page.
export const FEEDBACK = { url: 'https://qhsghvlyudalvcfkpyno.supabase.co', key: 'sb_publishable_7evbw636-PePIdk8zlZPKQ_v3Hfo2TR', site: 'baobab-caboy.github.io' };

// The supporter look for saved images (owner decision 2026-12-23: designed, not offered, nothing for sale).
export const SUPPORTER_LOOK = false;
