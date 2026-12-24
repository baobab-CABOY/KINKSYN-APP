// App-wide constants.
export const VAULT_STORAGE_KEY = 'synapse_v4_vault';
export const APP_VERSION = '0.13.0-beta';

// Ask "set a passphrase?" before the first private note / boundary / hard limit.
// Owner decision 2026-12-10: ON (toolkit holds health, repair and drop notes). Asked once per session;
// "Continue without encryption" stays available. Tests that don't exercise it set app.privatePromptEnabled = false.
export const PRIVATE_WRITE_PROMPT = true;

// Feedback, ideas, polls and desk.html (docs/FEEDBACK.md). Both values are public by design: the database rules decide
// who can do what. Empty = not connected: the live site hides the page, other places show an example.
export const FEEDBACK = { url: '', key: '' };

// The supporter look for saved images (owner decision 2026-12-23: designed, not offered, nothing for sale).
export const SUPPORTER_LOOK = false;
