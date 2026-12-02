const $ = (id) => document.getElementById(id);

/* ---------- 탭: 한 번에 하나씩 열기 ---------- */
const sections = [...document.querySelectorAll("main > section[data-tab]")];
const mainBtns = [...document.querySelectorAll("#mainTabs button")];

// 탐구·정리 안의 작은 탭 만들기 + 이전/다음 버튼
sections.forEach((sec) => {
  const subs = [...sec.querySelectorAll(":scope > .sub")];
  if (!subs.length) return;
  const bar = document.createElement("div");
  bar.className = "subtabs";
  bar.setAttribute("role", "tablist");
  subs.forEach((p, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.setAttribute("role", "tab"); b.textContent = p.dataset.title;
    b.addEventListener("click", () => showSub(sec, i, true));
    bar.appendChild(b);
    const pg = document.createElement("div");
    pg.className = "pager";
    if (i > 0) { const a = document.createElement("button"); a.type = "button"; a.textContent = "← 이전"; a.onclick = () => showSub(sec, i - 1, true); pg.appendChild(a); }
    if (i < subs.length - 1) { const a = document.createElement("button"); a.type = "button"; a.textContent = "다음 →"; a.onclick = () => showSub(sec, i + 1, true); pg.appendChild(a); }
    if (pg.children.length) p.appendChild(pg);
  });
  sec.querySelector(".part").after(bar);
  sec._subs = subs; sec._bar = bar;
  showSub(sec, 0, false);
});

function showSub(sec, i, scroll) {
  sec._subs.forEach((p, k) => { p.hidden = k !== i; });
  [...sec._bar.children].forEach((b, k) => b.setAttribute("aria-selected", k === i));
  if (scroll) sec.scrollIntoView({ behavior: "smooth", block: "start" });
}

function showTab(id, scroll) {
  if (!sections.some((s) => s.id === id)) id = sections[0].id;
  sections.forEach((s) => { s.hidden = s.id !== id; });
  mainBtns.forEach((b) => b.setAttribute("aria-selected", b.dataset.t === id));
  try { history.replaceState(null, "", "#" + id); } catch (e) {}
  if (scroll) window.scrollTo({ top: 0, behavior: "smooth" });
}
mainBtns.forEach((b) => b.addEventListener("click", () => showTab(b.dataset.t, true)));
showTab(location.hash.slice(1), false);

/* ---------- 지금 / 없어지면 ---------- */
const IF = {
  oil: {
    now: ["🚗 자동차와 버스가 달려요.", "🧴 플라스틱 물건을 만들어요."],
    gone: ["자동차가 달릴 수 없다면 학교에 어떻게 갈까?", "플라스틱 물건이 줄어들면 무엇이 불편할까?"],
  },
  water: {
    now: ["🚰 마시고 요리해요.", "🛁 씻고 빨래해요.", "🌾 논밭의 곡식을 키워요."],
    gone: ["마실 물이 부족하면 어떻게 될까?", "씻기와 빨래는 어떻게 할까?"],
  },
  tree: {
    now: ["📚 공책과 책을 만들어요.", "🪑 책상과 의자를 만들어요.", "🍎 열매를 얻어요."],
    gone: ["공책과 책을 만들 재료가 없으면?", "숲에 사는 동물은 어디서 살까?"],
  },
};
$("ifButtons").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  $("ifButtons").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
  const d = IF[b.dataset.if];
  $("ifNow").innerHTML = d.now.map((t) => `<li>${t}</li>`).join("");
  $("ifGone").innerHTML = d.gone.map((t) => `<li>${t}</li>`).join("");
});

/* ---------- 색종이 이용 기간 ---------- */
function paper(n) {
  const days = 100 / n;
  $("paperBar").innerHTML = Array.from({ length: days > 50 ? 50 : days }, (_, i) => `<i style="animation-delay:${i * 15}ms"></i>`).join("");
  $("paperOut").innerHTML = `하루 <b>${n}장</b> 쓰면 → 약 <em>${days}일</em> 쓸 수 있어요.`;
}
$("paperButtons").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  $("paperButtons").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
  paper(+b.dataset.n);
});
paper(10);

