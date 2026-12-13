(function (root) {
  'use strict';

  const P = 'uee.v1.';
  const K = {
    prior: 0.4,
    learn: 0.1,
    slip: 0.1,
    guess: { tf: 0.5, multi: 0.1, matching: 0.1, ordering: 0.1, fill: 0.03, image: 0.25, case: 0.25 },
    mcqDefault: 0.25,
    hardWeight: 1.15,
    half0: 2,
    halfMin: 0.5,
    halfMax: 120,
    zInterval: 1.28,
    minLecture: 5,
    minSection: 3,
    masteredMin: 8,
    mastered: 0.85,
    good: 0.65,
    retentionLow: 0.7,
    coverageLow: 0.4,
    repeatedMin: 3,
    streakMin: 5,
    streakCap: 400,
    dayShiftHours: 4,
    freezeEvery: 7,
    secondsPerQuestion: 45,
    recallMax: 4,
    retryGapMs: 12 * 3600000
  };

  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const num = v => (typeof v === 'number' && isFinite(v) ? v : 0);

  function parseRec(rec) {
    const out = { qa: null, hist: null, lec: null, recall: null };
    if (!rec || typeof rec !== 'object') return out;
    Object.keys(rec).forEach(k => {
      if (k.indexOf(P) !== 0) return;
      const rest = k.slice(P.length);
      ['qa', 'hist', 'lec', 'recall'].forEach(name => {
        if (rest.indexOf(name + '.') === 0 && !out[name]) {
          try { out[name] = JSON.parse(rec[k]); } catch (e) {}
        }
      });
    });
    return out;
  }

  function textOf(x) {
    const cut = v => String(v).trim().slice(0, 80);
    if (typeof x === 'string') return { ar: cut(x), en: cut(x) };
    if (x && typeof x === 'object') {
      const ar = typeof x.ar === 'string' ? cut(x.ar) : '', en = typeof x.en === 'string' ? cut(x.en) : '';
      return { ar: ar || en, en: en || ar };
    }
    return { ar: '', en: '' };
  }

  function buildMeta(db) {
    const qs = Array.isArray(db && db.questions) ? db.questions : [];
    const m = { db: typeof db.databaseId === 'string' ? db.databaseId : 'default', title: textOf(db.lectureTitle), nq: 0, ns: 0, q: {} };
    const add = (q, parent) => {
      if (!q || typeof q.id !== 'string') return;
      const type = q.type === 'image' && typeof q.baseType === 'string' ? 'image' : String(q.type || '');
      const diff = q.difficulty || (parent && parent.difficulty);
      const sec = typeof q.sectionId === 'string' ? q.sectionId : (parent && typeof parent.sectionId === 'string' ? parent.sectionId : '');
      m.q[q.id] = { t: type, d: diff === 'hard' ? 'h' : 'm', s: sec, k: type === 'mcq' && Array.isArray(q.options) ? q.options.length : 0 };
      m.nq++;
    };
    const secs = db && db.lecture && Array.isArray(db.lecture.sections) ? db.lecture.sections : [];
    const secIds = new Set(secs.map(s => (s && typeof s.id === 'string' ? s.id : '')).filter(Boolean));
    // exam questions: all of them are shown by the engine
    qs.forEach(q => {
      if (!q || q.scope === 'recall') return;
      if (q.type === 'case' && Array.isArray(q.questions)) q.questions.forEach(s => add(s, q));
      else add(q, null);
    });
    // recall questions: the engine shows only the English list (or Arabic if none), max RECALL_MAX per lecture section
    const rc = {};
    const addR = (q, parent, secId, lang) => {
      if (!q || typeof q.id !== 'string' || typeof secId !== 'string' || !secIds.has(secId) || (lang !== 'ar' && lang !== 'en')) return;
      const e = rc[secId] || (rc[secId] = { ar: [], en: [] });
      e[lang].push({ q, parent });
    };
    qs.forEach(q => { if (q && q.scope === 'recall' && q.type !== 'case') addR(q, null, q.sectionId, q.lang); });
    qs.forEach(q => {
      if (q && q.scope === 'recall' && q.type === 'case' && Array.isArray(q.questions)) q.questions.forEach(s => addR(s, q, q.sectionId, q.lang));
    });
    Object.keys(rc).forEach(sid => {
      const list = rc[sid].en.length ? rc[sid].en : rc[sid].ar;
      list.slice(0, K.recallMax).forEach(x => add(x.q, x.parent));
    });
    m.ns = secs.length;
    m.secs = secs.map(s => (s && typeof s.id === 'string' ? s.id : '')).filter(Boolean);
    m.st = {};
    secs.forEach(s => { if (s && typeof s.id === 'string') m.st[s.id] = textOf(s.title); });
    return m;
  }

  function guessOf(meta) {
    if (!meta) return K.mcqDefault;
    if (meta.t === 'mcq') return meta.k >= 2 ? clamp(1 / meta.k, 0.1, 0.5) : K.mcqDefault;
    return K.guess[meta.t] !== undefined ? K.guess[meta.t] : K.mcqDefault;
  }

  function attempts(q) {
    let seq = [];
    if (q && Array.isArray(q.a) && q.a.length) {
      seq = q.a.slice();
      if (num(q.n) > seq.length && Array.isArray(q.f) && seq[0][0] !== q.f[0]) seq.unshift(q.f);
    } else if (q && Array.isArray(q.f)) seq = [q.f];
    return seq.filter(a => Array.isArray(a));
  }

  function evidence(a) {
    const part = a[5];
    if (typeof part === 'number' && part > 0 && part < 1) return part;
    return a[1] ? 1 : 0;
  }

  function bayes(m, c, g) {
    const s = K.slip;
    const pc = m * (1 - s) / (m * (1 - s) + (1 - m) * g);
    const pw = m * s / (m * s + (1 - m) * (1 - g));
    const post = c * pc + (1 - c) * pw;
    return post + (1 - post) * K.learn;
  }

  function questionState(q, meta) {
    const g = guessOf(meta);
    // an attempt made after the answer was revealed counts only when enough time has passed since the previous attempt
    const all = attempts(q), hole = num(q.n) > all.length;
    const ev = all.filter((a, i) => {
      if (a[4] !== 1) return true;
      if (i === 0 || (i === 1 && hole)) return false;
      return a[0] - all[i - 1][0] >= K.retryGapMs;
    });
    if (!ev.length) return null;
    let m = K.prior, h = K.half0, prev = null;
    ev.forEach(a => {
      const c = evidence(a);
      m = bayes(m, c, g);
      const gap = prev === null ? h : Math.max(0, (a[0] - prev) / 86400000);
      if (c >= 0.5) h = Math.min(K.halfMax, h * (1 + Math.min(1, gap / h)));
      else h = Math.max(K.halfMin, h / 2);
      prev = a[0];
    });
    const last = ev[ev.length - 1], before = ev.length > 1 ? ev[ev.length - 2] : null;
    return {
      m,
      h,
      tl: last[0],
      lastOk: evidence(last) >= 0.5,
      wrong2: !!before && evidence(last) < 0.5 && evidence(before) < 0.5,
      first: Array.isArray(q.f) ? q.f : null,
      n: num(q.n),
      ev: ev.map(a => [a[0], evidence(a) >= 0.5 ? 1 : 0])
    };
  }

  function lectureSummary(meta, rec) {
    const p = parseRec(rec);
    const qa = p.qa && p.qa.q ? p.qa.q : {};
    const out = { nq: meta ? meta.nq : 0, ns: meta ? meta.ns : 0, all: meta && meta.q ? Object.keys(meta.q) : [], secsDone: 0, qs: [], lastTs: 0, firstAcc: { n: 0, ok: 0 }, hist: p.hist };
    if (p.lec) {
      out.secsDone = Array.isArray(p.lec.done) ? p.lec.done.length : 0;
      out.lastTs = num(p.lec.ts);
    }
    Object.keys(qa).forEach(id => {
      const mq = meta && meta.q ? meta.q[id] : null;
      if (meta && meta.q && !mq) return;
      const st = questionState(qa[id], mq);
      if (!st) return;
      st.id = id;
      st.sec = mq ? mq.s : '';
      st.w = mq && mq.d === 'h' ? K.hardWeight : 1;
      out.qs.push(st);
      if (st.first && st.first[4] !== 1) { out.firstAcc.n++; if (st.first[1]) out.firstAcc.ok++; }
      if (st.tl > out.lastTs) out.lastTs = st.tl;
    });
    return out;
  }

  function aggregate(list, now, minN) {
    const n = list.length;
    if (!n) return { n: 0, enough: false, M: null, lo: null, hi: null, ret: null };
    let sw = 0, sm = 0, sv = 0, sr = 0;
    list.forEach(s => {
      sw += s.w; sm += s.w * s.m; sv += s.w * s.w * s.m * (1 - s.m);
      sr += Math.pow(2, -Math.max(0, now - s.tl) / 86400000 / s.h);
    });
    const M = sm / sw, se = Math.sqrt(sv) / sw;
    return {
      n,
      enough: n >= minN,
      M,
      lo: clamp(M - K.zInterval * se, 0, 1),
      hi: clamp(M + K.zInterval * se, 0, 1),
      ret: sr / n
    };
  }

  function levelOf(a) {
    if (!a.enough) return 'few';
    if (a.M >= K.mastered && a.n >= K.masteredMin) return 'mastered';
    if (a.M >= K.good) return 'good';
    return 'support';
  }

  function metrics(sum, now) {
    const a = aggregate(sum.qs, now, K.minLecture);
    const cov = sum.nq ? clamp(sum.qs.length / sum.nq, 0, 1) : 0;
    const reasons = [];
    if (a.enough && a.hi < K.good) reasons.push('weak');
    if (sum.qs.filter(s => s.wrong2).length >= K.repeatedMin) reasons.push('repeat');
    if (a.enough && a.ret < K.retentionLow) reasons.push('time');
    if (sum.nq && cov < K.coverageLow) reasons.push('data');
    const bySec = {};
    sum.qs.forEach(s => { (bySec[s.sec || '-'] = bySec[s.sec || '-'] || []).push(s); });
    const sections = {};
    Object.keys(bySec).forEach(k => { sections[k] = aggregate(bySec[k], now, K.minSection); });
    const weak = sum.qs.filter(s => s.wrong2 || s.m < 0.5).sort((x, y) => (y.wrong2 - x.wrong2) || (x.m - y.m)).map(s => s.id);
    // review list: weak first, then due-for-review, then never-seen questions, so it changes every time
    const shuf = arr => { const x = arr.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = x[i]; x[i] = x[j]; x[j] = t; } return x; };
    const seenIds = new Set(sum.qs.map(s => s.id)), weakSet = new Set(weak);
    const due = sum.qs.filter(s => !weakSet.has(s.id))
      .map(s => ({ id: s.id, r: s.m * Math.pow(2, -Math.max(0, now - s.tl) / 86400000 / s.h) }))
      .filter(x => x.r < K.good + 0.1).sort((x, y) => x.r - y.r).map(x => x.id);
    const unseen = shuf((sum.all || []).filter(id => !seenIds.has(id)));
    const rest = sum.qs.slice().sort((x, y) => x.m - y.m).map(s => s.id);
    const reviewIds = [], inRev = new Set(), CAP = 8;
    const take = (list, max) => { for (let i = 0; i < list.length && reviewIds.length < max; i++) { if (!inRev.has(list[i])) { inRev.add(list[i]); reviewIds.push(list[i]); } } };
    take(weak, 5); take(due, CAP); take(unseen, CAP); take(weak, CAP); take(rest, CAP);
    return {
      agg: a,
      level: levelOf(a),
      cov,
      reasons,
      sections,
      weakIds: weak,
      reviewIds,
      complete: sum.ns > 0 ? (sum.secsDone >= sum.ns && cov >= 0.8) : (sum.nq > 0 && cov >= 0.8),
      firstAcc: sum.firstAcc
    };
  }

  function dayKey(ts) {
    const d = new Date(ts - K.dayShiftHours * 3600000);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function dayAdd(key, n) {
    const p = key.split('-').map(Number);
    const d = new Date(p[0], p[1] - 1, p[2] + n, 12);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function streak(counts, now) {
    const today = dayKey(now);
    const keys = Object.keys(counts || {}).sort();
    const res = { streak: 0, best: 0, credit: 0, todayCount: num(counts && counts[today]), todayDone: num(counts && counts[today]) >= K.streakMin };
    if (!keys.length) return res;
    let cur = 0, credit = 0, best = 0, day = keys[0];
    while (day <= today) {
      const active = num(counts[day]) >= K.streakMin;
      if (active) {
        cur++;
        if (cur % K.freezeEvery === 0) credit = 1;
        best = Math.max(best, cur);
      } else if (day !== today) {
        if (credit > 0) credit = 0;
        else { best = Math.max(best, cur); cur = 0; }
      }
      day = dayAdd(day, 1);
    }
    res.streak = cur; res.best = Math.max(best, cur); res.credit = credit;
    return res;
  }

  function weekStrip(counts, now) {
    const today = dayKey(now), out = [];
    for (let i = 6; i >= 0; i--) {
      const k = dayAdd(today, -i);
      out.push({ day: k, n: num(counts && counts[k]), done: num(counts && counts[k]) >= K.streakMin });
    }
    return out;
  }

  function weekStats(sums, now) {
    const from = now - 7 * 86400000, res = { answers: 0, lectures: 0, fresh: 0, improved: { n: 0, before: 0, after: 0 } };
    sums.forEach(s => {
      let touched = s.lastTs >= from;
      s.qs.forEach(q => {
        res.answers += q.ev.filter(e => e[0] >= from).length;
        if (q.first && q.first[0] >= from) res.fresh++;
        const old = q.ev.filter(e => e[0] < from), cur = q.ev.filter(e => e[0] >= from);
        if (old.length && cur.length) {
          res.improved.n++;
          res.improved.before += old[old.length - 1][1];
          res.improved.after += cur[cur.length - 1][1];
        }
      });
      if (touched) res.lectures++;
    });
    return res;
  }

  function flatten(years) {
    const out = [];
    (Array.isArray(years) ? years : []).forEach(y => (y.semesters || []).forEach(s => (s.subjects || []).forEach(u => {
      const add = (l, folder) => out.push({ id: l.id, name: l.name, order: l.order || 0, a: l.a || 0, last: !!l.last, subjectId: u.id, subjectName: u.name, semesterName: s.name, yearName: y.name, folder: folder || '' });
      (u.lectures || []).forEach(l => add(l, ''));
      (u.folders || []).forEach(f => (f.lectures || []).forEach(l => add(l, f.name)));
    })));
    return out;
  }

  function firstName(n, pre) {
    const t = String(n || '').split(String.fromCharCode(160)).join(' ').split(' ').filter(Boolean);
    if (!t.length) return '';
    if (t.length > 1 && pre.indexOf(t[0]) > -1) return t[0] + ' ' + t[1];
    return t[0];
  }

  const api = { K, textOf, parseRec, buildMeta, guessOf, attempts, questionState, lectureSummary, aggregate, levelOf, metrics, dayKey, dayAdd, streak, weekStrip, weekStats, flatten, firstName, bayes };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HNCalc = api;
})(typeof window !== 'undefined' ? window : globalThis);
