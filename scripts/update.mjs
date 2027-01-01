// 雪の見通しまとめ（index.html）を、気象庁の最新の予報と観測値で書き換えるスクリプト。
// GitHub Actions（.github/workflows/update.yml）から毎朝実行されます。
//
// 【大事なルール（気象業務法）】
// - 載せるのは「気象庁が発表した予報・観測値をそのまま」だけ。独自の予想や補正はしない。
// - 見出しやメモの文章は、気象庁の数字をそのまま並べた決まった形の文にする。

const JMA = 'https://www.jma.go.jp/bosai';
const WD = ['日', '月', '火', '水', '木', '金', '土'];

// 気象庁の天気コード（主なもの）
export const W = {
  100: '晴れ', 101: '晴れ時々くもり', 102: '晴れ一時雨', 103: '晴れ時々雨', 104: '晴れ一時雪', 105: '晴れ時々雪',
  106: '晴れ一時雨か雪', 107: '晴れ時々雨か雪', 108: '晴れ一時雨か雷雨', 110: '晴れ後時々くもり', 111: '晴れ後くもり',
  112: '晴れ後一時雨', 113: '晴れ後時々雨', 114: '晴れ後雨', 115: '晴れ後一時雪', 116: '晴れ後時々雪', 117: '晴れ後雪',
  118: '晴れ後雨か雪', 119: '晴れ後雨か雷雨', 120: '晴れ朝夕一時雨', 121: '晴れ朝の内一時雨', 122: '晴れ夕方一時雨',
  123: '晴れ山沿い雷雨', 124: '晴れ山沿い雪', 125: '晴れ午後は雷雨', 126: '晴れ昼頃から雨', 127: '晴れ夕方から雨',
  128: '晴れ夜は雨', 130: '朝の内霧後晴れ', 131: '晴れ明け方霧', 132: '晴れ朝夕くもり', 140: '晴れ時々雨で雷を伴う',
  160: '晴れ一時雪か雨', 170: '晴れ時々雪か雨', 181: '晴れ後雪か雨',
  200: 'くもり', 201: 'くもり時々晴れ', 202: 'くもり一時雨', 203: 'くもり時々雨', 204: 'くもり一時雪', 205: 'くもり時々雪',
  206: 'くもり一時雨か雪', 207: 'くもり時々雨か雪', 208: 'くもり一時雨か雷雨', 209: '霧', 210: 'くもり後時々晴れ',
  211: 'くもり後晴れ', 212: 'くもり後一時雨', 213: 'くもり後時々雨', 214: 'くもり後雨', 215: 'くもり後一時雪',
  216: 'くもり後時々雪', 217: 'くもり後雪', 218: 'くもり後雨か雪', 219: 'くもり後雨か雷雨', 220: 'くもり朝夕一時雨',
  221: 'くもり朝の内一時雨', 222: 'くもり夕方一時雨', 223: 'くもり日中時々晴れ', 224: 'くもり昼頃から雨',
  225: 'くもり夕方から雨', 226: 'くもり夜は雨', 228: 'くもり昼頃から雪', 229: 'くもり夕方から雪', 230: 'くもり夜は雪',
  231: 'くもり海上海岸は霧か霧雨', 240: 'くもり時々雨で雷を伴う', 250: 'くもり時々雪で雷を伴う', 260: 'くもり一時雪か雨',
  270: 'くもり時々雪か雨', 281: 'くもり後雪か雨',
  300: '雨', 301: '雨時々晴れ', 302: '雨時々止む', 303: '雨時々雪', 304: '雨か雪', 306: '大雨', 308: '雨で暴風を伴う',
  309: '雨一時雪', 311: '雨後晴れ', 313: '雨後くもり', 314: '雨後時々雪', 315: '雨後雪', 316: '雨か雪後晴れ',
  317: '雨か雪後くもり', 320: '朝の内雨後晴れ', 321: '朝の内雨後くもり', 322: '雨朝晩一時雪', 323: '雨昼頃から晴れ',
  324: '雨夕方から晴れ', 325: '雨夜は晴れ', 326: '雨夕方から雪', 327: '雨夜は雪', 328: '雨一時強く降る',
  329: '雨一時みぞれ', 340: '雪か雨', 350: '雨で雷を伴う', 361: '雪か雨後晴れ', 371: '雪か雨後くもり',
  400: '雪', 401: '雪時々晴れ', 402: '雪時々止む', 403: '雪時々雨', 405: '大雪', 406: '風雪強い', 407: '暴風雪',
  409: '雪一時雨', 411: '雪後晴れ', 413: '雪後くもり', 414: '雪後雨', 420: '朝の内雪後晴れ', 421: '朝の内雪後くもり',
  422: '雪昼頃から雨', 423: '雪夕方から雨', 425: '雪一時強く降る', 426: '雪後みぞれ', 427: '雪一時みぞれ', 450: '雪で雷を伴う',
};