/* ---------- ○× 확인 ---------- */
const QUIZ = [
  ["모든 자원은 계속 이용할 수 있습니다.", false, "대부분의 자원은 양이 정해져 있어서 계속 이용하기 어려워요."],
  ["석탄은 계속 이용할 수 없는 자원 중 하나입니다.", true, "석탄도 양이 정해져 있어요. 시간이 지나면 고갈될 수 있어요."],
  ["이용하는 양을 줄이면 이용할 수 있는 기간이 늘어납니다.", true, "쓰는 양이 줄면 그 자원을 더 오래 이용할 수 있어요."],
];
$("quiz").innerHTML = QUIZ.map(
  (q, i) => `<li><p>${i + 1}. ${q[0]}</p>
    <div class="ox" data-i="${i}"><button type="button" data-a="1" aria-pressed="false">○</button><button type="button" data-a="0" aria-pressed="false">✕</button></div>
    <p class="fb" id="fb${i}" aria-live="polite"></p></li>`
).join("");
$("quiz").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const i = +b.parentElement.dataset.i;
  b.parentElement.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
  const ok = (b.dataset.a === "1") === QUIZ[i][1];
  $("fb" + i).className = "fb " + (ok ? "ok" : "no");
  $("fb" + i).textContent = (ok ? "👍 맞아요! " : "🤔 다시 생각해 봐요. ") + QUIZ[i][2];
});

/* ---------- 계속 이용하기 어려운 자원 카드 ---------- */
const WIKI = "https://upload.wikimedia.org/wikipedia/commons/";
const thumb = (p, f) => `${WIKI}thumb/${p}/${f}/960px-${f}`;
const cm = (src, file, by, lic) => ({ src, by, lic, page: "https://commons.wikimedia.org/wiki/File:" + file });
const GROUPS = [
  { name: "⛏️ 땅속에서 얻는 자원", items: [
    { name: "철", icon: "🔩", photo: { src: "img/iron.jpg" }, where: "땅속의 철광석", use: ["🏢 건물 뼈대", "🚗 자동차", "🔨 못·철길"],
      why: ["철광석 양 = 정해져 있음", "캐서 쓸수록 → 줄어듦", "새로 생기려면 → 오랜 시간"], save: "쓰던 철 → 녹여서 다시 사용" },
    { name: "구리", icon: "🔌", photo: cm(thumb("0/06", "Native_Copper_Macro_Digon3.jpg"), "Native_Copper_Macro_Digon3.jpg", "Jonathan Zander (Digon3)", "CC BY-SA 3.0"), where: "땅속의 구리 광석", use: ["🔌 전선", "🪙 동전", "🍳 냄비"],
      why: ["구리 광석 양 = 정해져 있음", "많이 캐서 쓰면 → 줄어듦"], save: "전선·동전 → 모아서 다시 사용" },
    { name: "금", icon: "🥇", photo: cm(thumb("a/a4", "Gold_nugget_%28placer_gold%29_1_%2817001285916%29.jpg"), "Gold_nugget_(placer_gold)_1_(17001285916).jpg", "James St. John", "CC BY 2.0"), where: "광산 · 강바닥의 모래", use: ["💍 반지·목걸이", "📱 전자 제품 부품"],
      why: ["금이 있는 곳 = 많지 않음", "양이 적음 → 쉽게 부족해짐"], save: "쓰던 금 → 녹여서 다시 사용" },
    { name: "모래·자갈", icon: "🏗️", photo: cm(thumb("f/ff", "Bournemouth%2C_sand_pile_at_Boscombe_-_geograph.org.uk_-_4330387.jpg"), "Bournemouth,_sand_pile_at_Boscombe_-_geograph.org.uk_-_4330387.jpg", "Jonathan Hutchins", "CC BY-SA 2.0"), where: "강 · 바다 · 땅", use: ["🏢 콘크리트(건물·다리)", "🥛 유리"],
      why: ["너무 많이 퍼냄 → 강바닥·해변이 깎임", "다시 쌓이는 데 → 오랜 시간"], save: "꼭 필요한 만큼만 퍼내기" },
  ] },
  { name: "🌿 물과 생물에서 얻는 자원", items: [
    { name: "나무·열매 (숲)", icon: "🌳", photo: { src: "img/forest.jpg" }, caption: "나무가 사라져 흙이 드러난 숲", where: "숲 · 산", use: ["🪑 책상·집(목재)", "📄 종이", "🍎 열매"],
      why: ["숲이 한 번 훼손됨", "저절로 되살아나기까지 → 아주 오랜 시간"], save: "종이 아껴 쓰기 · 나무 심기" },
    { name: "지하수", icon: "🚰", photo: { src: "img/groundwater.jpg" }, where: "땅속", use: ["🚰 먹는 물", "🌾 농사", "🏭 공장"],
      why: ["너무 많이 퍼 올림 → 지하수가 줄어듦", "땅속에 다시 차는 데 → 오랜 시간"], save: "물 아껴 쓰기" },
    { name: "물고기·조개", icon: "🐟", photo: cm(thumb("4/4a", "Fishermen_repairing_their_fishing_net.jpg"), "Fishermen_repairing_their_fishing_net.jpg", "Ishtihaar", "CC BY-SA 4.0"), caption: "그물을 손질하는 어부들", where: "바다 · 강 · 갯벌", use: ["🍣 식량(생선·조개)"],
      why: ["너무 많이 잡음 → 수가 줄어듦", "어린 것까지 잡음 → 다시 늘기 어려움"], save: "잡는 양 정하기 · 어린 물고기 놓아주기" },
    { name: "농사짓는 흙", icon: "🌾", where: "논밭", use: ["🌾 곡식", "🥬 채소", "🍓 과일"],
      why: ["비바람에 깎이거나 오염됨", "기름진 흙이 만들어지는 데 → 아주 오랜 시간"], save: "흙을 보호하기 · 오염시키지 않기" },
  ] },
];
const ALL = GROUPS.flatMap((g) => g.items);
const pic = (r) => r.photo ? `<img src="${r.photo.src}" alt="${r.caption || r.name}" loading="lazy">` : `<div class="emoji-pic" aria-hidden="true">${r.icon}</div>`;

