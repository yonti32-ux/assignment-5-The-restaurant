import assert from 'node:assert/strict';
import test from 'node:test';
import chef from '../worker/worker.js';

const dishes = [
  [1, 'עוגת גזר', true, 'אגוזי מלך'],
  [2, 'סלט ירקות', false, 'אין בו אגוזים'],
  [3, 'עוגיות שיבולת שועל', true, 'אגוזי לוז'],
];

for (const [id, name, nuts, detail] of dishes) {
  test(name, async () => {
    const response = await chef.fetch(new Request(`https://chef.test/?dish=${id}`));
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), '*');
    const result = await response.json();
    assert.equal(result.dish, name);
    assert.equal(result.nuts, nuts);
    assert.ok(result.answer.startsWith(nuts ? 'כן' : 'לא'));
    assert.ok(result.answer.includes(detail));
  });
}

for (const query of ['', '?dish=99']) {
  test(query || 'missing dish', async () => {
    const response = await chef.fetch(new Request(`https://chef.test/${query}`));
    assert.equal(response.status, 404);
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), '*');
    const result = await response.json();
    assert.ok(result.error);
    assert.equal(result.nuts, undefined);
  });
}

test('only GET is supported', async () => {
  const response = await chef.fetch(new Request('https://chef.test/?dish=1', { method: 'POST' }));
  assert.equal(response.status, 405);
  assert.equal(response.headers.get('Allow'), 'GET');
});
