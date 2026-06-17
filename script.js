const learningPaths = [
  {
    id: "llm-foundation",
    category: "core",
    title: "大模型基础",
    label: "核心基础",
    progress: 72,
    hours: 28,
    summary: "理解 Transformer、上下文窗口、推理成本和模型能力边界。",
    milestones: ["读完 Transformer 入门笔记", "整理模型能力清单", "完成一次模型对比实验"],
  },
  {
    id: "prompt-systems",
    category: "core",
    title: "提示词系统",
    label: "核心基础",
    progress: 64,
    hours: 22,
    summary: "把零散 prompt 升级为可复用、可评估、可迭代的工作流。",
    milestones: ["建立提示词模板库", "记录 10 个失败案例", "完成一次 A/B 输出对比"],
  },
  {
    id: "automation-agent",
    category: "build",
    title: "自动化 Agent",
    label: "项目实践",
    progress: 46,
    hours: 18,
    summary: "学习工具调用、任务拆解、状态保存和人机协作边界。",
    milestones: ["完成一个网页信息整理助手", "加入错误重试策略", "写出可复盘日志"],
  },
  {
    id: "rag-notes",
    category: "build",
    title: "RAG 知识库",
    label: "项目实践",
    progress: 38,
    hours: 16,
    summary: "搭建个人资料检索、切片、召回和答案引用的最小系统。",
    milestones: ["整理 30 篇学习资料", "验证三种切片粒度", "输出引用型答案"],
  },
  {
    id: "evaluation",
    category: "advanced",
    title: "评测与优化",
    label: "进阶能力",
    progress: 31,
    hours: 14,
    summary: "用指标、样本集和人工复核判断 AI 输出是否真的变好。",
    milestones: ["设计 20 条评测样本", "建立评分 rubric", "完成一次回归检查"],
  },
  {
    id: "multimodal",
    category: "advanced",
    title: "多模态应用",
    label: "进阶能力",
    progress: 24,
    hours: 10,
    summary: "探索图片理解、生图、语音和结构化输出组合成产品体验。",
    milestones: ["完成一次图片分析 demo", "生成一套网站视觉资产", "沉淀多模态提示模板"],
  },
];

const resources = [
  {
    type: "course",
    title: "大模型基础速查",
    summary: "用一页笔记串起模型架构、token、采样参数和上下文管理。",
    keywords: "llm transformer token foundation course",
  },
  {
    type: "tool",
    title: "Prompt 版本库",
    summary: "保存每次提示词迭代、输出结果和适用场景，避免重复试错。",
    keywords: "prompt template version tool",
  },
  {
    type: "paper",
    title: "RAG 论文阅读清单",
    summary: "按检索、重排、生成、评测四类整理核心论文和阅读备注。",
    keywords: "rag retrieval paper reading",
  },
  {
    type: "practice",
    title: "30 分钟微项目",
    summary: "每天完成一个小实验：总结器、分类器、网页抽取器或图片分析器。",
    keywords: "practice project daily experiment",
  },
  {
    type: "tool",
    title: "AI 自动化工具箱",
    summary: "记录浏览器自动化、文档处理、表格分析和多模态生成工具。",
    keywords: "automation agent browser document spreadsheet image",
  },
  {
    type: "course",
    title: "评测方法训练营",
    summary: "从样本集、rubric、人工复核到回归测试，形成可持续改进流程。",
    keywords: "evaluation rubric dataset course",
  },
];

const projectStatuses = [
  { id: "idea", title: "构思中" },
  { id: "building", title: "推进中" },
  { id: "review", title: "复盘中" },
];

const projects = [
  {
    id: "personal-rag",
    title: "个人知识 RAG",
    summary: "把 AI 学习资料整理成可引用的问答系统。",
    status: "building",
  },
  {
    id: "prompt-lab",
    title: "Prompt 实验室",
    summary: "比较不同提示结构对输出质量和稳定性的影响。",
    status: "review",
  },
  {
    id: "reading-agent",
    title: "论文阅读助手",
    summary: "自动抽取论文问题、方法、实验和可复用启发。",
    status: "idea",
  },
  {
    id: "image-studio",
    title: "多模态素材站",
    summary: "为学习笔记生成封面、示意图和视觉索引。",
    status: "building",
  },
];

