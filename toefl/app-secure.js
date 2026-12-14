/* 少爷 TOEFL 刷题器 · 纯前端离线版
   数据：data/sets.json + data/setN.json + audio/
   进度/错题/写作草稿全部存 localStorage，不外传 */

const LS = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
};
const KEY_WRONG = 'tf_wrong_v1';
const KEY_PROG = 'tf_prog_v1';
const KEY_DRAFT = 'tf_draft_v1';
const KEY_SUB = 'tf_sub_v1';

const state = { index: null, set: null, section: null, answers: {}, revealed: {} };


/* ================= 加密站点：解锁层 ================= */
const SEC_SESSION = 'tf_key_v1';
const SEC_ALG = String.fromCharCode(65,69,83) + '-GCM';  // 算法名运行时拼接

let SEC_KEY = null;
const hex2buf = (h) => new Uint8Array(h.match(/../g).map((x) => parseInt(x, 16)));
async function deriveKey(pass, saltHex, iter) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: hex2buf(saltHex), iterations: iter, hash: 'SHA-256' },
    base, { name: SEC_ALG, length: 256 }, false, ['decrypt']);
}
async function secDecrypt(buf) {
  const iv = new Uint8Array(buf.slice(0, 12));
  const body = new Uint8Array(buf.slice(12));   // WebCrypto: 密文与 tag 连在一起
  return crypto.subtle.decrypt({ name: SEC_ALG, iv, tagLength: 128 }, SEC_KEY, body);
}
const DATA_VER = '20261214a';   // 数据版本：只有题库更新时才改这个值

