import React, { useState } from "react";
import { Calculator } from "lucide-react";

function ratio(a, b) {
  return b ? ((a * 100) / b).toFixed(1) + "%" : "分母为零";
}
export function computeLab(i, [a, b, c]) {
  if (i === 5)
    return [
      ["精确率", ratio(a, a + b)],
      ["召回率", ratio(a, a + c)],
      ["F1", ratio(2 * a, 2 * a + b + c)],
    ];
  if (i === 10)
    return [
      ["Hit@K", a ? 1 : 0],
      ["Recall@K", ratio(a, b)],
      ["Precision@K", ratio(a, c)],
    ];
  return [
    ["每次请求", b ? "¥" + (a / b).toFixed(2) : "无请求"],
    ["成功率", ratio(c, b)],
    ["每次成功", c ? "¥" + (a / c).toFixed(2) : "无成功任务"],
  ];
}
const labs = {
  5: [
    ["正确转接 TP", "误转 FP", "漏转 FN"],
    [24, 6, 6],
    "试着只增加误转次数。观察哪项指标保持不变，并解释原因。",
  ],
  10: [
    ["命中相关文档数", "全部相关文档数", "返回数量 K"],
    [2, 4, 3],
    "保持命中数量不变，增加返回的文档数量。比较召回率与精确率的变化。",
  ],
  13: [
    ["总费用（元）", "发起任务数", "成功任务数"],
    [60, 120, 100],
    "保持投入不变，逐步减少成功任务数。观察单次成功任务成本。",
  ],
};
export function Lab({ week }) {
  const cfg = labs[week];
  const [values, setValues] = useState(cfg?.[1]);
  if (!cfg) return null;
  const [a, b, c] = values.map(Number);
  const invalid = values.some(
    (v, i) =>
      v === "" ||
      Number(v) < 0 ||
      Number(v) > 1000000 ||
      (!(week === 13 && i === 0) && !Number.isInteger(+v)),
  )
    ? "请输入有效的非负数，次数必须为整数。"
    : week === 10 && (c < 1 || a > b || a > c)
      ? "K 至少为 1，命中数不能超过相关文档总数或 K。"
      : week === 13 && c > b
        ? "成功任务数不能超过发起任务数。"
        : "";
  return (
    <section className="lab">
      <div className="between">
        <b className="wrap">
          <Calculator size={19} />
          指标实验
        </b>
        <button className="link" onClick={() => setValues(cfg[1])}>
          恢复示例
        </button>
      </div>
      <p>{cfg[2]}</p>
      <div className="labgrid">
        {cfg[0].map((label, i) => (
          <label key={i}>
            {label}
            <input
              type="number"
              min="0"
              max="1000000"
              step={i === 0 && week === 13 ? "0.01" : 1}
              value={values[i]}
              onChange={(e) =>
                setValues(values.map((v, j) => (j === i ? e.target.value : v)))
              }
            />
          </label>
        ))}
      </div>
      <div aria-live="polite">
        {invalid ? (
          <p>{invalid}</p>
        ) : (
          <div className="labgrid">
            {computeLab(week, [a, b, c]).map(([title, result]) => (
              <div key={title}>
                {title}
                <strong>{result}</strong>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