// エリアの設定（並び順はページの表の順）
const AREAS = [
  { id: 'gunma', pref: '群馬', name: '群馬県北部', short: 'みなかみ', spots: ['水上', '片品', '嬬恋', '草津'], code: '100000', sArea: ['北部'], wArea: '北部', temp: 'みなかみ' },
  { id: 'nagano', pref: '長野', name: '長野県北部', short: '長野', spots: ['白馬', '志賀高原', '野沢温泉'], code: '200000', sArea: ['北部'], wArea: '北部', temp: '長野' },
  { id: 'nagano-c', pref: '長野', name: '長野県中部', short: '松本', spots: ['上田', '佐久'], code: '200000', sArea: ['中部'], wArea: '中部・南部', temp: '松本', note: '週間予報は「中部・南部」' },
  { id: 'niigata', pref: '新潟', name: '新潟県 中越・上越', short: '新潟', spots: ['湯沢', '南魚沼', '妙高'], code: '150000', sArea: ['中越', '上越'], wArea: '新潟県', temp: '新潟', note: '週間予報は県全体', extraTemp: '湯沢' },
  { id: 'fukushima', pref: '福島', name: '福島県 会津', short: '若松', spots: ['猪苗代', '裏磐梯'], code: '070000', sArea: ['会津'], wArea: '会津', temp: '若松' },
  { id: 'tochigi', pref: '栃木', name: '栃木県北部', short: '宇都宮', spots: ['那須塩原'], code: '090000', sArea: ['北部'], wArea: '栃木県', temp: '宇都宮', note: '週間予報は県全体' },
];

// アメダスの観測点（ページのカードに載っている名前 → 観測点番号）
const STATIONS = {
  猪苗代: '36276', 桧原: '36106', 那須高原: '41011', 黒磯: '41091', みなかみ: '42091', 藤原: '42046', 草津: '42121',
  沼田: '42146', 田代: '42221', 片品: '42106', 白馬: '48141', 野沢温泉: '48031', 菅平: '48216', 上田: '48256',
  佐久: '48386', 軽井沢: '48331', 湯沢: '54841', 関山: '54816',
};

// 日本時間に直した Date（getUTC* で日本時間の値が取れる）
const jst = (x) => new Date(new Date(x).getTime() + 9 * 3600e3);
const ymd = (x) => jst(x).toISOString().slice(0, 10);
const mdh = (x) => { const d = jst(x); return `${d.getUTCMonth() + 1}月${d.getUTCDate()}日 ${d.getUTCHours()}時`; };
const num = (v) => (v === '' || v == null ? null : Number(v));
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// 「晴れ　時々　くもり　所により　雨」→「晴れ時々くもり、所により雨」
const clean = (s) => String(s || '').split(/[\s　]+/).filter(Boolean).reduce((a, w) => a + (w === '所により' && a ? '、' : '') + w, '');

function replaceOnce(html, re, to, label) {
  if (!re.test(html)) throw new Error(`index.html の「${label}」の場所が見つかりません`);
  return html.replace(re, to);
}

