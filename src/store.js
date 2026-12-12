import { z } from "zod";
export const key = "evalquest:v1";
export const blank = {
  version: 1,
  name: "EvalQuest 学员",
  dark: false,
  done: {},
  notes: [],
  attempts: [],
  log: [],
  duration: 25,
  timer: null,
};
const time = z.number().int().nonnegative().max(8640000000000000);
const schema = z.object({
  version: z.literal(1),
  name: z.string().max(40),
  dark: z.boolean(),
  done: z.record(z.string().regex(/^([0-9]|[1-5][0-9]|6[0-3])$/), time),
  notes: z.array(
    z.object({ id: z.string(), title: z.string(), body: z.string(), at: time }),
  ),
  attempts: z.array(
    z.object({
      id: z.number().int().min(0).max(27),
      pick: z.number().int().min(0).max(2),
      at: time,
    }),
  ),
  log: z.array(
    z.object({
      label: z.string(),
      at: time,
      ms: z.number().min(0).max(86400000).optional(),
    }),
  ),
  duration: z.number().int().min(1).max(120),
  timer: z
    .object({ start: time.nullable(), elapsed: z.number().min(0).max(7200000) })
    .nullable(),
});
export function parse(raw) {
  return schema.parse(JSON.parse(raw));
}
export function load() {
  try {
    return parse(localStorage.getItem(key));
  } catch {
    return blank;
  }
}
export function day(n) {
  let d = new Date(n);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function ago(i) {
  let d = new Date();
  d.setDate(d.getDate() - i);
  return day(d);
}
export function streak(days) {
  let n = 0,
    shift = days.has(ago(0)) ? 0 : 1;
  while (days.has(ago(n + shift))) n++;
  return n;
}
export function runningMs(s, now) {
  const t = s.timer;
  return t?.start
    ? Math.max(0, Math.min(now - t.start, s.duration * 60000 - t.elapsed))
    : 0;
}
export function stop(s, now, reset = false) {
  const ms = runningMs(s, now),
    elapsed = (s.timer?.elapsed || 0) + ms;
  const over = elapsed >= s.duration * 60000;
  const log = ms
    ? [
        { label: over ? "专注完成" : "专注学习", at: s.timer.start + ms, ms },
        ...s.log,
      ]
    : s.log;
  return { ...s, log, timer: reset || over ? null : { elapsed, start: null } };
}
export function clock(ms) {
  let n = Math.ceil(ms / 1000);
  return [Math.floor(n / 60), n % 60]
    .map((x) => ("" + x).padStart(2, "0"))
    .join(":");
}
export function duration(ms) {
  const sec = Math.floor(ms / 1000);
  if (!sec) return "0 分钟";
  if (sec < 60) return sec + " 秒";
  return sec < 3600
    ? Math.floor(sec / 60) + " 分钟"
    : Math.floor(sec / 3600) + " 时 " + Math.floor((sec % 3600) / 60) + " 分";
}
export function download(name, txt) {
  const a = document.createElement("a"),
    url = URL.createObjectURL(
      new Blob([txt], { type: "application/octet-stream" }),
    );
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
