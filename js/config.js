// App-wide constants.
export const VAULT_STORAGE_KEY = 'synapse_v4_vault';
export const APP_VERSION = '0.12.0-beta';

// Ask "set a passphrase?" before the first private note / boundary / hard limit.
// Owner decision 2026-12-10: ON (toolkit holds health, repair and drop notes). Asked once per session;
// "Continue without encryption" stays available. Tests that don't exercise it set app.privatePromptEnabled = false.
export const PRIVATE_WRITE_PROMPT = true;
