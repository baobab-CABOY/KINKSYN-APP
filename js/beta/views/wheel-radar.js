// Wheel + radargram mixin (split into wheel-view.js and radar-view.js; helpers in wheel-radar-shared.js).
import { betaExportImageMethods } from '../export-image.js';
import { betaWheelView } from './wheel-view.js';
import { betaRadarView } from './radar-view.js';

export * from './wheel-radar-shared.js';
export const betaWheelRadarView = { ...betaExportImageMethods, ...betaWheelView, ...betaRadarView };
