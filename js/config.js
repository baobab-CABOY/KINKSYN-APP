// App-wide constants.
export const VAULT_STORAGE_KEY = 'synapse_v4_vault';
export const APP_VERSION = '0.7.1-beta';

// Ask "set a passphrase?" before the first private note / boundary / hard limit.
// Owner decision 2026-11-29: off for now (easier testing). Encryption stays optional in the Vault.
export const PRIVATE_WRITE_PROMPT = false;