// 1県分の予報を、ページ用のデータにする
function buildArea(cfg, json, target) {
  const [s, w] = json;
  const office = s.publishingOffice;
  const at = (s.reportDatetime === w.reportDatetime
    ? `短期・週間とも ${mdh(s.reportDatetime)}発表（${office}）`
    : `短期 ${mdh(s.reportDatetime)}・週間 ${mdh(w.reportDatetime)}発表（${office}）`) + (cfg.note ? `。${cfg.note}` : '');

  // 短期予報（target の日の天気文と正午の降水確率、翌日の天気文）
  const ws = s.timeSeries[0], ps = s.timeSeries[1], ts = s.timeSeries[2];
  const ti = ws.timeDefines.findIndex((t) => ymd(t) === target.date);
  const ni = ws.timeDefines.findIndex((t) => ymd(t) === target.next);
  const pi = ps.timeDefines.findIndex((t) => ymd(t) === target.date && jst(t).getUTCHours() === 12);
  const parts = cfg.sArea.map((a) => {
    const ar = ws.areas.find((x) => x.area.name === a);
    const pa = ps.areas.find((x) => x.area.name === a);
    if (!ar) throw new Error(`${cfg.name}：短期予報の「${a}」が見つかりません`);
    return { a, w: clean(ar.weathers[ti < 0 ? 0 : ti]), nw: ni >= 0 ? clean(ar.weathers[ni]) : '', p: pa && pi >= 0 ? num(pa.pops[pi]) : null };
  });
  const dl = `${target.d}日`;
  let today;
  if (parts.length === 1) {
    today = `${dl}：${parts[0].w}` + (parts[0].p != null ? `（${dl} 正午の降水確率${parts[0].p}%）` : '');
  } else {
    today = `${dl}：` + parts.map((x) => `${x.a}は${x.w}`).join('／');
    const pp = parts.filter((x) => x.p != null);
    if (pp.length) today += `（${dl} 正午の降水確率 ${pp.map((x) => `${x.a}${x.p}%`).join('・')}）`;
  }
  if (cfg.extraTemp) {
    const ar = ts.areas.find((x) => x.area.name === cfg.extraTemp);
    if (ar) {
      const v = ts.timeDefines.map((t, k) => [t, ar.temps[k]]).filter(([t]) => ymd(t) === target.date);
      if (v.length === 2) today += `。${cfg.extraTemp}の予想は最低${v[0][1]}℃・最高${v[1][1]}℃`;
      else if (v.length === 1) today += `。${cfg.extraTemp}の予想最高気温は${v[0][1]}℃`;
    }
  }
  if (parts[0].nw) today += `。${Number(target.next.slice(8))}日は${parts[0].nw}`;

  // 週間予報（2日目〜7日目の6日分）
  const wk = w.timeSeries[0], wt = w.timeSeries[1];
  const wa = wk.areas.find((x) => x.area.name === cfg.wArea);
  const ta = wt.areas.find((x) => x.area.name === cfg.temp);
  if (!wa) throw new Error(`${cfg.name}：週間予報の「${cfg.wArea}」が見つかりません`);
  if (!ta) throw new Error(`${cfg.name}：週間予報の気温「${cfg.temp}」が見つかりません`);
  const idx = [1, 2, 3, 4, 5, 6];
  return {
    days: idx.map((i) => wk.timeDefines[i]),
    data: {
      id: cfg.id, pref: cfg.pref, name: cfg.name, short: cfg.short, spots: cfg.spots, code: cfg.code, at, today,
      w: idx.map((i) => Number(wa.weatherCodes[i])),
      p: idx.map((i) => num(wa.pops[i])),
      r: idx.map((i) => wa.reliabilities?.[i] || ''),
      t: idx.map((i) => [num(ta.tempsMin[i]), num(ta.tempsMax[i])]),
    },
  };
}

async function getAmedas(getJson, getText) {
  const latest = (await getText(`${JMA}/amedas/data/latest_time.txt`)).trim();
  const base = jst(latest);
  base.setUTCMinutes(0, 0, 0);
  for (let back = 0; back < 3; back++) {
    const d = new Date(base.getTime() - back * 3600e3);
    const p = (n) => String(n).padStart(2, '0');
    const key = `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}${p(d.getUTCHours())}0000`;
    try {
      const map = await getJson(`${JMA}/amedas/data/map/${key}.json`);
      // 同じ時刻の前日・前々日の観測値（積雪の変化を見るため）。取れなければ null
      const prev = [];
      for (const h of [24, 48]) {
        const q = new Date(d.getTime() - h * 3600e3);
        const k = `${q.getUTCFullYear()}${p(q.getUTCMonth() + 1)}${p(q.getUTCDate())}${p(q.getUTCHours())}0000`;
        try { prev.push(await getJson(`${JMA}/amedas/data/map/${k}.json`)); } catch (e) { prev.push(null); }
      }
      return { at: `${d.getUTCMonth() + 1}月${d.getUTCDate()}日 ${d.getUTCHours()}時`, map, prev };
    } catch (e) { /* 1時間前を試す */ }
  }
  return null;
}

