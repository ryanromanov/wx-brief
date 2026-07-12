import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseSections, classifySection } from '../src/fetch.ts';

test('classifySection tags AVIATION and MARINE as secondary', () => {
  assert.equal(classifySection('AVIATION'), 'secondary');
  assert.equal(classifySection('MARINE'), 'secondary');
  assert.equal(classifySection('aviation discussion'), 'secondary');
});

test('classifySection tags everything else as primary', () => {
  assert.equal(classifySection('SYNOPSIS'), 'primary');
  assert.equal(classifySection('NEAR TERM'), 'primary');
  assert.equal(classifySection('LONG TERM'), 'primary');
});

test('parseSections splits on .NAME... headers', () => {
  const text = ['.SYNOPSIS...', 'Quiet weather expected.', '.NEAR TERM...', 'Clear skies tonight.'].join('\n');

  const sections = parseSections(text);

  assert.equal(sections.length, 2);
  assert.equal(sections[0].name, 'SYNOPSIS');
  assert.equal(sections[0].content, 'Quiet weather expected.');
  assert.equal(sections[1].name, 'NEAR TERM');
  assert.equal(sections[1].content, 'Clear skies tonight.');
});

test('parseSections captures text on the header line itself', () => {
  const text = '.SYNOPSIS...A cold front will move through the area.\nMore details follow.';

  const sections = parseSections(text);

  assert.equal(sections.length, 1);
  assert.equal(sections[0].content, 'A cold front will move through the area.\nMore details follow.');
});

test('parseSections flushes on && and $$ delimiters', () => {
  const text = ['.SYNOPSIS...', 'Line one.', '&&', '.AVIATION...', 'VFR conditions.', '$$'].join('\n');

  const sections = parseSections(text);

  assert.equal(sections.length, 2);
  assert.equal(sections[0].name, 'SYNOPSIS');
  assert.equal(sections[0].priority, 'primary');
  assert.equal(sections[1].name, 'AVIATION');
  assert.equal(sections[1].priority, 'secondary');
});

test('parseSections handles a qualifier after the section name', () => {
  const text = '.NEAR TERM /THROUGH TONIGHT/...\nClear and cold.';

  const sections = parseSections(text);

  assert.equal(sections.length, 1);
  assert.equal(sections[0].name, 'NEAR TERM /THROUGH TONIGHT/');
});

test('parseSections ignores text before the first header', () => {
  const text = 'preamble line\n.SYNOPSIS...\nContent.';

  const sections = parseSections(text);

  assert.equal(sections.length, 1);
  assert.equal(sections[0].name, 'SYNOPSIS');
});

test('parseSections returns an empty array for text with no headers', () => {
  assert.deepEqual(parseSections('just some random text\nwith no headers'), []);
});