const dailyTasks = [
  {
    id: "concept",
    title: "学习一个概念",
    summary: "用自己的话写出定义、适用场景和一个反例。",
  },
  {
    id: "experiment",
    title: "完成一个小实验",
    summary: "把概念落到可运行案例，并记录输入、输出和问题。",
  },
  {
    id: "review",
    title: "写一次复盘",
    summary: "总结今天最有价值的发现，以及明天要继续验证的假设。",
  },
  {
    id: "share",
    title: "沉淀一张卡片",
    summary: "把经验整理成一张可复用的学习卡片或 prompt 模板。",
  },
];

const taskStorageKey = "ai-learning-home.tasks";
const pathLabels = {
  core: "核心基础",
  build: "项目实践",
  advanced: "进阶能力",
};
const resourceLabels = {
  course: "课程",
  tool: "工具",
  paper: "论文",
  practice: "练习",
};

let activePathFilter = "all";
let activeResourceFilter = "all";
let resourceQuery = "";
let taskState = loadTaskState();

const summaryGrid = document.querySelector("#summaryGrid");
const pathGrid = document.querySelector("#pathGrid");
const resourceList = document.querySelector("#resourceList");
const projectBoard = document.querySelector("#projectBoard");
const taskList = document.querySelector("#taskList");
const resourceSearch = document.querySelector("#resourceSearch");

function average(items, key) {
  return Math.round(items.reduce((total, item) => total + item[key], 0) / items.length);
}

function loadTaskState() {
  try {
    return JSON.parse(localStorage.getItem(taskStorageKey)) || {};
  } catch {
    return {};
  }
}

function saveTaskState() {
  localStorage.setItem(taskStorageKey, JSON.stringify(taskState));
}

function renderSummary() {
  const totalProgress = average(learningPaths, "progress");
  const totalHours = learningPaths.reduce((total, path) => total + path.hours, 0);
  const activeProjects = projects.filter((project) => project.status === "building").length;
  const doneTasks = dailyTasks.filter((task) => taskState[task.id]).length;

  document.querySelector("#heroProgress").textContent = `${totalProgress}%`;
  document.querySelector("#heroHours").textContent = `${totalHours}h`;
  document.querySelector("#heroProjects").textContent = projects.length;

  const cards = [
    ["Learning", `${totalProgress}%`, "总体完成度", "六条学习路径的平均进度"],
    ["Practice", `${totalHours}h`, "累计时长", "持续投入比冲刺更重要"],
    ["Projects", activeProjects, "推进项目", "正在形成可展示成果"],
    ["Today", `${doneTasks}/${dailyTasks.length}`, "今日闭环", "概念、实验、复盘、沉淀"],
  ];

  summaryGrid.innerHTML = cards
    .map(
      ([label, value, title, copy]) => `
        <article class="summary-card">
          <span>${label}</span>
          <span class="summary-value">${value}</span>
          <h3>${title}</h3>
          <p>${copy}</p>
        </article>
      `,
    )
    .join("");
}

function renderPaths() {
  const visiblePaths = learningPaths.filter(
    (path) => activePathFilter === "all" || path.category === activePathFilter,
  );

  pathGrid.innerHTML = visiblePaths
    .map(
      (path) => `
        <article class="path-card" data-id="${path.id}">
          <button class="path-button" type="button" aria-expanded="false">
            <div class="path-top">
              <div>
                <span class="tag">${pathLabels[path.category]}</span>
                <h3>${path.title}</h3>
                <p>${path.summary}</p>
              </div>
              <span class="tag">${path.progress}%</span>
            </div>
            <div class="progress" aria-label="${path.title}完成度">
              <span style="width: ${path.progress}%"></span>
            </div>
            <div class="path-meta">
              <span>${path.hours} 小时</span>
              <span>展开详情</span>
            </div>
          </button>
          <div class="path-detail">
            <ul>
              ${path.milestones.map((milestone) => `<li>${milestone}</li>`).join("")}
            </ul>
          </div>
        </article>
      `,
    )
    .join("");
}

