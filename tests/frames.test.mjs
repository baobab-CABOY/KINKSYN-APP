import test from 'node:test';
import assert from 'node:assert/strict';
import { SUPPORTER_FRAMES, supporterFrame } from '../js/beta/supporter-frames.js';
import { buildExportSvg } from '../js/beta/export-image.js';
import { SUPPORTER_LOOK } from '../js/config.js';

test('supporter frames: six, valid, same content, off by default, never on a neutral image', () => {
  assert.equal(SUPPORTER_LOOK, false);
  assert.equal(new Set(SUPPORTER_FRAMES.map(f => f.id)).size, 6);
  const src = '<svg viewBox="0 0 800 800"><rect x="1" y="2" width="3" height="4"/></svg>';
  for (const f of SUPPORTER_FRAMES) {
    const { svg, width, height } = buildExportSvg(src, { title: 'A<b', supporter: true, frame: f.id });
    assert.ok(svg.includes('<rect x="1" y="2" width="3" height="4"/>') && svg.includes('SUPPORTER') && svg.includes('A&lt;b'), f.id);
    assert.ok(!/NaN|undefined|Infinity/.test(svg) && width > 0 && height > width, f.id);
    assert.equal(supporterFrame({ inner: '', x: 0, y: 0, w: 800, h: 800, size: 100, title: '', frame: f.id }).svg, supporterFrame({ inner: '', x: 0, y: 0, w: 800, h: 800, size: 100, title: '', frame: f.id }).svg);
  }
  assert.ok(!buildExportSvg(src, { neutral: true, supporter: true }).svg.includes('SUPPORTER'));
  assert.ok(!buildExportSvg(src, {}).svg.includes('SUPPORTER'));
});
