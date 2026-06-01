const STORAGE_KEY = "pianzhang-novel-outline-v1";

const nodeDefinitions = [
  ["opening", "0%-5%", "开场画面", "展示主角当前的生活、欲望或缺口。"],
  ["inciting", "8%-15%", "触发事件", "原有平衡被打破，问题变得无法忽视。"],
  ["firstTurn", "20%-25%", "第一转折点", "主角跨过门槛，进入主要冲突。"],
  ["midpoint", "45%-55%", "中点", "新的信息、胜利或失败改变力量关系。"],
  ["darkMoment", "70%-78%", "至暗时刻", "旧方法失效，主角不得不面对真正的问题。"],
  ["climax", "85%-95%", "高潮", "主角用行动回答主题问题，承担最重代价。"],
  ["resolution", "95%-100%", "收束", "展示选择造成的新秩序与余韵。"],
];

const tips = {
  premise: "先明确主角最想得到什么，以及失败后会失去什么。",
  structure: "转折的意义不是突然，而是迫使主角换一种方式行动。",
  chapters: "每章至少改变一件事情：信息、关系、计划或处境。",
};

const fieldIds = [
  "title",
  "genre",
  "chapterCount",
  "protagonist",
  "incitingIncident",
  "externalGoal",
  "opposition",
  "stakes",
  "innerNeed",
  "theme",
];

