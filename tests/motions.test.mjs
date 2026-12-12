import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { readCatalog, defaultRoot } from '../motions/catalog.mjs';

const snapshot = JSON.parse(await readFile(new URL('../motions/catalog.json', import.meta.url), 'utf8'));
const byNo = new Map(snapshot.map(row => [row.number, row]));

test('H2 的固定编号保留退役位置，500 项唯一并按编号排列', () => {
  assert.deepEqual(snapshot.map(row => row.number),
    Array.from({length:501}, (_, n) => n + 1).filter(n => n !== 115));
  assert.equal(new Set(snapshot.map(row => row.id)).size, 500);
  assert.ok(!snapshot.some(row => row.id === 'sit-up'));
  assert.equal(byNo.get(116).id, 'bicycle-crunch');
  assert.equal(byNo.get(501).id, 'battle-rope-outside-circles');
});

test('人工确认、修订待复核与其他待审分开记录', () => {
  const counts = {confirmed: 0, revised: 0, pending: 0};
  for (const row of snapshot) counts[row.status]++;
  assert.deepEqual(counts, {confirmed:43, revised:93, pending:364});
  for (const n of [10,21,116,285,320]) assert.equal(byNo.get(n).status, 'revised', '#' + n);
  for (const n of [362,384,493,501]) assert.equal(byNo.get(n).status, 'pending', '#' + n);
});

test('动作数据、关键帧、缩略图和动作标签均可用', () => {
  assert.equal(new Set(snapshot.map(row => row.category)).size, 12);
  assert.equal(snapshot.filter(row => row.isometric).length, 25);
  assert.equal(snapshot.reduce((n,row) => n + row.frames.length, 0), 2112);
  assert.deepEqual(snapshot.filter(row => !row.frames.length).map(row => row.number), [23,24,25,26,27]);
  for (const row of snapshot) {
    for (const field of ['id','name','en','description','category']) assert.ok(row[field].trim(), row.id);
    assert.ok(row.category !== '其他动作' && row.tags.length, row.id);
    const source = [row.name, row.description, ...row.frames.map(frame => frame.label)].join(' ');
    for (const term of row.tags) assert.ok(source.includes(term), row.id + ' ' + term);
    assert.equal(new Set(row.tags).size, row.tags.length, row.id);
    assert.ok(row.durationMs > 0 && row.poster >= 0 && row.poster <= 1, row.id);
    if (row.isometric) assert.equal(row.poster, 0);
    if (row.frames.length) assert.ok(row.frames.some(f => f.phase === row.poster), row.id);
    for (const {phase,label} of row.frames) {
      assert.ok(label.trim() && phase >= 0 && phase <= 1, row.id);
    }
  }
});

test('双脚跳箱和上台阶的关键姿态保留原始相位', () => {
  for (const [n,id,phase,label,term] of [
    [20,'box-jump',.225,'腾空收腿','跳箱'],
    [51,'step-up',.2,'左脚踏稳','台阶'],
  ]) {
    const row = byNo.get(n);
    assert.equal(row.id, id);
    assert.equal(row.status, 'confirmed');
    assert.equal(row.poster, phase);
    assert.ok(row.frames.some(f => f.phase === phase && f.label === label));
    assert.ok(row.tags.includes(term));
  }
});

test('每项动作与已固定的子模块版本一致', async () => {
  const live = await readCatalog(defaultRoot);
  assert.deepEqual(live, snapshot);
});