// html と取得関数を受け取り、書き換えた html を返す
export async function update(html, getJson, getText, now = new Date()) {
  const n = jst(now);
  const hour = n.getUTCHours();
  // 夕方以降に動かしたときは「あす」を、朝・昼は「きょう」を短期予報の対象にする
  const base = hour >= 17 ? new Date(n.getTime() + 24 * 3600e3) : n;
  const date = base.toISOString().slice(0, 10);
  const next = new Date(base.getTime() + 24 * 3600e3).toISOString().slice(0, 10);
  const target = { date, next, d: Number(date.slice(8)) };

  // 予報（県ごとに1回だけ取得）
  const cache = {};
  const A = [];
  let days;
  for (const cfg of AREAS) {
    cache[cfg.code] ??= await getJson(`${JMA}/forecast/data/forecast/${cfg.code}.json`);
    const r = buildArea(cfg, cache[cfg.code], target);
    days ??= r.days;
    A.push(r.data);
  }
  const dayList = days.map((t) => { const d = jst(t); return [`${d.getUTCMonth() + 1}/${d.getUTCDate()}`, WD[d.getUTCDay()]]; });
  const dayLabel = (i) => `${dayList[i][0].split('/')[1]}日（${dayList[i][1]}）`;

  // 金の列：全エリアの降水確率の合計がいちばん大きい日（同じなら早い日）
  const sums = dayList.map((_, i) => A.reduce((s, a) => s + (a.p[i] ?? 0), 0));
  const KEY = sums.indexOf(Math.max(...sums));

  // 観測値
  const am = await getAmedas(getJson, getText);
  let obsAt = null;
  let snowMax = null;
  if (am) {
    obsAt = am.at;
    html = html.replace(/\{st:'([^']+)',alt:(\d+),t:([^,]+),s:([^,]+),p:([^,}]+)(?:,s1:([^,]+),s2:([^}]+))?\}/g, (m, st, alt, t0, s0, p0, a0, b0) => {
      const id = STATIONS[st];
      const r = am.map[id];
      if (!r) return m; // 取れなかった観測点は前の値のまま
      const v = (k, old) => (Array.isArray(r[k]) && r[k][0] != null ? String(r[k][0]) : old);
      const t = v('temp', t0), s = v('snow', s0), p = v('precipitation24h', p0);
      // 前日・前々日の積雪（取れなかったら null。積雪計のない観測点も null）
      const pv = (mp) => { const x = mp?.[id]?.snow; return Array.isArray(x) && x[0] != null ? String(x[0]) : 'null'; };
      const s1 = s === 'null' ? 'null' : pv(am.prev?.[0]);
      const s2 = s === 'null' ? 'null' : pv(am.prev?.[1]);
      return `{st:'${st}',alt:${alt},t:${t},s:${s},p:${p},s1:${s1},s2:${s2}}`;
    });
    for (const [st, id] of Object.entries(STATIONS)) {
      const s = am.map[id]?.snow?.[0];
      if (s != null && (!snowMax || s > snowMax.s)) snowMax = { st, s };
    }
  }

  // 文章（気象庁の数字をそのまま並べた決まった形の文）
  const kp = A.map((a) => a.p[KEY]).filter((x) => x != null);
  const lo = Math.min(...kp), hi = Math.max(...kp);
  const range = lo === hi ? `${hi}%` : `${lo}〜${hi}%`;
  const kw = [...new Set(A.map((a) => W[a.w[KEY]] || 'くもり'))];
  let cold = null, warm = null;
  A.forEach((a) => a.t.forEach(([mn, mx], i) => {
    if (mn != null && (!cold || mn < cold.t)) cold = { t: mn, place: a.short, i };
    if (mx != null && (!warm || mx > warm.t)) warm = { t: mx, place: a.short, i };
  }));
  const snowText = !am ? '今回は取得できませんでした'
    : snowMax && snowMax.s > 0 ? `${obsAt}の時点で、いちばん多いのは${snowMax.st}の${snowMax.s}cmです`
    : `${obsAt}の時点で、載せている観測点はすべて0cmです`;

  const h1 = `${dayLabel(KEY)}が今週いちばん降水確率の高い予報（${range}）。<br>最低気温の予報は${esc(cold.place)}の${cold.t}℃（${dayLabel(cold.i)}）がいちばん低い`;
  const lead = `気象庁の週間予報を、群馬・長野・新潟・福島・栃木のスキー場エリアに当てはめて並べました（各県の発表時刻はカードに記載）。降水確率がいちばん高いのは${dayLabel(KEY)}で${range}。アメダスの積雪は、${snowText}。`;
  const memo = `
      <li><b>${dayLabel(KEY)}は降水確率がいちばん高い日</b><p>この日の気象庁の予報は「${kw.map(esc).join('」「')}」で、降水確率は${range}。雨か雪かは標高しだいなので、行く予定の人はスキー場の積雪・オープン情報をこまめに確認しよう。</p></li>
      <li><b>いちばん冷える予報は${esc(cold.place)} ${cold.t}℃</b><p>代表地点の最低気温の予報で一番低いのは、${esc(cold.place)}の${cold.t}℃（${dayLabel(cold.i)}）。ゲレンデはこれより冷えるのがふつう。冷え込む朝は低温寄りのワックスも候補に。</p></li>
      <li><b>いちばん暖かい予報は${esc(warm.place)} ${warm.t}℃</b><p>代表地点の最高気温の予報で一番高いのは、${esc(warm.place)}の${warm.t}℃（${dayLabel(warm.i)}）。暖かい日は雪が湿りやすいので、高温寄りのワックスと滑走面の汚れ落としを意識しておくと安心。</p></li>`;
  const part = hour < 11 ? '朝' : hour < 16 ? '昼' : '夜';
  const stamp = `まとめ作成 ${n.getUTCFullYear()}年${n.getUTCMonth() + 1}月${n.getUTCDate()}日（${WD[n.getUTCDay()]}）${part}`;

  const usedCodes = [...new Set(A.flatMap((a) => a.w))];
  const Wused = Object.fromEntries(usedCodes.map((c) => [c, W[c] || 'くもり']));
  const gen = `const days=${JSON.stringify(dayList)};
const KEY=${KEY};
const W=${JSON.stringify(Wused)};
const A=[
${A.map((a) => ' ' + JSON.stringify(a)).join(',\n')}
];
const OBS_AT=${JSON.stringify(obsAt ?? (html.match(/const OBS_AT='([^']*)'/)?.[1] || ''))};
`;

  html = replaceOnce(html, /const days=[\s\S]*?const OBS_AT=[^\n]*\n/, () => gen, '予報データ');
  html = replaceOnce(html, /<span id="stamp">[^<]*<\/span>/, () => `<span id="stamp">${stamp}</span>`, '作成日時');
  html = replaceOnce(html, /<h1>[\s\S]*?<\/h1>/, () => `<h1>${h1}</h1>`, '見出し');
  html = replaceOnce(html, /<p class="lead">[\s\S]*?<\/p>/, () => `<p class="lead">${lead}</p>`, 'リード文');
  html = replaceOnce(html, /(<section class="memo" id="memo">[\s\S]*?<ol>)[\s\S]*?(\n    <\/ol>)/, (m, a, b) => a + memo + b, '滑り手メモ');
  return html;
}

