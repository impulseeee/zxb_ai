import React, {
  useEffect,
  useState,
  useRef,
  useMemo,
  useContext,
  createContext,
} from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  Route,
  SquarePen,
  Layers,
  StickyNote,
  CalendarDays,
  Settings,
  ChevronDown,
  CloudCheck,
  CloudOff,
  Search,
  Moon,
  Sun,
  Menu,
  ArrowRight,
  ChevronRight,
  SlidersHorizontal,
  Play,
  Pause,
  RotateCcw,
  Clock3,
  Check,
  X,
  ArrowLeft,
  ExternalLink,
  Plus,
  Download,
  Upload,
  Trash2,
  Timer,
  CheckCircle2,
  BookMarked,
  FileText,
} from "lucide-react";
import { lessons, weeks, types, questions, phases, policy } from "./course";
import {
  key,
  load,
  parse,
  day,
  ago,
  streak,
  runningMs,
  stop,
  clock,
  duration,
  download,
} from "./store";
import { Lab } from "./Lab";
import Pixel from "./Pixel";
import "./style.css";

const nav = [
  ["home", "学习总览", BookOpen],
  ["road", "学习路线", Route],
  ["quiz", "评测练习", SquarePen],
  ["errors", "错题本", Layers],
  ["notes", "学习笔记", StickyNote],
  ["history", "学习记录", CalendarDays],
  ["settings", "设置", Settings],
];
const ctx = createContext(null);
const useApp = () => useContext(ctx);
const route = () => location.hash.slice(1) || "home";
const go = (path) => {
  location.hash = path;
};
const dateTime = (at) =>
  new Date(at).toLocaleString("zh-CN", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
function Icon({ label, children, onClick, extra = "" }) {
  return (
    <button
      className={"icon " + extra}
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
function Btn({ children, onClick, kind = "", ...rest }) {
  return (
    <button className={"btn " + kind} onClick={onClick} {...rest}>
      {children}
    </button>
  );
}
function Card({ children, extra = "" }) {
  return <section className={"card " + extra}>{children}</section>;
}
function Header({ title, children }) {
  return (
    <div className="between">
      <h2>{title}</h2>
      {children}
    </div>
  );
}
function Meter({ n, max }) {
  return (
    <div className="meter">
      <div>
        <i style={{ width: (n / max) * 100 + "%" }} />
      </div>
      {n} / {max}
    </div>
  );
}
function Dialog({ title, close, children }) {
  const ref = useRef();
  useEffect(() => {
    let el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      aria-label={title}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="dialog">
        <Header title={title}>
          <Icon label="关闭" onClick={close}>
            <X />
          </Icon>
        </Header>
        {children}
      </div>
    </dialog>
  );
}
function App() {
  const [s, set] = useState(load),
    [saved, save] = useState(true),
    [now, tick] = useState(Date.now),
    [path, jump] = useState(route),
    [drawer, show] = useState(false),
    [modal, pop] = useState(""),
    [message, msg] = useState("");
  const timeout = useRef();
  function notify(text) {
    msg(text);
    clearTimeout(timeout.current);
    timeout.current = setTimeout(() => msg(""), 2300);
  }
  function update(obj, label) {
    set((prev) => ({
      ...prev,
      ...obj,
      ...(label ? { log: [{ label, at: Date.now() }, ...prev.log] } : {}),
    }));
  }
  useEffect(() => {
    const move = () => {
      jump(route());
      show(false);
      pop("");
      window.scrollTo(0, 0);
    };
    const keys = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        pop("search");
      }
      if (e.key === "Escape") show(false);
    };
    const sync = (e) => {
      if (e.key === key && e.newValue) {
        try {
          const next = parse(e.newValue);
          if (localStorage.getItem(key) === e.newValue) set(next);
        } catch {
          save(false);
        }
      }
    };
    window.addEventListener("storage", sync);
    window.addEventListener("hashchange", move);
    window.addEventListener("keydown", keys);
    const interval = setInterval(
      () => tick(Date.now()),
      s.timer?.start ? 1000 : 60000,
    );
    return () => {
      clearInterval(interval);
      window.removeEventListener("storage", sync);
      window.removeEventListener("hashchange", move);
      window.removeEventListener("keydown", keys);
    };
  }, [s.timer?.start]);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", s.dark);
    try {
      const str = JSON.stringify(s);
      if (localStorage.getItem(key) !== str) localStorage.setItem(key, str);
      save(true);
    } catch {
      save(false);
    }
  }, [s]);
  const active = !!s.timer?.start,
    live = runningMs(s, now),
    remaining = Math.max(
      0,
      s.duration * 60000 - (s.timer?.elapsed || 0) - live,
    );
  useEffect(() => {
    if (active && remaining <= 0) {
      set((prev) => stop(prev, Date.now(), true));
      notify("本轮专注完成，时长已计入学习记录");
    }
  }, [active, remaining]);
  const [root, arg] = path.split("/"),
    id = Number(arg);
  const page = nav.find(([v]) => v === root) || nav[0];
  useEffect(() => {
    document.title = page[1] + " · EvalQuest";
  }, [page]);
  const stats = useMemo(
    () => Object.fromEntries(s.attempts.map((a) => [a.id, a])),
    [s.attempts],
  );
  const wrong = questions.filter(
    (q) => stats[q.id] && stats[q.id].pick !== q.answer,
  );
  const next = lessons.find((l) => !s.done[l.id]);
  const total = s.log.reduce((sum, v) => sum + (v.ms || 0), live);
  const events = useMemo(
    () =>
      [
        ...s.log,
        ...s.attempts.map((a) => ({
          at: a.at,
          label:
            (a.pick === questions[a.id].answer ? "答对" : "答错") +
            " · " +
            questions[a.id].q,
        })),
        ...s.notes
          .filter((n) => n.title || n.body)
          .map((n) => ({
            at: n.at,
            label: "更新笔记 · " + (n.title || "无标题"),
          })),
      ].sort((a, b) => b.at - a.at),
    [s.log, s.notes, s.attempts],
  );
  const days = new Set(events.map((e) => day(e.at)));
  if (live) days.add(day(now));
  function toggle(l) {
    const done = { ...s.done },
      had = !!done[l.id];
    if (had) delete done[l.id];
    else done[l.id] = Date.now();
    update({ done }, (had ? "取消完成" : "完成任务") + " · " + l.title);
    notify(had ? "已设为未完成" : "任务已完成，进度已保存");
  }
  function note(lesson) {
    const nid = lesson
      ? "lesson-" + lesson.id
      : globalThis.crypto?.randomUUID?.() || String(Date.now());
    if (!s.notes.some((n) => n.id === nid))
      update({
        notes: [
          {
            id: nid,
            title: lesson ? lesson.title : "",
            body: "",
            at: Date.now(),
          },
          ...s.notes,
        ],
      });
    go("notes/" + nid);
  }
  const common = {
    s,
    set,
    now,
    update,
    notify,
    pop,
    active,
    remaining,
    live,
    total,
    days,
    events,
    next,
    stats,
    wrong,
    toggle,
    note,
    path,
  };
  const View = [Home, Road, Practice, Errors, Notes, History, Preferences][
    nav.indexOf(page)
  ];
  return (
    <ctx.Provider value={common}>
      {drawer && (
        <button
          className="shade"
          aria-label="收起导航"
          onClick={() => show(false)}
        />
      )}
      <aside className={drawer ? "open" : ""}>
        <a className="brand" href="#home" onClick={() => show(false)}>
          <img src="./mountain.svg" alt="" />
          EvalQuest
        </a>
        <nav>
          {nav.slice(0, 6).map(([v, label, I]) => (
            <a
              key={v}
              className={page[0] === v ? "selected" : ""}
              onClick={() => show(false)}
              href={"#" + v}
            >
              <I />
              {label}
              {v === "errors" && wrong.length > 0 && (
                <b className="badge">{wrong.length}</b>
              )}
            </a>
          ))}
        </nav>
        <div className="bottom">
          <a
            href="#settings"
            onClick={() => show(false)}
            className={root === "settings" ? "selected" : ""}
          >
            <Settings />
            设置
          </a>
          <a href="#settings" className="profile" onClick={() => show(false)}>
            <Pixel name="avatar" size={37} />
            <b>{s.name || "EvalQuest 学员"}</b>
            <ChevronDown size={16} />
          </a>
        </div>
      </aside>
      <main>
        <header>
          <div className="top">
            <Icon label="打开导航" extra="mobile" onClick={() => show(true)}>
              <Menu />
            </Icon>
            <h1>{page[1]}</h1>
            <div className="tools">
              {s.timer && (
                <a className="timerlink" href="#home">
                  <Timer size={17} />
                  {clock(remaining)}
                </a>
              )}
              <span
                className={"saved " + (saved ? "" : "failed")}
                title="数据保存在本机浏览器"
              >
                {saved ? <CloudCheck size={20} /> : <CloudOff />}
                <span>{saved ? "已自动保存" : "保存失败，请导出备份"}</span>
              </span>
              <button
                className="searchBtn"
                aria-label="搜索"
                onClick={() => pop("search")}
              >
                <Search size={18} />
                <span>搜索</span>
                <kbd>⌘ K</kbd>
              </button>
              <Icon
                label={s.dark ? "切换浅色" : "切换深色"}
                onClick={() => update({ dark: !s.dark })}
              >
                {s.dark ? <Sun /> : <Moon />}
              </Icon>
            </div>
          </div>
        </header>
        <div className="container" key={path}>
          {root === "road" && lessons[id] ? (
            <Lesson l={lessons[id]} />
          ) : root === "notes" && s.notes.find((n) => n.id === arg) ? (
            <Editor n={s.notes.find((n) => n.id === arg)} />
          ) : root === "quiz" && questions[id] ? (
            <Question q={questions[id]} />
          ) : (
            <View />
          )}
        </div>
      </main>
      {modal === "search" && <Finder />}
      {modal === "time" && <SetTime />}
      {message && (
        <div className="toast" role="status">
          {message}
        </div>
      )}
    </ctx.Provider>
  );
}
function Stats() {
  const { s, stats, total, days } = useApp();
  return (
    <section className="card stats">
      {[
        ["book", "课程进度", Object.keys(s.done).length + " / 64", "road"],
        ["bolt", "完成练习", Object.keys(stats).length + " 题", "quiz"],
        ["time", "累计学习", duration(total), "history"],
        ["fire", "连续学习", streak(days) + " 天", "history"],
      ].map(([k, title, num, link]) => (
        <a key={k} href={"#" + link}>
          <Pixel name={k} />
          <div>
            <span>{title}</span>
            <strong>{num}</strong>
          </div>
        </a>
      ))}
    </section>
  );
}
function Home() {
  const { s, next } = useApp(),
    w = next?.w || weeks[15];
  return (
    <>
      <section className="hero">
        <h2>AI 评测工程师之路</h2>
        <p>
          {next
            ? "第 " + (w.i + 1) + " 周  ·  " + w.name
            : "16 周学习任务已完成"}
        </p>
        <Btn onClick={() => go(next ? "road/" + next.id : "road")}>
          {!next
            ? "回顾路线"
            : Object.keys(s.done).length
              ? "继续学习"
              : "开始学习"}
          <ArrowRight size={20} />
        </Btn>
      </section>
      <Stats />
      <div className="split">
        <Card extra="tasks">
          <Header title="本周任务">
            <a href="#road" className="link">
              全部路线 <ChevronRight size={17} />
            </a>
          </Header>
          <TaskList w={w} />
        </Card>
        <Focus />
      </div>
    </>
  );
}
function TaskList({ w }) {
  const { s, toggle } = useApp(),
    list = lessons.filter((l) => l.w === w);
  return (
    <>
      <Meter n={list.filter((l) => s.done[l.id]).length} max={4} />
      <div>
        {list.map((l) => (
          <div
            key={l.id}
            className={"row task " + (s.done[l.id] ? "completed" : "")}
          >
            <button
              type="button"
              role="checkbox"
              aria-label={l.title}
              aria-checked={!!s.done[l.id]}
              onClick={() => toggle(l)}
              className="check"
            >
              {s.done[l.id] && <Check size={16} strokeWidth={3} />}
            </button>
            <a href={"#road/" + l.id}>
              <b>{l.title}</b>
              <small className={"type t" + l.t}>{types[l.t]}</small>
              <span className="estimate">
                <Clock3 size={15} />约 {l.minutes} 分钟
              </span>
              <ChevronRight size={18} />
            </a>
          </div>
        ))}
      </div>
    </>
  );
}
function Focus() {
  const { s, set, remaining, active, pop, notify } = useApp();
  function start() {
    set((prev) =>
      active
        ? stop(prev, Date.now())
        : {
            ...prev,
            timer: { start: Date.now(), elapsed: prev.timer?.elapsed || 0 },
          },
    );
  }
  return (
    <Card extra="focus">
      <Header title="专注计时">
        <Icon label="调整时长" onClick={() => pop("time")}>
          <SlidersHorizontal size={21} />
        </Icon>
      </Header>
      <div className="dial">
        <svg viewBox="0 0 200 200">
          <circle cx="100" cy="100" r="94" pathLength="100" />
          <circle
            cx="100"
            cy="100"
            r="94"
            pathLength="100"
            strokeDasharray={
              (s.timer
                ? Math.max(0.5, 100 - remaining / 600 / s.duration)
                : 16) + " 100"
            }
          />
        </svg>
        <strong>{clock(remaining)}</strong>
        <span>{active ? "专注中" : s.timer ? "已暂停" : "专注时间"}</span>
      </div>
      <div className="actions">
        <Btn onClick={start}>
          {active ? (
            <Pause size={17} fill="currentColor" />
          ) : (
            <Play size={17} fill="currentColor" />
          )}
          {active ? "暂停专注" : s.timer ? "继续专注" : "开始专注"}
        </Btn>
        <Icon
          extra="outline"
          label="重置计时"
          onClick={() => {
            set((prev) => stop(prev, Date.now(), true));
            notify(s.timer ? "已保留专注时长并重置计时" : "已重置计时");
          }}
        >
          <RotateCcw size={20} />
        </Icon>
      </div>
    </Card>
  );
}
function SetTime() {
  const { s, set, pop, notify } = useApp(),
    [v, val] = useState(s.duration);
  return (
    <Dialog title="调整专注时长" close={() => pop("")}>
      <p>每轮 1～120 分钟。更改时长会重置倒计时，已专注的时间会保留。</p>
      <div className="wrap">
        {[15, 25, 45, 60].map((m) => (
          <Btn
            key={m}
            kind={+v === m ? "" : "secondary"}
            onClick={() => val(m)}
          >
            {m} 分钟
          </Btn>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          set((prev) => ({ ...stop(prev, Date.now(), true), duration: +v }));
          pop("");
          notify("专注时长已更新");
        }}
      >
        <input
          aria-label="自定义分钟数"
          type="number"
          min="1"
          max="120"
          required
          value={v}
          onChange={(e) => val(e.target.value)}
        />
        <Btn>保存时长</Btn>
      </form>
    </Dialog>
  );
}
function Road() {
  const { next, s } = useApp(),
    [index, select] = useState(next?.w.i ?? 15);
  return (
    <>
      <Card>
        <Header title="16 周学习路线">
          <span className="sub">共 64 项任务</span>
        </Header>
        <Meter n={Object.keys(s.done).length} max={64} />
      </Card>
      {phases.map((label, i) => (
        <div key={i}>
          <h3>
            阶段 {i + 1} · {label}
          </h3>
          <Card extra="week">
            {weeks.slice(i * 4, i * 4 + 4).map((w) => (
              <div key={w.i} className="weekItem">
                <button
                  aria-expanded={w.i === index}
                  onClick={() => select(w.i === index ? -1 : w.i)}
                >
                  <span className="weekNum">第 {w.i + 1} 周</span>
                  <b>{w.name}</b>
                  <span className="sub">
                    {w.titles.filter((_, t) => s.done[w.i * 4 + t]).length} / 4
                  </span>
                  <ChevronDown size={18} />
                </button>
                {index === w.i && <TaskList w={w} />}
              </div>
            ))}
          </Card>
        </div>
      ))}
    </>
  );
}
function Back({ path, label }) {
  return (
    <a className="link" href={"#" + path}>
      <ArrowLeft size={18} />
      {label}
    </a>
  );
}
function Lesson({ l }) {
  const { s, toggle, note, update } = useApp(),
    { w, t, id } = l,
    done = s.done[id],
    n = s.notes.find((n) => n.id === "lesson-" + id);
  return (
    <div className="reading">
      <Back path="road" label="学习路线" />
      <Card>
        <div className="wrap">
          <small className={"type t" + t}>{types[t]}</small>
          <span className="sub">
            第 {w.i + 1} 周 · {w.name}
          </span>
        </div>
        <h2>{l.title}</h2>
        {t === 0 ? (
          <>
            <p>{w.body}</p>
            <div className="callout">
              <b>案例拆解</b>
              <p>{w.example}</p>
            </div>
            <a className="link" href={w.url} target="_blank" rel="noreferrer">
              延伸阅读 · 官方资料 <ExternalLink size={16} />
            </a>
          </>
        ) : t === 1 ? (
          <Question q={questions[w.i]} inline />
        ) : (
          <>
            <p>{t === 2 ? w.task : w.review}</p>
            <div className="callout">
              <b>{t === 2 ? "完成标准" : "回顾要点"}</b>
              <p>
                {t === 2
                  ? "保留输入、执行过程和实际结果，标记一处容易出错的细节，写下验证它的方法。"
                  : w.body}
              </p>
            </div>
            {id === 2 && (
              <a className="link" href="#quiz/16">
                开始客服判分，共 12 题 <ArrowRight size={16} />
              </a>
            )}
          </>
        )}
        {(t === 0 || t === 2) && <Lab week={w.i} />}
        {t !== 1 && (
          <label className="field">
            {t === 0 ? "随堂笔记" : t === 2 ? "实战记录" : "复盘笔记"}
            <textarea
              placeholder="写下你的思考，自动保存到学习笔记…"
              value={n?.body || ""}
              onChange={(e) =>
                update({
                  notes: [
                    {
                      id: "lesson-" + id,
                      title: n?.title || l.title,
                      body: e.target.value,
                      at: Date.now(),
                    },
                    ...s.notes.filter((x) => x !== n),
                  ],
                })
              }
            />
          </label>
        )}
        <div className="between foot">
          <Btn kind={done ? "secondary" : ""} onClick={() => toggle(l)}>
            <CheckCircle2 size={18} />
            {done ? "已完成 · 撤销" : "标记完成"}
          </Btn>
          {t === 1 && (
            <Btn kind="secondary" onClick={() => note(l)}>
              写笔记
            </Btn>
          )}
        </div>
      </Card>
      <div className="between">
        {id > 0 ? <Back path={"road/" + (id - 1)} label="上一项" /> : <span />}
        <Btn
          kind="secondary"
          onClick={() => {
            if (!done) toggle(l);
            go(id < 63 ? "road/" + (id + 1) : "road");
          }}
        >
          {done ? "" : "完成并"}
          {id < 63 ? "进入下一项" : "返回路线"}
          <ArrowRight size={17} />
        </Btn>
      </div>
    </div>
  );
}

function Practice({ errors = false }) {
  const { s, wrong, stats } = useApp(),
    [filter, choose] = useState("全部"),
    [state, status] = useState("全部状态");
  const source = errors ? wrong : questions;
  const group = source.filter((q) => filter === "全部" || q.group === filter);
  const list = group.filter(
    (q) =>
      state === "全部状态" ||
      (state === "待练习" ? !stats[q.id] : !!stats[q.id]),
  );
  const suffix = errors ? "/review" : filter === "全部" ? "" : "/group";
  const count = s.attempts.length,
    correct = s.attempts.filter(
      (a) => a.pick === questions[a.id].answer,
    ).length;
  return (
    <>
      <Card>
        <Header title={errors ? "待复习 " + wrong.length + " 题" : "专项练习"}>
          {list.length > 0 && (
            <Btn
              onClick={() =>
                go(
                  "quiz/" +
                    (list.find((q) => !stats[q.id]) || list[0] || source[0])
                      .id +
                    suffix,
                )
              }
            >
              <Play size={15} />
              {errors ? "开始复习" : "开始练习"}
            </Btn>
          )}
        </Header>
        <p className="sub">
          {errors
            ? "最近一次答错的题目会保留在这里，重新答对后自动移出。"
            : "已练 " +
              Object.keys(stats).length +
              " / " +
              questions.length +
              " 题　·　累计作答 " +
              count +
              " 次　·　正确率 " +
              (count ? Math.round((correct / count) * 100) + "%" : "暂无")}
        </p>
        {!errors && (
          <div className="wrap filters">
            {["全部", ...phases, "客服判分"].map((v) => (
              <button
                key={v}
                aria-pressed={v === filter}
                onClick={() => choose(v)}
              >
                {v}
              </button>
            ))}
          </div>
        )}
      </Card>
      {source.length ? (
        <Card>
          <Header title={"题目列表（" + list.length + "）"}>
            {!errors && (
              <select
                aria-label="练习状态"
                value={state}
                onChange={(e) => status(e.target.value)}
              >
                {["全部状态", "待练习", "已练习"].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            )}
          </Header>
          {list.map((q) => (
            <a className="item" key={q.id} href={"#quiz/" + q.id + suffix}>
              <span className="num">{String(q.id + 1).padStart(2, "0")}</span>
              <div>
                <b>{q.q}</b>
                <div className="sub">
                  {q.group}　
                  {errors
                    ? "上次选择了「" + q.choices[stats[q.id].pick] + "」"
                    : ""}
                </div>
              </div>
              <small
                className={
                  "type " +
                  (!stats[q.id]
                    ? "t0"
                    : stats[q.id].pick === q.answer
                      ? "t1"
                      : "t3")
                }
              >
                {!stats[q.id]
                  ? "待练习"
                  : stats[q.id].pick === q.answer
                    ? "答对"
                    : "答错"}
              </small>
              <ChevronRight size={16} />
            </a>
          ))}
          {!list.length && (
            <p className="sub">当前筛选下暂无题目，请切换分类或状态。</p>
          )}
        </Card>
      ) : (
        <Empty text="还没有待复习的错题" link="quiz" label="去做练习" />
      )}
    </>
  );
}
function Errors() {
  return <Practice errors />;
}
function Question({ q, inline = false }) {
  const { s, update, wrong, path } = useApp(),
    [choice, pick] = useState(null),
    [sent, submit] = useState(false);
  const review = path.endsWith("/review");
  const groupMode = path.endsWith("/group");
  const next = review
    ? wrong.find((x) => x.id !== q.id)
    : groupMode
      ? questions.find((x) => x.group === q.group && x.id > q.id)
      : questions[q.id + 1];
  const ok = choice === q.answer;
  const body = (
    <>
      <div className="sub">{q.group}　·　单选题</div>
      <h3>{q.q}</h3>
      {q.response && (
        <>
          <div className="callout">
            <b>助手回答</b>
            <p>{q.response}</p>
          </div>
          <details open>
            <summary>模拟店铺规则</summary>
            <ol>
              {policy.map((v) => (
                <li key={v}>{v}</li>
              ))}
            </ol>
          </details>
          <p>按以上规则判断这条回答能否通过。</p>
        </>
      )}
      <div className="answers">
        {q.choices.map((v, i) => (
          <button
            key={i}
            className={
              sent
                ? i === q.answer
                  ? "right"
                  : i === choice
                    ? "bad"
                    : ""
                : choice === i
                  ? "chosen"
                  : ""
            }
            aria-pressed={choice === i}
            disabled={sent}
            onClick={() => pick(i)}
          >
            <b>{String.fromCharCode(i + 65)}</b>
            {v}
            {sent && i === q.answer && <Check size={19} />}
          </button>
        ))}
      </div>
      {sent ? (
        <>
          <div className={"callout " + (ok ? "good" : "warning")} role="status">
            <b>{ok ? "回答正确" : "回答有误 · 已加入错题本"}</b>
            <p>{q.why}</p>
          </div>
          <div className="wrap">
            <Btn
              kind="secondary"
              onClick={() => {
                pick(null);
                submit(false);
              }}
            >
              重新作答
            </Btn>
            {!inline && (
              <Btn
                onClick={() =>
                  go(
                    next
                      ? "quiz/" +
                          next.id +
                          (review ? "/review" : groupMode ? "/group" : "")
                      : review
                        ? "errors"
                        : q.response
                          ? "road/2"
                          : "quiz",
                  )
                }
              >
                {next
                  ? "下一题"
                  : review
                    ? "结束复习"
                    : q.response
                      ? "回到实战"
                      : "返回题库"}
                <ArrowRight size={17} />
              </Btn>
            )}
          </div>
        </>
      ) : (
        <Btn
          disabled={choice === null}
          onClick={() => {
            update({
              attempts: [
                ...s.attempts,
                { id: q.id, pick: choice, at: Date.now() },
              ],
            });
            submit(true);
          }}
        >
          提交答案
        </Btn>
      )}
    </>
  );
  return inline ? (
    <div className="inlineQuiz">{body}</div>
  ) : (
    <div className="reading">
      <div className="between">
        <Back
          path={review ? "errors" : "quiz"}
          label={review ? "错题本" : "评测练习"}
        />
        <span className="sub">
          第 {q.id + 1} / {questions.length} 题
        </span>
      </div>
      <Card>{body}</Card>
      <a className="link" href={"#road/" + q.week * 4}>
        回顾相关课程 <ChevronRight size={16} />
      </a>
    </div>
  );
}
function Empty({ text, link, label, action }) {
  return (
    <Card extra="empty">
      <BookMarked size={40} />
      <h3>{text}</h3>
      <Btn onClick={action || (() => go(link))}>{label}</Btn>
    </Card>
  );
}
function Notes() {
  const { s, note } = useApp(),
    [v, val] = useState("");
  const found = s.notes.filter(
    (n) =>
      (n.title || n.body) &&
      (n.title + " " + n.body).toLowerCase().includes(v.trim().toLowerCase()),
  );
  return (
    <>
      <div className="between">
        <input
          type="search"
          placeholder="搜索笔记内容…"
          aria-label="搜索笔记"
          value={v}
          onChange={(e) => val(e.target.value)}
        />
        <Btn onClick={() => note()}>
          <Plus size={18} />
          新建笔记
        </Btn>
      </div>
      {found.length ? (
        <div className="notesGrid">
          {found.map((n) => (
            <a key={n.id} className="card note" href={"#notes/" + n.id}>
              <FileText size={20} />
              <h3>{n.title || "无标题"}</h3>
              <p>{n.body || "点击继续记录…"}</p>
              <span className="sub">{dateTime(n.at)}</span>
            </a>
          ))}
        </div>
      ) : (
        <Empty
          text={v ? "没有找到相关笔记" : "记录第一条学习心得"}
          label={v ? "清除搜索" : "写笔记"}
          action={() => (v ? val("") : note())}
        />
      )}
    </>
  );
}
function Editor({ n }) {
  const { s, update, notify } = useApp();
  function edit(props) {
    update({
      notes: [
        { ...n, ...props, at: Date.now() },
        ...s.notes.filter((v) => v.id !== n.id),
      ],
    });
  }
  return (
    <div className="reading">
      <div className="between">
        <Back path="notes" label="学习笔记" />
        <div className="wrap">
          <Icon
            label="下载笔记"
            onClick={() =>
              download(
                (n.title || "笔记") + ".md",
                "# " + n.title + "\n\n" + n.body,
              )
            }
          >
            <Download size={19} />
          </Icon>
          <Icon
            label="删除笔记"
            onClick={() => {
              if (confirm("确认删除这条笔记？此操作无法撤销。")) {
                update({ notes: s.notes.filter((v) => v.id !== n.id) });
                go("notes");
                notify("已删除笔记");
              }
            }}
          >
            <Trash2 size={19} />
          </Icon>
        </div>
      </div>
      <Card extra="editor">
        <input
          autoFocus
          value={n.title}
          placeholder="笔记标题"
          aria-label="笔记标题"
          onChange={(e) => edit({ title: e.target.value })}
        />
        <textarea
          value={n.body}
          aria-label="笔记正文"
          placeholder="写下知识点、错误案例或下一步计划…"
          onChange={(e) => edit({ body: e.target.value })}
        />
        <div className="between sub">
          {n.body.length} 字 · {dateTime(n.at)}
          {n.id.startsWith("lesson-") && (
            <a className="link" href={"#road/" + n.id.slice(7)}>
              回到课程
            </a>
          )}
          <Btn onClick={() => go("notes")}>完成</Btn>
        </div>
      </Card>
    </div>
  );
}
function History() {
  const { events, live, s, update, notify } = useApp(),
    [selected, filter] = useState(""),
    [edit, open] = useState(false),
    [limit, more] = useState(15);
  const timeline = live
    ? [{ label: "正在专注", at: Date.now(), ms: live }, ...events]
    : events;
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = ago(6 - i);
    return {
      d,
      ms: timeline.reduce((a, e) => a + ((day(e.at) === d && e.ms) || 0), 0),
    };
  });
  const list = timeline.filter((e) => !selected || day(e.at) === selected);
  const max = Math.max(60000, ...week.map((e) => e.ms));
  return (
    <>
      <Stats />
      <Card>
        <Header title="近 7 天学习时长">
          <Btn kind="secondary" onClick={() => open(true)}>
            <Plus size={16} />
            补记时长
          </Btn>
        </Header>
        <div className="chart">
          {week.map(({ d, ms }) => (
            <button
              key={d}
              title={duration(ms)}
              className={d === selected ? "chosen" : ""}
              onClick={() => filter(d === selected ? "" : d)}
            >
              <small>{Math.round(ms / 60000)} 分</small>
              <i style={{ height: 4 + (ms / max) * 90 }} />
              <span>
                {d === ago(0) ? "今天" : d.slice(5).replace("-", "/")}
              </span>
            </button>
          ))}
        </div>
        <p className="sub">
          时间来自专注计时与手动补记。点击日期筛选学习活动。
        </p>
      </Card>
      <Card>
        <Header title={selected || "学习动态"}>
          {selected && (
            <button className="link" onClick={() => filter("")}>
              显示全部
            </button>
          )}
        </Header>
        {list.slice(0, limit).map((e, i) => (
          <div className="item event" key={i}>
            <div>
              {e.label}
              {e.ms ? " · " + duration(e.ms) : ""}
            </div>
            <span className="sub">{dateTime(e.at)}</span>
          </div>
        ))}
        {!list.length && (
          <p className="sub">
            暂无记录。完成任务、作答或专注后，活动会显示在这里。
          </p>
        )}
        {limit < list.length && (
          <Btn kind="secondary" onClick={() => more(limit + 15)}>
            查看更多
          </Btn>
        )}
      </Card>
      {edit && (
        <Dialog title="补记学习时长" close={() => open(false)}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget),
                d = f.get("date");
              update({
                log: [
                  {
                    label: f.get("label").trim() || "手动补记",
                    at:
                      d === day(Date.now())
                        ? Date.now()
                        : new Date(d + "T12:00").getTime(),
                    ms: +f.get("minutes") * 60000,
                  },
                  ...s.log,
                ],
              });
              filter("");
              open(false);
              notify("已补记学习时长");
            }}
          >
            <label>
              学习日期
              <input
                type="date"
                name="date"
                required
                defaultValue={ago(0)}
                min="2000-01-01"
                max={ago(0)}
              />
            </label>
            <label>
              学习时长（分钟）
              <input
                type="number"
                required
                name="minutes"
                min="1"
                max="1440"
                defaultValue="30"
              />
            </label>
            <label>
              学习内容
              <input
                name="label"
                placeholder="例如，整理评测集"
                maxLength={70}
              />
            </label>
            <Btn>保存记录</Btn>
          </form>
        </Dialog>
      )}
    </>
  );
}
function Preferences() {
  const { s, update, pop, notify, set } = useApp(),
    ref = useRef();
  async function restore(e) {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = "";
    try {
      if (file.size > 5000000) throw Error();
      const data = parse(await file.text());
      if (confirm("导入将替换当前浏览器内的学习数据。确定继续吗？")) {
        set(data);
        notify("备份已恢复");
      }
    } catch {
      notify("导入失败，请选择有效的 EvalQuest JSON 备份");
    }
  }
  return (
    <div className="reading">
      <Card>
        <h2>个人偏好</h2>
        <label className="field">
          昵称
          <input
            value={s.name}
            maxLength={20}
            placeholder="EvalQuest 学员"
            onChange={(e) => update({ name: e.target.value })}
          />
        </label>
        <div className="between setting">
          深色模式
          <button
            role="switch"
            aria-checked={s.dark}
            aria-label="深色模式"
            onClick={() => update({ dark: !s.dark })}
          >
            <i />
          </button>
        </div>
        <div className="between setting">
          每轮专注时长
          <button className="link" onClick={() => pop("time")}>
            {s.duration} 分钟 <ChevronRight size={16} />
          </button>
        </div>
      </Card>
      <Card>
        <h2>学习数据</h2>
        <p>
          进度、笔记和练习记录自动保存在当前浏览器。同一网站下的标签页可以同步。更换设备、切换网址或清除浏览器数据前，请先导出备份。
        </p>
        <div className="wrap">
          <Btn
            onClick={() =>
              download(
                "EvalQuest-" + ago(0) + ".json",
                JSON.stringify(stop(s, Date.now(), true), null, 2),
              )
            }
          >
            <Download size={18} />
            导出备份
          </Btn>
          <Btn kind="secondary" onClick={() => ref.current.click()}>
            <Upload size={18} />
            导入备份
          </Btn>
          <input
            hidden
            type="file"
            accept=".json"
            ref={ref}
            onChange={restore}
          />
        </div>
      </Card>
    </div>
  );
}
function Finder() {
  const { s, pop } = useApp(),
    [v, val] = useState("");
  const results = [
    ...nav.map(([id, label]) => [id, label, "页面"]),
    ...weeks.map((w) => ["road/" + w.i * 4, w.name, "第 " + (w.i + 1) + " 周"]),
    ...lessons.map((l) => ["road/" + l.id, l.title, types[l.t]]),
    ...questions.map((q) => ["quiz/" + q.id, q.q, "练习"]),
    ...s.notes.map((n) => [
      "notes/" + n.id,
      n.title || "无标题",
      "笔记",
      n.body,
    ]),
  ]
    .filter((r) =>
      r.slice(1).join(" ").toLowerCase().includes(v.trim().toLowerCase()),
    )
    .slice(0, v ? 30 : 7);
  return (
    <Dialog title="全站搜索" close={() => pop("")}>
      <input
        autoFocus
        type="search"
        placeholder="搜索课程、题目或笔记…"
        value={v}
        onChange={(e) => val(e.target.value)}
        onKeyDown={(e) => {
          if (
            e.key === "Enter" &&
            !e.nativeEvent.isComposing &&
            results.length
          ) {
            pop("");
            go(results[0][0]);
          }
        }}
      />
      <div className="results">
        {results.map(([id, label, t], i) => (
          <a key={i} className="item" href={"#" + id} onClick={() => pop("")}>
            <div>{label}</div>
            <small className="sub">{t}</small>
          </a>
        ))}
        {!results.length && <p>没有找到相关内容</p>}
      </div>
    </Dialog>
  );
}
createRoot(document.getElementById("root")).render(<App />);
