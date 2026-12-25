// Central app object: state fields + feature method mixins.
// Every method uses `this` (=== app). Inline onclick="app.x()" handlers rely on window.app (set in main.js).
import { shellMethods } from './ui/shell.js';
import { defaultBeta, defaultBetaPrivate } from './beta/store.js';
import { betaFlowMethods } from './beta/flow.js';
import { betaActionMethods } from './beta/actions.js';
import { betaShellView } from './beta/views/shell-view.js';
import { betaQuestionView } from './beta/views/question-view.js';
import { betaConceptEditorView } from './beta/views/concept-editor.js';
import { betaMapView } from './beta/views/map-view.js';
import { betaDataViews } from './beta/views/data-views.js';
import { betaChecklistView } from './beta/views/checklist-view.js';
import { betaWheelRadarView } from './beta/views/wheel-radar.js';
import { betaArchetypesView } from './beta/views/archetypes-view.js';
import { betaNegotiationView } from './beta/views/negotiation-view.js';
import { negotiationMethods } from './beta/negotiation/actions.js';
import { betaNegotiationCardsView } from './beta/views/negotiation-cards.js';
import { toolkitActionMethods } from './beta/toolkit/actions.js';
import { betaToolkitView } from './beta/views/toolkit-view.js';
import { betaToolkitCustomView } from './beta/views/toolkit-custom.js';
import { betaLibraryView } from './beta/views/library-view.js';
import { betaTreeView } from './beta/views/tree-view.js';
import { betaJourneysView } from './beta/views/journeys-view.js';
import { betaTiersView } from './beta/views/tiers-view.js';
import { tourMethods } from './beta/tour.js';
import { betaHomeView } from './beta/views/home-view.js';
import { backButtonMethods } from './features/back-button.js';
import { betaTutorialView } from './beta/views/tutorial-view.js';
import { olderMapMethods } from './features/older-map.js';
import { vaultMethods } from './features/vault.js';
import { backupMethods } from './features/backup.js';
import { frontDoorMethods } from './features/front-door.js';
import { quickHideMethods } from './features/quick-hide.js';
import { voiceMethods } from './features/voice.js';
import { helpMethods } from './features/help.js';
import { landingView } from './views/landing.js';

export const app = {
  view: 'landing',
  // First version of the app (retired): kept in the vault and readable (features/older-map.js)
  profile: null,
  savedPartners: [],
  snapshots: [],
  journalEntries: [],
  sharedOld: null, // a first-version link that was opened: shown, never saved
  vaultPassphrase: null,
  vaultStatus: 'empty', // 'empty' | 'unlocked' | 'locked'
  vaultExtras: {},
  pendingViewAfterUnlock: null,
  // Beta (separate model — never fed into legacy scoring, archetypes or Dyad)
  beta: defaultBeta(),
  betaPrivate: defaultBetaPrivate(), // boundaries: isolated from map, exports, share links, Dyad
  betaContent: null,
  betaRoute: 'home', // home | snapshot | deep | map | checklist | archetypes | negotiate | toolkit | library | data
  betaSpace: 'map', // open moon page (data/spaces-v1.js)
  homeGuide: null, // guide step on the home page
  betaDeepModule: null,
  betaOpenConcept: null, // concept expanded in Deep Map B
  betaNotebookOpen: false, // session-only reveal of the private notebook
  betaMap: { selected: null, mode: 'graph', rot: null, wheelChecklist: false, radarAll: false, domains: null, states: null, showUnanswered: true, collapsed: [], expanded: [], allBranches: false, minWarmth: 0, search: '', editing: false, filtersOpen: false, view: null },
  betaDemo: null, // { kind, stash:{beta,betaPrivate} } while a demo profile is shown (never saved)
  betaConfirmDelete: false,
  betaChecklistUi: null,
  betaArchetypeUi: null, // archetypes library UI: { search, area, open[], why[] } (view-only)
  betaMapMoreViews: false, // map page: the four extra views are unfolded (screen only)
  nego: null, // negotiation in progress (session only; saved only on explicit consent → betaPrivate.negotiations)
  negoDraft: null,
  negoCardsOpen: false, // flash-card panel on question steps
  negoCardFullWho: null, // 'a' | 'b' while a card is shown full screen (scene mode)
  tkUi: null, // toolkit UI (session only): open tool, log draft, searches — data itself is betaPrivate.toolkit
  libUi: null, // library UI: open article, area filter, search
  journeyUi: null, // example journeys page: { open } (data loads through betaDemo, never saved)
  tutorialUi: null, // tutorial: { chapter } (progress itself is beta.tutorial, non-sensitive)
};

Object.assign(
  app,
  shellMethods,
  olderMapMethods,
  vaultMethods,
  helpMethods,
  voiceMethods,
  backupMethods,
  frontDoorMethods,
  quickHideMethods,
  landingView,
  betaFlowMethods,
  betaActionMethods,
  betaShellView,
  betaQuestionView,
  betaConceptEditorView,
  betaMapView,
  betaDataViews,
  betaChecklistView,
  betaWheelRadarView,
  betaArchetypesView,
  betaNegotiationView,
  negotiationMethods,
  betaNegotiationCardsView,
  toolkitActionMethods,
  betaToolkitView,
  betaToolkitCustomView,
  betaLibraryView,
  betaTreeView,
  betaJourneysView,
  betaTutorialView,
  betaHomeView,
  betaTiersView,
  tourMethods,
  backButtonMethods
);