// Node で実行されたとき（GitHub Actions）
if (typeof process !== 'undefined' && String(process.argv?.[1] || '').endsWith('update.mjs')) {
  const { readFile, writeFile } = await import('node:fs/promises');
  const file = new URL('../index.html', import.meta.url);
  const get = async (url) => {
    // 気象庁のサーバーは発表の前後などに一時的に 404 やエラーを返すことがあるので、
    // 404 も含めて、間を空けながら最大6回（約2分半）やり直す。
    let last = '';
    for (let i = 0; i < 6; i++) {
      try {
        const r = await fetch(url, { headers: { 'User-Agent': 'wion-snow-updater' } });
        if (r.ok) return r;
        last = `HTTP ${r.status}`;
      } catch (e) { last = String(e); }
      console.log(`再試行 ${i + 1}/6（${last}）: ${url}`);
      if (i < 5) await new Promise((res) => setTimeout(res, 10000 + i * 10000));
    }
    throw new Error(`取得できませんでした（${last}）: ${url}`);
  };
  const html = await readFile(file, 'utf8');
  const out = await update(html, async (u) => (await get(u)).json(), async (u) => (await get(u)).text());
  // script の構文チェック
  const s = out.lastIndexOf('<script>'), e = out.lastIndexOf('</script>');
  new Function(out.slice(s + 8, e));
  await writeFile(file, out);
  console.log('更新しました');
}
