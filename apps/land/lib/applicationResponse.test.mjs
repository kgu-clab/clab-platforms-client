import assert from 'node:assert/strict';
import test from 'node:test';

import { getApplicationResultState, getApplicationSubmissionState } from './applicationResponse.ts';
import { formatDate } from './format.ts';

test('formats the calendar date sent by the API without using the browser clock', () => {
  assert.equal(formatDate('2027-11-06T00:00:00'), '2027.11.06');
  assert.equal(formatDate('2027-11-06'), '2027.11.06');
  assert.equal(formatDate('invalid'), 'invalid');
});

test('distinguishes result API failures from an explicit rejection', () => {
  const result = { success: true, data: { name: '신청자', isPass: false } };
  assert.equal(getApplicationResultState(result, false), 'rejected');
  assert.equal(getApplicationResultState(result, true), 'error');
  assert.equal(getApplicationResultState({ success: false, data: result.data }, false), 'error');
  assert.equal(
    getApplicationResultState({ success: false, errorMessage: 'NOT_FOUND' }, false),
    'not-found'
  );
  assert.equal(
    getApplicationResultState(
      { success: false, errorMessage: 'INVALID_RECRUITMENT_CLOSURE_WINDOW' },
      false
    ),
    'outside-window'
  );
});

test('distinguishes a backend intake refusal from generic submission failure', () => {
  assert.equal(
    getApplicationSubmissionState({ success: false, errorMessage: 'RECRUITMENT_NOT_ACTIVE' }),
    'inactive'
  );
  assert.equal(getApplicationSubmissionState(undefined), 'error');
  assert.equal(getApplicationSubmissionState({ success: true }), 'submitted');
});