function renderResources() {
  const query = resourceQuery.trim().toLowerCase();
  const visibleResources = resources.filter((resource) => {
    const matchesType = activeResourceFilter === "all" || resource.type === activeResourceFilter;
    const haystack = `${resource.title} ${resource.summary} ${resource.keywords}`.toLowerCase();
    return matchesType && (!query || haystack.includes(query));
  });

  if (visibleResources.length === 0) {
    resourceList.innerHTML = `<div class="empty-state">没有找到匹配资源，换个关键词试试。</div>`;
    return;
  }

  resourceList.innerHTML = visibleResources
    .map(
      (resource) => `
        <article class="resource-card">
          <div class="resource-top">
            <div>
              <h3>${resource.title}</h3>
              <p>${resource.summary}</p>
            </div>
            <span class="tag">${resourceLabels[resource.type]}</span>
          </div>
        </article>
      `,
    )
    .join("");
}

function renderProjects() {
  projectBoard.innerHTML = projectStatuses
    .map((status) => {
      const statusProjects = projects.filter((project) => project.status === status.id);
      return `
        <section class="project-column" aria-label="${status.title}">
          <div class="column-heading">
            <h3>${status.title}</h3>
            <span class="tag">${statusProjects.length}</span>
          </div>
          ${statusProjects.map(renderProjectCard).join("")}
        </section>
      `;
    })
    .join("");
}

function renderProjectCard(project) {
  return `
    <article class="project-card" data-id="${project.id}">
      <div class="project-top">
        <div>
          <h3>${project.title}</h3>
          <p>${project.summary}</p>
        </div>
      </div>
      <label>
        <span class="sr-only">调整${project.title}状态</span>
        <select class="status-select" data-project="${project.id}">
          ${projectStatuses
            .map(
              (status) =>
                `<option value="${status.id}" ${status.id === project.status ? "selected" : ""}>${status.title}</option>`,
            )
            .join("")}
        </select>
      </label>
    </article>
  `;
}

function renderTasks() {
  taskList.innerHTML = dailyTasks
    .map((task) => {
      const isDone = Boolean(taskState[task.id]);
      return `
        <article class="task-item ${isDone ? "is-done" : ""}" data-id="${task.id}">
          <div class="task-copy">
            <strong>${task.title}</strong>
            <p>${task.summary}</p>
          </div>
          <button class="task-check" type="button" aria-pressed="${isDone}" aria-label="切换${task.title}">
            ✓
          </button>
        </article>
      `;
    })
    .join("");
  updateTodayProgress();
}

function updateTodayProgress() {
  const doneTasks = dailyTasks.filter((task) => taskState[task.id]).length;
  const percent = Math.round((doneTasks / dailyTasks.length) * 100);
  document.querySelector("#todayPercent").textContent = `${percent}%`;
  document.querySelector("#todayBar").style.width = `${percent}%`;
}

function setActiveButton(selector, value, attribute) {
  document.querySelectorAll(selector).forEach((button) => {
    button.classList.toggle("is-active", button.dataset[attribute] === value);
  });
}

document.addEventListener("click", (event) => {
  const pathFilter = event.target.closest("[data-path-filter]");
  if (pathFilter) {
    activePathFilter = pathFilter.dataset.pathFilter;
    setActiveButton("[data-path-filter]", activePathFilter, "pathFilter");
    renderPaths();
    return;
  }

  const resourceFilter = event.target.closest("[data-resource-filter]");
  if (resourceFilter) {
    activeResourceFilter = resourceFilter.dataset.resourceFilter;
    setActiveButton("[data-resource-filter]", activeResourceFilter, "resourceFilter");
    renderResources();
    return;
  }

  const pathButton = event.target.closest(".path-button");
  if (pathButton) {
    const card = pathButton.closest(".path-card");
    const isOpen = card.classList.toggle("is-open");
    pathButton.setAttribute("aria-expanded", String(isOpen));
    return;
  }

  const taskButton = event.target.closest(".task-check");
  if (taskButton) {
    const taskItem = taskButton.closest(".task-item");
    const id = taskItem.dataset.id;
    taskState[id] = !taskState[id];
    saveTaskState();
    renderTasks();
    renderSummary();
  }
});

resourceSearch.addEventListener("input", (event) => {
  resourceQuery = event.target.value;
  renderResources();
});

projectBoard.addEventListener("change", (event) => {
  if (!event.target.matches(".status-select")) {
    return;
  }

  const project = projects.find((item) => item.id === event.target.dataset.project);
  project.status = event.target.value;
  renderProjects();
  renderSummary();
});

renderSummary();
renderPaths();
renderResources();
renderProjects();
renderTasks();