$("limitGrid").innerHTML = GROUPS.map((g) => `
  <h4 class="grp">${g.name}</h4>
  <div class="limit-grid">${g.items.map((r) => `
    <button type="button" class="rcard" data-i="${ALL.indexOf(r)}">${pic(r)}<b>${r.name}</b><span class="more">눌러서 보기 👆</span></button>`).join("")}
  </div>`).join("");

const dialog = $("detail");
$("limitGrid").addEventListener("click", (e) => {
  const b = e.target.closest(".rcard");
  if (!b) return;
  const r = ALL[b.dataset.i];
  $("dBody").innerHTML = `
    <h2 id="dName">${r.name}</h2>
    ${pic(r)}
    ${r.caption ? `<p class="cap">${r.caption}</p>` : ""}
    <div class="d-row"><b>📍 어디서 얻을까?</b><p>${r.where}</p></div>
    <div class="d-row"><b>🔧 어디에 쓸까?</b><p>${r.use.map((u) => `<span class="chip">${u}</span>`).join("")}</p></div>
    <div class="d-row warn"><b>⚠️ 왜 계속 이용하기 어려울까?</b><ul>${r.why.map((w) => `<li>${w}</li>`).join("")}</ul></div>
    <div class="d-row save"><b>🌱 이렇게 하면 좋아요</b><p>${r.save}</p></div>
    <p class="small">낱말을 이어서 <b>내 문장</b>으로 만들어 실험관찰 ❸에 써요.</p>`;
  dialog.showModal();
  dialog.scrollTop = 0;
});
$("dClose").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });

$("credits3").innerHTML = "철·나무·지하수 사진: 과학 5-2 교사용 지도서<br>" + ALL.filter((r) => r.photo && r.photo.page)
  .map((r) => `${r.name}: <a href="${r.photo.page}" target="_blank" rel="noopener">${r.photo.by}, ${r.photo.lic} (위키미디어 공용)</a>`).join("<br>");
