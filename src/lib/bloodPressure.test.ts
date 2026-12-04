/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { BP_CATEGORY_INFO, bpCategory } from './bloodPressure.ts';

test('not elevated: systolic < 120 and diastolic < 70', () => {
  assert.equal(bpCategory(119, 69), 'not_elevated');
  assert.equal(bpCategory(100, 60), 'not_elevated');
});

test('elevated: systolic 120–139 or diastolic 70–89', () => {
  assert.equal(bpCategory(120, 60), 'elevated');
  assert.equal(bpCategory(139, 65), 'elevated');
  assert.equal(bpCategory(110, 70), 'elevated');
  assert.equal(bpCategory(110, 89), 'elevated');
});

test('hypertension range: systolic >= 140 or diastolic >= 90', () => {
  assert.equal(bpCategory(140, 80), 'hypertension');
  assert.equal(bpCategory(179, 80), 'hypertension');
  assert.equal(bpCategory(130, 90), 'hypertension');
  assert.equal(bpCategory(130, 109), 'hypertension');
});

test('very high: systolic >= 180 or diastolic >= 110', () => {
  assert.equal(bpCategory(180, 80), 'very_high');
  assert.equal(bpCategory(130, 110), 'very_high');
  assert.equal(bpCategory(200, 120), 'very_high');
});

test('the higher of the two values decides the category', () => {
  assert.equal(bpCategory(118, 92), 'hypertension');
  assert.equal(bpCategory(145, 65), 'hypertension');
});

test('only "very high" carries the safety advice', () => {
  assert.equal(BP_CATEGORY_INFO.very_high.advice, 'If you feel unwell, seek medical help now.');
  for (const key of ['not_elevated', 'elevated', 'hypertension'] as const) {
    assert.equal(BP_CATEGORY_INFO[key].advice, undefined);
  }
});