const state = {
  premise: Object.fromEntries(fieldIds.map((id) => [id, ""])),
  structure: Object.fromEntries(nodeDefinitions.map(([id]) => [id, ""])),
  chapters: [],
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

function valueOr(value, fallback) {
  return value?.trim() || fallback;
}

function updateLogline() {
  const protagonist = valueOr(state.premise.protagonist, "有缺陷的主角");
  const incident = valueOr(state.premise.incitingIncident, "触发事件");
  const goal = valueOr(state.premise.externalGoal, "达成目标");
  const stakes = valueOr(state.premise.stakes, "付出无法挽回的代价");
  const opposition = valueOr(state.premise.opposition, "主要阻力");
  $("#logline").textContent = `当${incident}后，${protagonist}必须${goal}，否则${stakes}；但${opposition}迫使主角改变。`;
  $("#sidebarTitle").textContent = valueOr(state.premise.title, "未命名故事");
  $("#sidebarSummary").textContent = `类型：${valueOr(state.premise.genre, "待定")} · ${valueOr(state.premise.chapterCount, "12")} 章`;
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  $("#saveStatus").textContent = "已自动保存";
}

function hydrateState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return;
  try {
    const parsed = JSON.parse(saved);
    Object.assign(state.premise, parsed.premise || {});
    Object.assign(state.structure, parsed.structure || {});
    state.chapters = Array.isArray(parsed.chapters) ? parsed.chapters : [];
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
}

function renderStructureCards() {
  $("#structureCards").innerHTML = nodeDefinitions
    .map(
      ([id, range, title, hint], index) => `
        <article class="structure-card">
          <small>${range}</small>
          <div>
            <p class="eyebrow">NODE ${String(index + 1).padStart(2, "0")}</p>
            <h3>${title}</h3>
            <p class="chapter-summary-text">${hint}</p>
          </div>
          <textarea data-node="${id}" rows="3" placeholder="${hint}">${escapeHtml(state.structure[id])}</textarea>
        </article>
      `,
    )
    .join("");

  $$("[data-node]").forEach((textarea) => {
    textarea.addEventListener("input", () => {
      state.structure[textarea.dataset.node] = textarea.value;
      saveState();
    });
  });
}

function defaultNodes() {
  const p = state.premise;
  return {
    opening: `${valueOr(p.protagonist, "主角")}仍处在熟悉的生活中，但${valueOr(p.innerNeed, "内心真正需要的改变")}已经隐约显露。`,
    inciting: valueOr(p.incitingIncident, "一次意外打破了原有生活，主角被迫正视一个无法回避的问题。"),
    firstTurn: `为了${valueOr(p.externalGoal, "解决眼前的问题")}，主角决定主动进入冲突，并第一次真正面对${valueOr(p.opposition, "主要阻力")}。`,
    midpoint: "主角获得一条关键线索或一次阶段性胜利，却发现此前理解并不完整，风险因此升级。",
    darkMoment: `${valueOr(p.opposition, "主要阻力")}占据上风。旧方法彻底失效，${valueOr(p.stakes, "失败代价")}变得近在眼前。`,
    climax: `主角必须在最困难的条件下做出选择，并用行动回答：${valueOr(p.theme, "自己究竟愿意为什么承担代价？")}`,
    resolution: `冲突结束后，主角的生活进入新的秩序。读者能够看到${valueOr(p.innerNeed, "主角的内在变化")}留下的结果。`,
  };
}

function createChapter(index, total) {
  const p = state.premise;
  const nodes = state.structure;
  const ratio = index / total;
  let beat = "推进主要冲突";
  let obstacle = valueOr(p.opposition, "不断增加的阻力");
  let result = "局势发生变化，并引出新的问题。";

  if (index === 1) {
    beat = "建立人物与缺口";
    result = nodes.opening;
  } else if (index === 2) {
    beat = "触发事件";
    result = nodes.inciting;
  } else if (ratio <= 0.28) {
    beat = "跨过门槛";
    result = nodes.firstTurn;
  } else if (ratio < 0.48) {
    beat = "试探与升级";
    result = `主角尝试推进${valueOr(p.externalGoal, "目标")}；成功获得局部进展，但退路更少。`;
  } else if (ratio <= 0.58) {
    beat = "中点转折";
    result = nodes.midpoint;
  } else if (ratio < 0.75) {
    beat = "代价加深";
    result = `新的限制让${valueOr(p.stakes, "失败代价")}更加真实，主角被迫改变计划。`;
  } else if (ratio < 0.84) {
    beat = "至暗时刻";
    result = nodes.darkMoment;
  } else if (ratio < 0.96) {
    beat = "高潮决断";
    obstacle = "最困难的选择与最终阻力";
    result = nodes.climax;
  } else {
    beat = "收束余韵";
    obstacle = "选择造成的后果";
    result = nodes.resolution;
  }

  return {
    title: `第 ${index} 章 · ${beat}`,
    purpose: beat,
    goal: index === 1 ? "让读者关心主角当前生活中的缺口。" : `推动${valueOr(p.externalGoal, "主线目标")}向前一步。`,
    obstacle,
    result,
  };
}

function generateOutline() {
  const generatedNodes = defaultNodes();
  nodeDefinitions.forEach(([id]) => {
    if (!state.structure[id].trim()) state.structure[id] = generatedNodes[id];
  });
  const total = Number(state.premise.chapterCount || 12);
  state.chapters = Array.from({ length: total }, (_, index) => createChapter(index + 1, total));
  renderStructureCards();
  renderChapters();
  saveState();
  showToast(`已生成 ${total} 章大纲，可以逐章继续修改。`);
  showSection("chapters");
}

function renderChapters() {
  const list = $("#chapterList");
  $("#chapterEmpty").classList.toggle("hidden", state.chapters.length > 0);
  list.innerHTML = state.chapters
    .map(
      (chapter, index) => `
        <details class="chapter-card" ${index === 0 ? "open" : ""}>
          <summary>
            <span class="chapter-number">CH ${String(index + 1).padStart(2, "0")}</span>
            <div>
              <strong>${escapeHtml(chapter.title)}</strong>
              <div class="chapter-summary-text">${escapeHtml(chapter.result)}</div>
            </div>
            <span>＋</span>
          </summary>
          <div class="chapter-body">
            ${chapterField(index, "title", "章节标题", chapter.title, 1)}
            ${chapterField(index, "purpose", "本章功能", chapter.purpose, 2)}
            ${chapterField(index, "goal", "人物目标", chapter.goal, 3)}
            ${chapterField(index, "obstacle", "阻力", chapter.obstacle, 3)}
            ${chapterField(index, "result", "结果与变化", chapter.result, 4)}
            <button class="delete-button" data-delete="${index}">删除本章</button>
          </div>
        </details>
      `,
    )
    .join("");

  $$("[data-chapter-field]").forEach((textarea) => {
    textarea.addEventListener("input", () => {
      state.chapters[Number(textarea.dataset.index)][textarea.dataset.chapterField] = textarea.value;
      saveState();
      renderChapterSummary(textarea);
    });
  });

  $$("[data-delete]").forEach((button) => {
    button.addEventListener("click", () => {
      state.chapters.splice(Number(button.dataset.delete), 1);
      renderChapters();
      saveState();
    });
  });
}

function chapterField(index, key, label, value, rows) {
  return `
    <label class="field">
      <span>${label}</span>
      <textarea data-index="${index}" data-chapter-field="${key}" rows="${rows}">${escapeHtml(value)}</textarea>
    </label>
  `;
}

function renderChapterSummary(textarea) {
  const card = textarea.closest(".chapter-card");
  const chapter = state.chapters[Number(textarea.dataset.index)];
  card.querySelector("strong").textContent = chapter.title;
  card.querySelector(".chapter-summary-text").textContent = chapter.result;
}

function addChapter() {
  const index = state.chapters.length + 1;
  state.chapters.push({
    title: `第 ${index} 章 · 新章节`,
    purpose: "推进情节",
    goal: "",
    obstacle: "",
    result: "",
  });
  renderChapters();
  saveState();
}

function markdownOutline() {
  const p = state.premise;
  const nodeRows = nodeDefinitions
    .map(([id, range, title]) => `### ${title}（${range}）\n\n${valueOr(state.structure[id], "待补充")}`)
    .join("\n\n");
  const chapterRows = state.chapters
    .map(
      (chapter, index) => `## 第 ${index + 1} 章：${chapter.title.replace(/^第\\s*\\d+\\s*章\\s*[·：:]?\\s*/, "")}

- 功能：${valueOr(chapter.purpose, "待补充")}
- 人物目标：${valueOr(chapter.goal, "待补充")}
- 阻力：${valueOr(chapter.obstacle, "待补充")}
- 结果与变化：${valueOr(chapter.result, "待补充")}`,
    )
    .join("\n\n");

  return `# ${valueOr(p.title, "未命名故事")} · 小说大纲

## 故事设定

- 类型：${valueOr(p.genre, "待定")}
- 主角：${valueOr(p.protagonist, "待补充")}
- 触发事件：${valueOr(p.incitingIncident, "待补充")}
- 外部目标：${valueOr(p.externalGoal, "待补充")}
- 主要阻力：${valueOr(p.opposition, "待补充")}
- 失败代价：${valueOr(p.stakes, "待补充")}
- 内在需求：${valueOr(p.innerNeed, "待补充")}
- 主题问题：${valueOr(p.theme, "待补充")}

## 一句话故事

${$("#logline").textContent}

## 结构节点

${nodeRows}

## 章节大纲

${chapterRows || "尚未生成章节。"}
`;
}

function exportMarkdown() {
  const content = markdownOutline();
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${valueOr(state.premise.title, "未命名故事")}-小说大纲.md`;
  anchor.click();
  URL.revokeObjectURL(url);
  showToast("Markdown 大纲已导出。");
}

function showSection(sectionId) {
  $$(".panel").forEach((panel) => panel.classList.toggle("active", panel.id === sectionId));
  $$(".step-link").forEach((link) => link.classList.toggle("active", link.dataset.section === sectionId));
  $("#writingTip").textContent = tips[sectionId];
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toast.classList.remove("show"), 2600);
}

function resetStory() {
  if (!confirm("确定要清空当前故事吗？此操作无法撤销。")) return;
  localStorage.removeItem(STORAGE_KEY);
  location.reload();
}

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function bindEvents() {
  fieldIds.forEach((id) => {
    const element = $(`#${id}`);
    element.value = state.premise[id];
    element.addEventListener("input", () => {
      state.premise[id] = element.value;
      updateLogline();
      saveState();
    });
  });

  $$(".step-link").forEach((button) => button.addEventListener("click", () => showSection(button.dataset.section)));
  $$(".next-button").forEach((button) => button.addEventListener("click", () => showSection(button.dataset.next)));
  $("#generateButton").addEventListener("click", generateOutline);
  $("#emptyGenerateButton").addEventListener("click", generateOutline);
  $("#addChapterButton").addEventListener("click", addChapter);
  $("#exportButton").addEventListener("click", exportMarkdown);
  $("#resetButton").addEventListener("click", resetStory);
}

hydrateState();
renderStructureCards();
renderChapters();
bindEvents();
updateLogline();
