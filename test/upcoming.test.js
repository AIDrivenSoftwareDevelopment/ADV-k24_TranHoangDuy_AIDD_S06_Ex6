const test = require('node:test');
const assert = require('node:assert/strict');
const { startApp } = require('./helpers');

test('GET /tasks/upcoming: việc chưa xong đến hạn trong 7 ngày, gần hạn nhất trước, cùng hạn xếp id nhỏ trước', async () => {
  const app = await startApp({
    today: '2026-12-07',
    tasks: [
      { id: 1, title: 'Gửi báo cáo', assignee_id: 2, due_date: '2026-12-12', done: false },
      { id: 5, title: 'Rà soát tài liệu', assignee_id: 1, due_date: '2026-12-09', done: false },
      { id: 2, title: 'Chuẩn bị demo', assignee_id: 2, due_date: '2026-12-09', done: false },
      { id: 3, title: 'Đã xong', assignee_id: 3, due_date: '2026-12-08', done: true },
      { id: 4, title: 'Còn xa', assignee_id: 1, due_date: '2026-12-27', done: false },
      { id: 6, title: 'Quá hạn hôm qua', assignee_id: 1, due_date: '2026-12-06', done: false },
      { id: 7, title: 'Không có hạn', assignee_id: 2, due_date: null, done: false },
    ],
  });
  try {
    const r = await app.call('GET', '/tasks/upcoming');
    assert.equal(r.status, 200);
    assert.deepEqual(
      r.body.map(t => [t.id, t.days_left]),
      [[2, 2], [5, 2], [1, 5]],
    );
    assert.equal('daysLeft' in r.body[0], false);

    const r3 = await app.call('GET', '/tasks/upcoming?days=3');
    assert.equal(r3.status, 200);
    assert.deepEqual(
      r3.body.map(t => [t.id, t.days_left]),
      [[2, 2], [5, 2]],
    );
  } finally {
    await app.close();
  }
});

test('GET /tasks/upcoming?days=... ngoài 1 đến 30 bị từ chối', async () => {
  const app = await startApp({ today: '2026-12-07' });
  try {
    for (const days of ['0', '31', 'abc', '']) {
      const r = await app.call('GET', `/tasks/upcoming?days=${days}`);
      assert.equal(r.status, 400);
      assert.equal(r.body.error.code, 'INVALID_QUERY');
    }
  } finally {
    await app.close();
  }
});