async function secBuf(path, tries = 2) {
  const url = path + (path.includes('?') ? '&' : '?') + 'v=' + DATA_VER;
  let lastErr = null;
  for (let attempt = 0; attempt < tries; attempt++) {
    try {
      const r = await fetch(url, { cache: 'force-cache' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await secDecrypt(await r.arrayBuffer());
    } catch (e) {
      lastErr = e;
      if (attempt + 1 < tries) await new Promise((res) => setTimeout(res, 350));
    }
  }
  throw lastErr || new Error('网络错误');
}
async function secJSON(path) {
  const ck = 'tf_c:' + DATA_VER + ':' + path;
  const hit = sessionStorage.getItem(ck);
  if (hit) {
    try { return JSON.parse(hit); } catch (e) { sessionStorage.removeItem(ck); }
  }
  const txt = new TextDecoder().decode(await secBuf(path));
  try { sessionStorage.setItem(ck, txt); } catch (e) { /* 超配额就跳过缓存 */ }
  return JSON.parse(txt);
}
async function secAudio(node, path) {
  try {
    const buf = await secBuf(path + '.enc');
    node.src = URL.createObjectURL(new Blob([buf], { type: 'audio/mpeg' }));
  } catch (e) { node.title = '音频加载失败'; }
}
async function unlockWith(pass) {
  const cfg = await (await fetch('data/kdf.json')).json();
  SEC_KEY = await deriveKey(pass, cfg.salt, cfg.iter);
  await secJSON('data/sets.enc');
  sessionStorage.setItem(SEC_SESSION, pass);
  return true;
}

const $ = (s) => document.querySelector(s);

/* file:// 双击打开时 fetch 会被浏览器拦截 → 回退到 data/*.js 注入的全局变量 */
async function loadJSON(path, globalName) {
  try {
    const r = await fetch(path);
    if (!r.ok) throw new Error('http ' + r.status);
    return await r.json();
  } catch (e) {
    const g = window[globalName];
    if (g) return g;
    throw e;
  }
}
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

/* ---------- 工具 ---------- */
function fmtTime(sec) {
  const m = Math.floor(sec / 60), s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
function wordCount(t) {
  return (t.trim().match(/[A-Za-z0-9'’-]+/g) || []).length;
}

/* ---------- 首页 ---------- */
async function renderHome() {
  setNav('home');
  const v = $('#view');
  v.innerHTML = '';
  if (!state.index) {
    try { state.index = await secJSON('data/sets.enc'); }
    catch (e) {
      v.appendChild(el('div', 'empty', '题库未生成。请先运行 <span class="kbd">python3 build_data.py</span> 导入数据。'));
      return;
    }
  }
  v.appendChild(el('h1', null, '套卷'));
  v.appendChild(el('p', 'sub', `共 ${state.index.sets.length} 套 · 题库来源：ETS 官方免费练习卷（个人学习使用）`));

  const prog = LS.get(KEY_PROG, {});
  const grid = el('div', 'grid');
  state.index.sets.forEach((s) => {
    const p = prog[s.id] || {};
    const card = el('div', 'card');
    card.appendChild(el('div', 't', s.title));
    const m = el('div', 'm');
    m.innerHTML = s.sections.map((sec) => {
      const done = p[sec.key]?.done || 0;
      const total = sec.count || 0;
      const cls = total && done >= total ? 'done' : done ? 'half' : '';
      return `<span class="pill ${cls}">${sec.title} ${done}/${total}</span>`;
    }).join('');
    card.appendChild(m);
    card.appendChild(el('div', 'hint', s.source || ''));
    const go = el('button', 'btn', '开始做题 →');
    go.style.marginTop = '10px';
    go.onclick = (ev) => { ev.stopPropagation(); openSet(s.id); };
    card.appendChild(go);
    card.onclick = () => openSet(s.id);
    grid.appendChild(card);
  });
  v.appendChild(grid);
  if (!fillMeta) {
    FILL_LOADER('data/fill-meta')
      .then((m) => { fillMeta = m; return FILL_LOADER('data/fill-c01'); })
      .then((d) => { fillChunks[0] = d.items || []; })
      .catch(() => {});
  }
}

/* ---------- 打开套卷 ---------- */
async function openSet(id) {
  const meta = state.index.sets.find((s) => s.id === id);
  const v = $('#view');
  v.innerHTML = '<div class="empty">正在加载套卷…（首次约 1-2 秒）</div>';
  window.scrollTo(0, 0);
  try {
    const data = await secJSON(`data/${id}.enc`);
    if (!data || !data.sections || !data.sections.length) throw new Error('题库结构异常');
    state.set = data;
    state.section = data.sections[0].key;
    renderSet(meta);
  } catch (e) {
    v.innerHTML = '';
    v.appendChild(el('div', 'empty',
      `套卷加载失败：<b>${(e && e.name) || 'Error'}</b> ${(e && e.message) || ''}<br><br>`));
    const b1 = el('button', 'btn', '重试');
    b1.onclick = () => openSet(id);
    const b2 = el('button', 'btn ghost', '重新登录');
    b2.onclick = () => { sessionStorage.clear(); location.reload(); };
    v.appendChild(b1); v.appendChild(b2);
    v.appendChild(el('div', 'sub', `设备：${navigator.userAgent.slice(0, 150)}`));
  }
}

function renderSet(meta) {
  setNav('home');
  const v = $('#view');
  v.innerHTML = '';
  const back = el('button', 'btn ghost', '← 返回套卷');
  back.onclick = () => { state.set = null; renderHome(); };
  v.appendChild(back);
  v.appendChild(el('h1', null, state.set.title));
  v.appendChild(el('p', 'sub', `${state.set.source || ''} · ${state.set.note || ''}`));

  const tabs = el('div', 'tabs');
  state.set.sections.forEach((sec) => {
    const b = el('button', 'tab' + (sec.key === state.section ? ' active' : ''), `${sec.title}`);
    b.onclick = () => { state.section = sec.key; renderSet(meta); };
    tabs.appendChild(b);
  });
  v.appendChild(tabs);

  const sec = state.set.sections.find((s) => s.key === state.section);
  const box = el('div');
  v.appendChild(box);
  if (sec.kind === 'mcq') renderMCQ(sec, box);
  else if (sec.kind === 'writing') renderWriting(sec, box);
  else if (sec.kind === 'speaking') renderSpeaking(sec, box);
  else box.appendChild(el('div', 'empty', '本节暂无可练内容'));
}

/* ---------- 客观题 ---------- */
function renderMCQ(sec, box) {
  sec.groups.forEach((g) => {
    const panel = el('div', 'panel');
    if (g.title) panel.appendChild(el('h3', null, g.title));
    if (g.audio) {
      const a = el('audio', 'audio');
      a.controls = true; a.preload = 'none'; secAudio(a, g.audio);
      panel.appendChild(a);
    }
    if (g.passage) {
      const p = el('div', 'passage', g.passage);
      panel.appendChild(p);
    }
    g.items.forEach((it) => {
      const q = el('div', 'qbox');
      const head = el('div', 'qhead');
      head.appendChild(el('span', 'qno', `Q${it.no}`));
      const tag = el('span', 'pill', it.type || '细节题');
      head.appendChild(tag);
      q.appendChild(head);
      q.appendChild(el('div', null, it.question));

      const key = `${state.set.id}::${sec.key}::${g.id}::${it.no}`;
      const saved = state.answers[key];
      it.options.forEach((o) => {
        const opt = el('div', 'opt' + (saved === o.k ? ' sel' : ''), `<b>${o.k}</b>. ${o.t}`);
        opt.onclick = () => {
          if (state.revealed[key]) return;
          state.answers[key] = o.k;
          [...q.querySelectorAll('.opt')].forEach((x) => x.classList.remove('sel'));
          opt.classList.add('sel');
        };
        q.appendChild(opt);
      });

      const row = el('div', 'row');
      const submit = el('button', 'btn', '提交');
      const expBox = el('div');
      submit.onclick = () => {
        const mine = state.answers[key];
        if (!mine) { alert('先选一个答案'); return; }
        state.revealed[key] = true;
        q.querySelectorAll('.opt').forEach((x) => {
          const k = x.querySelector('b').textContent;
          if (k === it.answer) x.classList.add('correct');
          if (k === mine && mine !== it.answer) x.classList.add('wrong');
        });
        expBox.innerHTML = `<div class="exp"><b>${mine === it.answer ? '✅ 正确' : '❌ 错误'} · 答案 ${it.answer}</b>${it.explain ? '<br>' + it.explain : ''}</div>`;
        submit.disabled = true;
        // 记录"这题已作答"（进度与正确率统计都靠它）
        const doneK = state.set.id + '::' + sec.key;
        const doneArr = new Set(LS.get('tf_done_' + doneK, []));
        doneArr.add(String(it.no));
        LS.set('tf_done_' + doneK, [...doneArr]);
        recordProgress(sec.key);
        recordWrong(sec, g, it, mine);
      };
      if (state.revealed[key]) {
        submit.disabled = true;
        expBox.innerHTML = `<div class="exp"><b>答案 ${it.answer}</b>${it.explain ? '<br>' + it.explain : ''}</div>`;
      }
      row.appendChild(submit);
      q.appendChild(row);
      q.appendChild(expBox);
      panel.appendChild(q);
    });
    box.appendChild(panel);
  });
}

/* ---------- 写作 ---------- */
const WTYPE = {
  build_sentence: { t: '造句 Build a Sentence', hint: '把词块组成一个语法正确的句子，注意时态/主谓一致/冠词' },
  email: { t: '邮件 Write an Email', hint: '7 分钟 · 覆盖全部要求点 · 语气合场景 · 开头结尾完整' },
  academic: { t: '学术讨论 Academic Discussion', hint: '10 分钟 · 100 词以上 · 表态 + 理由 + 例子 + 回应他人' },
};

function renderWriting(sec, box) {
  sec.tasks.forEach((t) => {
    const info = WTYPE[t.type] || { t: t.type, hint: '' };
    const panel = el('div', 'panel');
    panel.appendChild(el('h3', null, info.t));
    panel.appendChild(el('div', 'sub', info.hint + (t.note ? ' · ' + t.note : '')));

    if (t.prompt) panel.appendChild(el('div', 'passage', t.prompt));
    if (t.scenario) panel.appendChild(el('div', 'passage', t.scenario));

    const row = el('div', 'row');
    const timer = el('span', 'timer', fmtTime(t.limit_sec || 600));
    row.appendChild(timer);
    const wc = el('span', 'wc', '0 词');
    row.appendChild(wc);
    const startBtn = el('button', 'btn ghost', '开始计时');
    row.appendChild(startBtn);
    panel.appendChild(row);

    const ta = el('textarea');
    const draftKey = `${state.set.id}::${sec.key}::${t.id}`;
    const drafts = LS.get(KEY_DRAFT, {});
    if (drafts[draftKey]) ta.value = drafts[draftKey];
    ta.oninput = () => {
      const n = wordCount(ta.value);
      wc.textContent = `${n} 词`;
      wc.className = 'wc' + (t.min_words && n >= t.min_words ? ' ok' : '');
      const d = LS.get(KEY_DRAFT, {}); d[draftKey] = ta.value; LS.set(KEY_DRAFT, d);
    };
    ta.oninput();
    panel.appendChild(ta);

    let timerId = null, left = t.limit_sec || 600;
    startBtn.onclick = () => {
      if (timerId) { clearInterval(timerId); timerId = null; startBtn.textContent = '继续计时'; return; }
      startBtn.textContent = '暂停';
      timerId = setInterval(() => {
        left--; timer.textContent = fmtTime(Math.max(0, left));
        timer.className = 'timer' + (left < 60 ? ' danger' : '');
        if (left <= 0) { clearInterval(timerId); timerId = null; startBtn.textContent = '时间到'; startBtn.disabled = true; }
      }, 1000);
    };

    const saveRow = el('div', 'row');
    const sub = el('button', 'btn', '保存到「待批改」');
    sub.onclick = () => {
      const subs = LS.get(KEY_SUB, {});
      subs[draftKey] = {
        set: state.set.id, section: sec.key, task: t.id, type: t.type,
        prompt: (t.prompt || t.scenario || '').slice(0, 400),
        text: ta.value, words: wordCount(ta.value), at: new Date().toISOString(),
      };
      LS.set(KEY_SUB, subs);
      sub.textContent = '✓ 已保存';
      setTimeout(() => (sub.textContent = '保存到「待批改」'), 1200);
    };
    saveRow.appendChild(sub);
    panel.appendChild(saveRow);
    panel.appendChild(el('div', 'hint', '做完点右上「导出批改」→ 生成文件发给六六，按 6 分制 rubric 批改'));
    box.appendChild(panel);
  });
}

/* ---------- 口语 ---------- */
function renderSpeaking(sec, box) {
  sec.tasks.forEach((t) => {
    const panel = el('div', 'panel');
    panel.appendChild(el('h3', null, t.title || t.type));
    if (t.prompt) panel.appendChild(el('div', 'passage', t.prompt));
    panel.appendChild(el('div', 'sub', `准备 ${t.prep_sec || 0}s · 作答 ${t.answer_sec || 45}s`));

    const row = el('div', 'row');
    const btn = el('button', 'btn', '🎙 开始录音');
    const timer = el('span', 'timer', fmtTime(t.answer_sec || 45));
    row.appendChild(btn); row.appendChild(timer);
    panel.appendChild(row);

    const out = el('div', 'hint', '录完可以回放，然后把录音文件发给六六做转写+评分');
    panel.appendChild(out);

    let rec = null, chunks = [], tid = null;
    btn.onclick = async () => {
      if (rec && rec.state === 'recording') { rec.stop(); return; }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        rec = new MediaRecorder(stream); chunks = [];
        rec.ondataavailable = (e) => chunks.push(e.data);
        rec.onstop = () => {
          const blob = new Blob(chunks, { type: 'audio/webm' });
          const url = URL.createObjectURL(blob);
          const a = el('audio', 'audio'); a.controls = true; a.src = url;
          out.innerHTML = ''; out.appendChild(a);
          const dl = el('a', 'btn ghost', '下载录音');
          dl.href = url; dl.download = `${state.set.id}_${t.id}.webm`;
          out.appendChild(dl);
          btn.textContent = '🎙 重录';
          clearInterval(tid); stream.getTracks().forEach((x) => x.stop());
        };
        rec.start();
        btn.textContent = '⏹ 停止';
        let left = t.answer_sec || 45;
        tid = setInterval(() => { left--; timer.textContent = fmtTime(Math.max(0, left)); if (left <= 0) rec.stop(); }, 1000);
      } catch (e) { out.textContent = '无法访问麦克风：' + e.message; }
    };
    box.appendChild(panel);
  });
}

/* ---------- 进度 / 错题 ---------- */
function recordProgress(secKey) {
  const p = LS.get(KEY_PROG, {});
  const id = state.set.id;
  p[id] = p[id] || {};
  p[id][secKey] = p[id][secKey] || { done: 0 };
  const key = `${id}::${secKey}`;
  const doneSet = new Set(LS.get('tf_done_' + key, []));
  p[id][secKey].done = doneSet.size;
  LS.set(KEY_PROG, p);
  updateBadge();
}
function markDone(key) {
  const arr = new Set(LS.get('tf_done_' + key, []));
  return arr;
}
function recordWrong(sec, g, it, mine) {
  const list = LS.get(KEY_WRONG, []);
  const key = `${state.set.id}::${sec.key}::${g.id}::${it.no}`;
  const pos = list.findIndex((x) => x.key === key);
  if (mine === it.answer) {
    if (pos >= 0) { list.splice(pos, 1); LS.set(KEY_WRONG, list); updateBadge(); }
    return;
  }
  if (pos < 0) {
    list.push({
      key, set: state.set.id, secKey: sec.key, section: sec.title, no: it.no, type: it.type || '',
      question: it.question, mine, answer: it.answer, explain: it.explain || '',
      at: new Date().toISOString(),
    });
    LS.set(KEY_WRONG, list);
  }
  updateBadge();
}
function updateBadge() {
  $('#wrong-count').textContent = LS.get(KEY_WRONG, []).length;
}

/* ---------- 错题本 ---------- */
function fmtDate(ts) {
  try { return new Date(ts).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }); }
  catch (e) { return ''; }
}

function gotoFill(idx) {
  fillIdx = idx;
  saveFillPos();
  renderFill();
  window.scrollTo(0, 0);
}

function renderWrong() {
  setNav('wrong');
  const v = $('#view'); v.innerHTML = '';
  v.appendChild(el('h1', null, '错题本'));

  const list = getWrongList();
  const fills = list.filter((x) => x.kind === 'fill');
  const mcqs = list.filter((x) => x.kind !== 'fill');

  v.appendChild(el('p', 'sub',
    '共 ' + list.length + ' 题（填词 ' + fills.length + ' · 选择 ' + mcqs.length + '）· 重做对了会自动从本子里消掉'));

  if (!list.length) {
    v.appendChild(el('div', 'empty', '还没有错题，去刷题吧 ♪'));
    return;
  }

  if (fills.length) {
    v.appendChild(el('h2', null, '填词题（' + fills.length + '）'));
    const panel = el('div', 'panel');
    fills.slice().sort((a, b) => b.ts - a.ts).forEach((w) => {
      const d = el('div', 'wrongitem');
      const head = el('div');
      head.innerHTML = '<b>填词 · 第 ' + w.no + ' 题</b> ' +
        '<span class="pill">' + w.score + '/' + w.total + '</span> ' +
        '<span class="hint">' + fmtDate(w.ts) + ' · 第 ' + w.batch + ' 批</span>';
      d.appendChild(head);
      d.appendChild(el('div', 'hint', (w.passage || '') + '…'));

      const tb = el('div', 'blanklist');
      (w.blanks || []).forEach((b, i) => {
        const row = el('div', 'blankrow');
        row.innerHTML = '<span class="bn">空' + (i + 1) + '</span>' +
          '<span class="bu">你填：<b class="r">' + (b.user || '（空）') + '</b></span>' +
          '<span class="bc">正确：<b class="g">' + ((b.prefix || '') + (b.correct || '')) + '</b>' +
          (b.correct ? '（补 ' + b.correct + '）' : '') + '</span>';
        tb.appendChild(row);
      });
      d.appendChild(tb);

      const redo = el('button', 'btn ghost', '重做这题 →');
      redo.onclick = () => gotoFill(w.no - 1);
      d.appendChild(redo);
      panel.appendChild(d);
    });
    v.appendChild(panel);
  }

  if (mcqs.length) {
    v.appendChild(el('h2', null, '选择题（' + mcqs.length + '）'));
    const panel = el('div', 'panel');
    mcqs.slice().reverse().forEach((w) => {
      const d = el('div', 'wrongitem');
      d.innerHTML = '<b>' + w.set + ' · ' + w.section + ' · Q' + w.no + '</b> <span class="pill">' + (w.type || '') + '</span><br>' +
        (w.question || '') + '<br>' +
        '<span style="color:#ff5b5b">你的答案：' + w.mine + '</span> · <span style="color:#34c759">正确：' + w.answer + '</span>' +
        (w.explain ? '<div class="hint">' + w.explain + '</div>' : '');
      panel.appendChild(d);
    });
    v.appendChild(panel);
  }

  const clr = el('button', 'btn ghost', '清空错题本');
  clr.onclick = () => { if (confirm('确定清空？')) { setWrongList([]); updateBadge(); renderWrong(); } };
  v.appendChild(clr);
}

/* ---------- 导出批改 ---------- */
function buildStats() {
  const wrong = getWrongList();
  const mcqWrong = wrong.filter((w) => w.kind !== 'fill');
  const fillWrong = wrong.filter((w) => w.kind === 'fill');

  // 填词
  const done = LS.get(FILL_KEY, {}).done || {};
  const recs = Object.values(done);
  const scoreSum = recs.reduce((a, r) => a + (r.score || 0), 0);
  const blankSum = recs.reduce((a, r) => a + (r.total || 10), 0);
  let unanswered = 0, spelling = 0;
  const wordCount = {};
  fillWrong.forEach((w) => (w.blanks || []).forEach((b) => {
    if (!b.user) unanswered += 1; else spelling += 1;
    const cw = (((b.prefix || '') + (b.correct || '')).toLowerCase());
    if (cw) wordCount[cw] = (wordCount[cw] || 0) + 1;
  }));
  const topWrongWords = Object.entries(wordCount).sort((a, b) => b[1] - a[1]).slice(0, 12)
    .map(([w, n]) => ({ word: w, times: n }));

  // 选择题：按 套卷+模块
  const prog = LS.get(KEY_PROG, {});
  const bySection = [];
  Object.keys(prog).forEach((set) => {
    Object.keys(prog[set] || {}).forEach((secKey) => {
      const answered = (prog[set][secKey] || {}).done || 0;
      if (!answered) return;
      const wrongN = mcqWrong.filter((w) => w.set === set && w.secKey === secKey).length;
      bySection.push({
        set, section: secKey, answered, wrong: wrongN,
        accuracy: answered ? +(((answered - wrongN) / answered) * 100).toFixed(1) : null,
      });
    });
  });
  const mcqAnswered = bySection.reduce((a, x) => a + x.answered, 0);

  return {
    fill: {
      attempted_items: recs.length,
      score_sum: scoreSum,
      blank_total: blankSum,
      accuracy: blankSum ? +((scoreSum / blankSum) * 100).toFixed(1) : null,
      error_types: { unanswered, spelling_wrong: spelling },
      top_wrong_words: topWrongWords,
    },
    mcq: {
      answered: mcqAnswered,
      wrong: mcqWrong.length,
      accuracy: mcqAnswered ? +(((mcqAnswered - mcqWrong.length) / mcqAnswered) * 100).toFixed(1) : null,
      by_section: bySection,
    },
    wrong_items: wrong.length,
  };
}

function renderExport() {
  setNav('export');
  const v = $('#view'); v.innerHTML = '';
  v.appendChild(el('h1', null, '导出批改'));

  const stats = buildStats();
  v.appendChild(el('p', 'sub', '导出一个 JSON，发给六六 → 客观题出统计、写作按 6 分制 rubric 逐句批改'));

  // —— 统计预览 ——
  const card = el('div', 'panel');
  card.appendChild(el('h3', null, '📊 本次统计'));
  const acc = stats.fill.accuracy;
  card.appendChild(el('div', 'hint',
    `填词：已做 ${stats.fill.attempted_items} 题 · 得分 ${stats.fill.score_sum}/${stats.fill.blank_total}` +
    (acc != null ? ` · 正确率 <b>${acc}%</b>` : '') +
    ` · 未作答空 ${stats.fill.error_types.unanswered} 个 · 拼写/词形错 ${stats.fill.error_types.spelling_wrong} 个`));
  card.appendChild(el('div', 'hint',
    `选择题：已答 ${stats.mcq.answered} 题 · 错 ${stats.mcq.wrong} 题` +
    (stats.mcq.accuracy != null ? ` · 正确率 <b>${stats.mcq.accuracy}%</b>` : '')));

  if (stats.fill.top_wrong_words.length) {
    card.appendChild(el('div', 'hint', '高频错词：' +
      stats.fill.top_wrong_words.map((x) => `${x.word}(${x.times})`).join('、')));
  }
  if (stats.mcq.by_section.length) {
    const tb = el('div');
    tb.innerHTML = stats.mcq.by_section.map((x) =>
      `<div class="hint">${x.set} · ${x.section}：答 ${x.answered} · 错 ${x.wrong} · 正确率 ${x.accuracy}%</div>`).join('');
    card.appendChild(tb);
  }
  v.appendChild(card);

  // —— 写作待批 ——
  const subs = LS.get(KEY_SUB, {});
  const keys = Object.keys(subs);
  v.appendChild(el('div', 'hint', `待批改写作：${keys.length} 条`));
  keys.forEach((k) => {
    const sub = subs[k];
    const p = el('div', 'panel');
    p.appendChild(el('h3', null, `${sub.set} · ${sub.type} · ${sub.words} 词`));
    p.appendChild(el('div', 'passage', sub.text || '(空)'));
    v.appendChild(p);
  });

  const row = el('div', 'row');
  const btn = el('button', 'btn', '⬇ 下载 submission.json');
  btn.onclick = () => {
    const payload = {
      student: 'Joe', app: 'toefl-trainer', version: 2,
      exported_at: new Date().toISOString(),
      stats: buildStats(),
      fill_done: LS.get(FILL_KEY, {}).done || {},
      wrong: getWrongList(),
      submissions: subs,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `toefl_submission_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };
  row.appendChild(btn);
  v.appendChild(row);
}

/* 填词题 loader */
const FILL_LOADER = (p) => secJSON(p + '.enc');

/* ---------- 填词题（Vincent 老师题库 · 分块懒加载） ---------- */
const FILL_KEY = 'tf_fill_v1';
let fillMeta = null;
const fillChunks = {};      // 块号 -> items[]
let fillIdx = 0;

function fillChunkSize() { return (fillMeta && fillMeta.chunkSize) || 10; }
function fillChunkName(c) { return 'data/fill-c' + String(c + 1).padStart(2, '0'); }

async function loadFillMeta() {
  if (fillMeta) return fillMeta;
  fillMeta = await FILL_LOADER('data/fill-meta');
  const saved = LS.get(FILL_KEY, {});
  fillIdx = Math.max(0, Math.min(saved.last || 0, (fillMeta.count || 1) - 1));
  return fillMeta;
}

async function ensureFillChunk(idx) {
  const cs = fillChunkSize();
  const c = Math.floor(idx / cs);
  if (fillChunks[c]) return fillChunks[c];
  const d = await FILL_LOADER(fillChunkName(c));
  fillChunks[c] = d.items || [];
  return fillChunks[c];
}

function fillItemAt(idx) {
  const cs = fillChunkSize();
  const c = Math.floor(idx / cs);
  return (fillChunks[c] || [])[idx - c * cs];
}

/* 预取下一块（不阻塞当前渲染） */
function prefetchNextChunk() {
  const cs = fillChunkSize();
  const c = Math.floor(fillIdx / cs);
  const next = c + 1;
  if (fillMeta && next < (fillMeta.chunks || 99)) {
    ensureFillChunk(next * cs).catch(() => {});
  }
}

async function renderFill() {
  setNav('fill');
  const v = $('#view');
  if (!fillMeta) {
    v.innerHTML = '<div class="empty">正在加载填词题…</div>';
    try { await loadFillMeta(); }
    catch (e) {
      v.innerHTML = '';
      v.appendChild(el('div', 'empty', '题库加载失败：' + ((e && e.message) || e) + '<br><br>网络可能断了一下，点下面重试'));
      const retry = el('button', 'btn', '重试');
      retry.onclick = () => renderFill();
      v.appendChild(retry);
      return;
    }
  }
  await paintFill();
}

async function paintFill() {
  const v = $('#view');
  const cs = fillChunkSize();
  const chunkNo = Math.floor(fillIdx / cs) + 1;

  let it = fillItemAt(fillIdx);
  if (!it) {
    v.innerHTML = '<div class="empty">正在加载第 ' + (fillIdx + 1) + ' 题…</div>';
    try { await ensureFillChunk(fillIdx); }
    catch (e) {
      v.innerHTML = '';
      v.appendChild(el('div', 'empty', '第 ' + (fillIdx + 1) + ' 题加载失败：' + ((e && e.message) || e)));
      const retry = el('button', 'btn', '重试');
      retry.onclick = () => paintFill();
      v.appendChild(retry);
      return;
    }
    it = fillItemAt(fillIdx);
    if (!it) { v.innerHTML = '<div class="empty">题目数据异常</div>'; return; }
  }
  prefetchNextChunk();

  const saved = LS.get(FILL_KEY, {});
  const prev = (saved.done || {})[it.id];

  v.innerHTML = '';
  v.appendChild(el('h1', null, '填词题专练'));
  v.appendChild(el('p', 'sub',
    '第 ' + (fillIdx + 1) + ' / ' + fillMeta.count + ' 题 · Vincent 老师题库 · 第 ' + chunkNo + ' 批（已缓存 ' + Object.keys(fillChunks).length + ' 批）'));

  if (fillIdx % cs === 0 && fillIdx > 0) {
    const su = fillBatchSummary(fillIdx / cs - 1);
    if (su.attempts) {
      const nd = batchSummaryNode(fillIdx / cs - 1);
      const x = el('button', 'btn ghost', '收起');
      x.style.cssText = 'margin-left:10px;padding:2px 10px;font-size:12px';
      x.onclick = () => nd.remove();
      nd.appendChild(x);
      v.appendChild(nd);
    }
  }

  const box = el('div', 'fillbox');
  const para = el('div', 'fillpassage');
  it.parts.forEach((part) => {
    if (part.type === 'text') {
      para.appendChild(document.createTextNode(part.v));
    } else {
      const b = it.blanks[part.idx];
      const maxLen = Math.max(b.answer ? b.answer.length : b.n, b.n, 1) + 2;
      const inp = el('input', 'fillinput');
      inp.type = 'text';
      inp.autocomplete = 'off';
      inp.spellcheck = false;
      inp.maxLength = maxLen;
      inp.style.width = Math.max(38, (b.n + 2) * 13) + 'px';
      inp.dataset.idx = String(part.idx);
      inp.setAttribute('aria-label', '第' + (part.idx + 1) + '空');
      if (prev && prev.answers && prev.answers[part.idx] != null) inp.value = prev.answers[part.idx];
      inp.oninput = () => { inp.classList.remove('ok', 'bad'); };
      para.appendChild(inp);
    }
  });
  box.appendChild(para);
  v.appendChild(box);

  const marks = el('div', 'fillmarks');
  marks.id = 'fill-marks';
  if (prev && prev.score != null) {
    marks.innerHTML = '<span class="sub">上次：<b>' + prev.score + '/10</b>（' + new Date(prev.ts).toLocaleDateString() + '）</span>';
  }
  v.appendChild(marks);

  const row = el('div', 'row');
  const bPrev = el('button', 'btn ghost', '← 上一题');
  bPrev.disabled = fillIdx === 0;
  bPrev.onclick = async () => { fillIdx = Math.max(0, fillIdx - 1); saveFillPos(); await paintFill(); };
  const bSubmit = el('button', 'btn', '提交判分');
  bSubmit.onclick = async () => { await gradeFill(); };
  const bShow = el('button', 'btn ghost', '显示答案');
  bShow.onclick = () => revealFill();
  const bSum = el('button', 'btn ghost', '本批小结');
  bSum.onclick = () => showBatchSummary(Math.floor(fillIdx / fillChunkSize()));
  const bNext = el('button', 'btn', '下一题 →');
  bNext.onclick = async () => {
    fillIdx = Math.min(fillMeta.count - 1, fillIdx + 1);
    saveFillPos();
    await paintFill();
  };
  row.append(bPrev, bSubmit, bShow, bSum, bNext);
  v.appendChild(row);
}

function saveFillPos() {
  const saved = LS.get(FILL_KEY, {});
  saved.last = fillIdx;
  LS.set(FILL_KEY, saved);
}

async function gradeFill() {
  const it = fillItemAt(fillIdx);
  if (!it) return;
  const inputs = [...document.querySelectorAll('.fillinput')];
  const typed = inputs.map((i) => i.value.trim());
  const detail = [];
  let score = 0;
  inputs.forEach((inp, k) => {
    const b = it.blanks[k];
    const t = typed[k].toLowerCase().replace(/[^a-z]/g, '');
    const word = (b.prefix + t).toLowerCase();
    const ok = !!(t && (t === (b.answer || '').toLowerCase() || word === (b.word || '').toLowerCase()));
    inp.classList.remove('ok', 'bad');
    inp.classList.add(ok ? 'ok' : 'bad');
    if (ok) score += 1;
    detail.push({ prefix: b.prefix, user: typed[k], correct: b.answer || b.word || '', ok });
  });

  const total = it.blanks.length;
  const saved = LS.get(FILL_KEY, {});
  saved.done = saved.done || {};
  saved.done[it.id] = { score, ts: Date.now(), answers: typed, idx: fillIdx, total };
  saved.last = fillIdx;
  LS.set(FILL_KEY, saved);

  // 错题本：整题一条，带逐空明细（重做对了就自动销账）
  recordFillWrong(it, score, total, detail);

  const marks = $('#fill-marks');
  if (marks) {
    marks.innerHTML = '<div class="sub">得分：<b class="' + (score === total ? 'g' : score * 2 >= total ? 'y' : 'r') + '">' +
      score + '/' + total + '</b> · 已记录' + (score < total ? '（错题已进错题本）' : '') + '</div>';
  }
  if (typeof updateBadge === 'function') updateBadge();

  // 每做完一批（10 题）自动出小结
  if ((fillIdx + 1) % fillChunkSize() === 0) showBatchSummary(Math.floor(fillIdx / fillChunkSize()));
}

function recordFillWrong(it, score, total, detail) {
  const list = getWrongList();
  const key = 'fill::' + it.id;
  const idx = list.findIndex((x) => x.key === key);
  if (score === total) {
    if (idx >= 0) { list.splice(idx, 1); setWrongList(list); }
    return;
  }
  const rec = {
    kind: 'fill', key, id: it.id, no: fillIdx + 1, batch: Math.floor(fillIdx / fillChunkSize()) + 1,
    score, total, ts: Date.now(),
    passage: (it.parts || []).filter((p) => p.type === 'text').map((p) => p.v).join('').slice(0, 220),
    blanks: detail.filter((d) => !d.ok),
    at: new Date().toISOString(),
  };
  if (idx >= 0) list[idx] = rec; else list.push(rec);
  setWrongList(list);
}

function getWrongList() { return LS.get(KEY_WRONG, []); }
function setWrongList(list) { LS.set(KEY_WRONG, list); }

function fillBatchSummary(batch) {
  const cs = fillChunkSize();
  const start = batch * cs;
  const end = Math.min(start + cs, fillMeta.count);
  const done = (LS.get(FILL_KEY, {}).done) || {};
  const rows = [];
  let sum = 0, maxSum = 0;
  const wrongNos = [];
  for (let i = start; i < end; i++) {
    const rec = Object.values(done).find((d) => d.idx === i);
    if (rec) {
      sum += rec.score;
      maxSum += rec.total || 10;
      if (rec.score < (rec.total || 10)) wrongNos.push(i + 1);
    }
  }
  const attempts = Object.values(done).filter((d) => d.idx >= start && d.idx < end).length;
  return { batch: batch + 1, from: start + 1, to: end, attempts, sum, maxSum, wrongNos };
}

function batchSummaryNode(batch) {
  const su = fillBatchSummary(batch);
  const box = el('div', 'batchsum');
  box.innerHTML = '<b>📊 第 ' + su.batch + ' 批小结（第 ' + su.from + '–' + su.to + ' 题）</b><br>' +
    '已做 <b>' + su.attempts + '/' + (su.to - su.from + 1) + '</b> 题 · 得分 <b>' + su.sum + '/' + su.maxSum + '</b>' +
    (su.wrongNos.length ? ' · 错题：<span class="r">第 ' + su.wrongNos.join('、') + ' 题</span>' : ' · <span class="g">全对 🎉</span>');
  box.dataset.su = JSON.stringify(su);
  return box;
}

function showBatchSummary(batch) {
  document.querySelectorAll('.batchsum').forEach((n) => n.remove());
  const box = batchSummaryNode(batch);
  $('#view').appendChild(box);
  box.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function revealFill() {
  const it = fillItemAt(fillIdx);
  if (!it) return;
  [...document.querySelectorAll('.fillinput')].forEach((inp, k) => {
    const b = it.blanks[k];
    inp.value = b.answer || b.word || '';
    inp.classList.add('shown');
  });
  const marks = $('#fill-marks');
  if (marks) marks.innerHTML = '<div class="sub">已显示答案（这次不计分）</div>';
}

/* ---------- 导航 ---------- */
function setNav(which) {
  ['home', 'fill', 'wrong', 'export'].forEach((k) => {
    const b = $(`#nav-${k}`);
    if (b) b.classList.toggle('active', k === which);
  });
}
$('#nav-home').onclick = () => { state.set = null; renderHome(); };
$('#nav-wrong').onclick = renderWrong;
$('#nav-export').onclick = renderExport;
$('#nav-fill').onclick = renderFill;

updateBadge();
window.addEventListener('unhandledrejection', (e) => {
  const v = $('#view');
  const msg = (e.reason && (e.reason.message || e.reason.name)) || String(e.reason);
  if (v && !v.innerText.trim()) v.innerHTML = '<div class="empty">出错了：' + msg + '</div>';
});
window.addEventListener('error', (e) => {
  const v = $('#view');
  if (v && !v.innerText.trim()) v.innerHTML = '<div class="empty">脚本错误：' + e.message + '</div>';
});
(async function boot() {
  if (!window.crypto || !crypto.subtle) {
    const g = document.getElementById('gate');
    g.style.display = 'flex';
    g.querySelector('.gatebox').innerHTML = '<h1>浏览器不支持</h1><p>这个页面需要较新的浏览器<br>请用 Chrome / Edge / Safari 打开</p>';
    return;
  }
  const saved = sessionStorage.getItem(SEC_SESSION);
  if (saved) {
    try { await unlockWith(saved); await renderHome(); return; } catch (e) { sessionStorage.removeItem(SEC_SESSION); }
  }
  const gate = document.getElementById('gate');
  gate.style.display = 'flex';
  const input = document.getElementById('gate-pass');
  const btn = document.getElementById('gate-btn');
  const err = document.getElementById('gate-err');
  input.focus();
  const go = async () => {
    err.textContent = '';
    btn.disabled = true; btn.textContent = '解锁中…';
    try { await unlockWith(input.value.trim()); gate.style.display = 'none'; await renderHome(); }
    catch (e) { err.textContent = '密码不对，或者网络没连上'; btn.disabled = false; btn.textContent = '进入'; input.select(); }
  };
  btn.onclick = go;
  input.onkeydown = (e) => { if (e.key === 'Enter') go(); };
})();
