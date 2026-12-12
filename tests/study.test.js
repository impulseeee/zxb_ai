import test from "node:test";
import assert from "node:assert/strict";
import {
  blank,
  stop,
  runningMs,
  clock,
  parse,
  ago,
  streak,
} from "../src/store.js";
import { weeks, lessons, questions } from "../src/course.js";
test("每周四项任务与一题检测，全部题目均有有效答案和解析", () => {
  assert.equal(weeks.length, 16);
  assert.equal(lessons.length, 64);
  assert.equal(questions.length, 28);
  weeks.forEach((w) => {
    assert.equal(lessons.filter((l) => l.w === w).length, 4);
    assert.equal(questions[w.i].week, w.i);
  });
  questions.forEach((q, i) => {
    assert.equal(q.id, i);
    assert.ok(q.choices[q.answer]);
    assert.ok(q.why.length > 4);
  });
});
test("暂停时保留时长，恢复后不会重复计算，超时不溢出", () => {
  const s = { ...blank, duration: 1, timer: { elapsed: 0, start: 1000 } };
  const paused = stop(s, 13000);
  assert.equal(paused.log[0].ms, 12000);
  assert.equal(runningMs(paused, 90000), 0);
  const resumed = { ...paused, timer: { ...paused.timer, start: 100000 } };
  assert.equal(runningMs(resumed, 190000), 48000);
  const finish = stop(resumed, 190000);
  assert.equal(finish.timer, null);
  assert.equal(
    finish.log.reduce((a, v) => a + v.ms, 0),
    60000,
  );
  assert.equal(finish.log[0].at, 148000);
  assert.equal(clock(60000), "01:00");
});
test("拒绝非法题号、时长和不符合格式的备份", () => {
  assert.deepEqual(parse(JSON.stringify(blank)), blank);
  for (const s of [
    { duration: -1 },
    { attempts: [{ id: 28, at: 100, pick: 0 }] },
    { version: 0 },
  ]) {
    assert.throws(() => parse(JSON.stringify({ ...blank, ...s })));
  }
});
test("断签后分开计数，昨日仍有活动时保留连续天数", () => {
  assert.equal(streak(new Set([ago(0), ago(1), ago(3)])), 2);
  assert.equal(streak(new Set([ago(1), ago(2)])), 2);
  assert.equal(streak(new Set([ago(2)])), 0);
});
