// 盲派日記核心計法：干支、十神、同原局嘅關係、統計同預估。純函數，瀏覽器同 node 都用得。
(function (root) {
  const Solar = (root.Solar) || (typeof require !== 'undefined' ? require('./lunar-1.7.7.js').Solar : null);
  const GAN = '甲乙丙丁戊己庚辛壬癸', ZHI = '子丑寅卯辰巳午未申酉戌亥', WX = '木火土金水';
  const ZWX = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
  const BENQI = '癸己甲乙戊丙丁己庚辛戊壬';
  const gi = c => GAN.indexOf(c), zi = c => ZHI.indexOf(c), gw = c => Math.floor(gi(c) / 2), zw = c => ZWX[zi(c)];
  const pair = (a, b, list) => list.some(x => x === a + b || x === b + a);
  const GHE = ['甲己', '乙庚', '丙辛', '丁壬', '戊癸'];
  const CHONG = ['子午', '丑未', '寅申', '卯酉', '辰戌', '巳亥'];
  const LIUHE = ['子丑', '寅亥', '卯戌', '辰酉', '巳申', '午未'];
  const XING = ['寅巳', '巳申', '申寅', '丑戌', '戌未', '未丑', '子卯'];
  const HAI = ['子未', '丑午', '寅巳', '卯辰', '申亥', '酉戌'];
  const SS = [['比肩', '劫財'], ['食神', '傷官'], ['偏財', '正財'], ['七殺', '正官'], ['偏印', '正印']];
  function shishen(dm, g) {
    if (!dm || !g) return '';
    const r = (gw(g) - gw(dm) + 5) % 5, same = gi(dm) % 2 === gi(g) % 2;
    return SS[r][same ? 0 : 1];
  }
  const zss = (dm, z) => shishen(dm, BENQI[zi(z)]);
  // 七殺相剋：同陰陽，a 剋 b
  const kills = (a, b) => (gw(a) + 2) % 5 === gw(b) && gi(a) % 2 === gi(b) % 2;

  const JQ = { 惊蛰: '驚蟄', 谷雨: '穀雨', 小满: '小滿', 芒种: '芒種', 处暑: '處暑', DONG_ZHI: '冬至', XIAO_HAN: '小寒', DA_HAN: '大寒', LI_CHUN: '立春', YU_SHUI: '雨水', JING_ZHE: '驚蟄', DA_XUE: '大雪' };
  const fixJq = s => JQ[s] || s;
  const pad = n => String(n).padStart(2, '0');
  const ymdOf = s => `${s.getYear()}-${pad(s.getMonth())}-${pad(s.getDay())}`;
  const solarOf = ymd => { const [y, m, d] = ymd.split('-').map(Number); return Solar.fromYmd(y, m, d); };

  // 原局四柱（同 blind8 預設一樣：sect 1，23:00 後當第二日）
  function pillarsOf(b) {
    if (!b || !b.y) return null;
    const noT = !!b.noT;
    const s = Solar.fromYmdHms(b.y, b.m, b.d, noT ? 12 : (b.h || 0), noT ? 0 : (b.mi || 0), 0);
    const ec = s.getLunar().getEightChar(); ec.setSect(1);
    return [ec.getYear(), ec.getMonth(), ec.getDay(), noT ? null : ec.getTime()];
  }

  function dayInfo(ymd) {
    const s = solarOf(ymd), lu = s.getLunar();
    // 交節嗰日成日當新月（同 blind8 月曆一樣），所以流月流年用嗰日 23:59 計
    const [y, m, d] = ymd.split('-').map(Number), late = Solar.fromYmdHms(y, m, d, 23, 59, 0).getLunar();
    const lm = lu.getMonth();
    return {
      ymd, day: s.getDay(), month: s.getMonth(), year: s.getYear(), week: s.getWeek(),
      gz: lu.getDayInGanZhi(), mgz: late.getMonthInGanZhiExact(), ygz: late.getYearInGanZhiExact(),
      jq: fixJq(lu.getJieQi() || ''),
      ld: lu.getDayInChinese(), lday: lu.getDay(),
      lm: (lm < 0 ? '閏' : '') + lu.getMonthInChinese().replace('腊', '臘') + '月'
    };
  }
  const addDays = (ymd, n) => ymdOf(solarOf(ymd).next(n));

  // 一版：節月（節至下一個節前一日）或者西曆月
  function pageOf(ymd, mode) {
    const s = solarOf(ymd);
    if (mode === 'g') {
      const start = `${s.getYear()}-${pad(s.getMonth())}-01`;
      const n = Solar.fromYmd(s.getYear(), s.getMonth(), 1).next(32);
      const end = addDays(`${n.getYear()}-${pad(n.getMonth())}-01`, -1);
      return { start, end, title: `${s.getYear()}年${s.getMonth()}月` };
    }
    const lu = s.getLunar(), pj = lu.getPrevJie(true), nj = lu.getNextJie(true);
    let start = ymdOf(pj.getSolar()), endJ = nj.getSolar();
    if (ymdOf(endJ) === ymd) { start = ymd; endJ = solarOf(ymd).getLunar().getNextJie(false).getSolar(); }
    const end = addDays(ymdOf(endJ), -1);
    const nxt = solarOf(addDays(end, 1)).getLunar().getJieQi();
    const i0 = dayInfo(start);
    return { start, end, title: `${i0.ygz}年 ${i0.mgz[1]}月 ${fixJq(pj.getName())}至${fixJq(nxt)}` };
  }
  function daysOf(pg) { const out = []; let d = pg.start; while (d <= pg.end) { out.push(d); d = addDays(d, 1); } return out; }

  // 一柱（流日／流月／流年）同原局每柱嘅關係；lbl 例如「流日」
  const PN = ['年', '月', '日', '時'];
  function relations(gz, lbl, P) {
    if (!P || !gz) return [];
    const out = [], g = gz[0], z = gz[1];
    P.forEach((q, i) => {
      if (!q) return;
      const p = PN[i], qg = q[0], qz = q[1];
      const r = [];
      if (gz === q) { out.push({ k: 'fy', f: `${lbl}伏吟${p}柱`, t: `${lbl}${gz}同原局${p}柱${q}伏吟` }); }
      else {
        if (g === qg) r.push({ k: 'fy', f: `${lbl}干伏吟${p}干`, t: `${g}伏吟${p}干` });
        if (z === qz) r.push({ k: 'fy', f: `${lbl}支伏吟${p}支`, t: `${z}伏吟${p}支` });
      }
      const gh = pair(g, qg, GHE), gk = kills(g, qg) || kills(qg, g);
      const zc = pair(z, qz, CHONG), zh = pair(z, qz, LIUHE);
      if (gk && zc) out.push({ k: 'kc', f: `${lbl}剋沖${p}柱`, t: `${lbl}${gz}同${p}柱${q}天剋地沖` });
      else if (gh && zh) out.push({ k: 'he', f: `${lbl}天地合${p}柱`, t: `${lbl}${gz}同${p}柱${q}天合地合` });
      if (gh) r.push({ k: 'he', f: `${lbl}干合${p}干`, t: `${g}${qg}合（${p}干）` });
      if (gk) r.push({ k: 'kc', f: kills(g, qg) ? `${lbl}干剋${p}干` : `${p}干剋${lbl}干`, t: kills(g, qg) ? `${g}剋${p}干${qg}（七殺）` : `${p}干${qg}剋${g}（七殺）` });
      if (zc) r.push({ k: 'kc', f: `${lbl}支沖${p}支`, t: `${z}${qz}沖（${p}支）` });
      if (zh) r.push({ k: 'he', f: `${lbl}支合${p}支`, t: `${z}${qz}六合（${p}支）` });
      if (z !== qz && pair(z, qz, XING)) r.push({ k: 'xh', f: `${lbl}支刑${p}支`, t: `${z}${qz}刑（${p}支）` });
      if (z === qz && '辰午酉亥'.includes(z)) r.push({ k: 'xh', f: `${lbl}支自刑${p}支`, t: `${z}${z}自刑（${p}支）` });
      if (pair(z, qz, HAI)) r.push({ k: 'xh', f: `${lbl}支害${p}支`, t: `${z}${qz}害（${p}支）` });
      out.push(...r);
    });
    return out;
  }

  // 一日嘅所有統計特徵
  function features(info, P) {
    const dm = P && P[2] ? P[2][0] : null, f = [];
    f.push('日干:' + info.gz[0], '日支:' + info.gz[1], '日柱:' + info.gz, '流月:' + info.mgz, '流年:' + info.ygz);
    if (dm) {
      f.push('日干十神:' + shishen(dm, info.gz[0]), '日支十神:' + zss(dm, info.gz[1]), '流月十神:' + shishen(dm, info.mgz[0]) + '／' + zss(dm, info.mgz[1]));
      f.push('日干五行:' + WX[gw(info.gz[0])], '日支五行:' + WX[zw(info.gz[1])]);
      relations(info.gz, '流日', P).forEach(r => f.push('關係:' + r.f));
      relations(info.mgz, '流月', P).forEach(r => f.push('關係:' + r.f));
      relations(info.ygz, '流年', P).forEach(r => f.push('關係:' + r.f));
    }
    return [...new Set(f)];
  }

  // 統計：每個特徵嘅次數、總分、好事數、壞事數；cat 揀咗就只計嗰類
  function stats(events, P, cat) {
    const m = new Map(), cache = {};
    events.forEach(e => {
      if (cat && e.cat !== cat) return;
      if (e.score == null) return;   // 0 = 冇乜特別，都要計（係對照）
      // 只知月份：淨計流月、流年；只知年份：淨計流年（唔計流日，免得拉歪）
      const ck = e.day + (e.prec || 'd');
      const fs = cache[ck] || (cache[ck] = features(dayInfo(e.day), P).filter(k => e.prec === 'y' ? /流年/.test(k) : e.prec === 'm' ? /流年|流月/.test(k) : true));
      fs.forEach(k => {
        const s = m.get(k) || { k, n: 0, sum: 0, good: 0, bad: 0 };
        s.n++; s.sum += e.score; if (e.score > 0) s.good++; else if (e.score < 0) s.bad++; else s.flat = (s.flat || 0) + 1;
        m.set(k, s);
      });
    });
    m.forEach(s => { s.avg = s.sum / s.n; s.eff = s.sum / (s.n + 2); });  // 收縮平均：次數少就拉近 0
    return m;
  }
  // 預估：呢日每個有 ≥2 次記錄嘅特徵，用收縮咗嘅平均（sum/(n+2)）再平均
  function predict(info, P, st) {
    const hits = features(info, P).map(k => st.get(k)).filter(s => s && s.n >= 2);
    if (!hits.length) return null;
    const w = hits.reduce((a, s) => a + s.n, 0);
    return { v: hits.reduce((a, s) => a + s.eff * s.n, 0) / w, hits: hits.sort((a, b) => Math.abs(b.eff) - Math.abs(a.eff)) };
  }

  const JZ = Array.from({ length: 60 }, (_, i) => GAN[i % 10] + ZHI[i % 12]);
  const nextGz = (gz, n = 1) => JZ[(JZ.indexOf(gz) + n + 60) % 60];
  // 命宮（同 blind8：月份預設用中氣計，出生喺本月中氣之後當下一個月）
  function mingGong(lun, ec) {
    const MZ = '寅卯辰巳午未申酉戌亥子丑'; let m = MZ.indexOf(ec.getMonthZhi()) + 1;
    const jie = lun.getPrevJie(false).getSolar(), qi = lun.getPrevQi(false).getSolar();
    if (jie.isBefore(qi)) m = m % 12 + 1;
    const t = MZ.indexOf(ec.getTimeZhi()) + 1; let off = m + t; off = (off >= 14 ? 26 : 14) - off;
    let g = (lun.getYearGanIndexExact() + 1) * 2 + off; while (g > 10) g -= 10;
    return GAN[g - 1] + MZ[off - 1];
  }
  // 成個命盤：原局、三桓（胎元、胎息、身宮）、命宮、大運（連小運）
  function chartOf(b) {
    if (!b || !b.y) return null;
    const noT = !!b.noT, sol = Solar.fromYmdHms(b.y, b.m, b.d, noT ? 12 : (b.h || 0), noT ? 0 : (b.mi || 0), 0);
    const lun = sol.getLunar(), ec = lun.getEightChar(); ec.setSect(1);
    const P = [ec.getYear(), ec.getMonth(), ec.getDay(), noT ? null : ec.getTime()];
    const yun = ec.getYun(b.sex === 0 ? 0 : 1, 1);
    const dys = yun.getDaYun(13).map(d => ({ gz: d.getGanZhi() || null, y0: d.getStartYear(), y1: d.getEndYear(), age: d.getStartAge(), xy: noT ? {} : Object.fromEntries(d.getXiaoYun().map(x => [x.getYear(), x.getGanZhi()])) }));
    const hid = [{ h: '胎元', gz: ec.getTaiYuan() }, { h: '胎息', gz: ec.getTaiXi() }];
    if (!noT) hid.push({ h: '命宮', gz: mingGong(lun, ec) }, { h: '身宮', gz: ec.getShenGong() });
    return { P, dm: P[2][0], dys, hid, noT, startAge: yun.getStartYear(), sex: b.sex };
  }
  // 干支年（立春換年）
  const gzYearOf = info => { const y = info.year; return JZ[((y - 4) % 60 + 60) % 60] === info.ygz ? y : y - 1; };
  // 鋼佬流月進氣：由今個月中氣起，數到第一個日干同下個月月干一樣嘅日子，嗰日起至交節，下個月嘅月柱一齊計
  // 鋼佬流年進氣：由冬至起，數到第一個日干同下一年年干一樣嘅日子，嗰日起至立春，下一年流年一齊計
  const jinCache = {};
  function jinOf(ymd) {
    const info = dayInfo(ymd), out = {};
    const lu = solarOf(ymd).getLunar(), qi = lu.getPrevQi(true), qd = ymdOf(qi.getSolar());
    const pj = ymdOf(lu.getPrevJie(true).getSolar());
    if (qd >= pj && qd <= ymd) {
      const nm = nextGz(info.mgz), k = 'm' + qd;
      if (!(k in jinCache)) { let d = qd; for (let i = 0; i < 12 && dayInfo(d).gz[0] !== nm[0]; i++) d = addDays(d, 1); jinCache[k] = d; }
      if (ymd >= jinCache[k]) out.mo = { gz: nm, from: jinCache[k] };
    }
    if ('子丑'.includes(info.mgz[1])) {
      const gy = gzYearOf(info), k = 'y' + gy;
      if (!(k in jinCache)) {
        let dz = null; for (let d = `${gy}-12-19`; d <= `${gy}-12-24`; d = addDays(d, 1)) if (dayInfo(d).jq === '冬至') dz = d;
        const ny = nextGz(info.ygz); let d = dz; for (let i = 0; i < 12 && dayInfo(d).gz[0] !== ny[0]; i++) d = addDays(d, 1);
        jinCache[k] = d;
      }
      if (ymd >= jinCache[k]) out.yr = { gz: nextGz(info.ygz), from: jinCache[k] };
    }
    return out;
  }
  // 某一日盤上所有動態柱：大運、小運、流年、進氣流年、流月、進氣流月、流日
  function flowOf(ch, ymd) {
    const info = dayInfo(ymd), Y = gzYearOf(info), cols = [];
    if (ch) {
      const dy = ch.dys.find(d => Y >= d.y0 && Y <= d.y1);
      if (dy && dy.gz) cols.push({ h: '大運', gz: dy.gz });
      if (dy && dy.xy[Y]) cols.push({ h: '小運', gz: dy.xy[Y] });
    }
    const j = jinOf(ymd);
    cols.push({ h: '流年', gz: info.ygz });
    if (j.yr) cols.push({ h: '進氣流年', gz: j.yr.gz, jin: j.yr.from });
    cols.push({ h: '流月', gz: info.mgz });
    if (j.mo) cols.push({ h: '進氣流月', gz: j.mo.gz, jin: j.mo.from });
    cols.push({ h: '流日', gz: info.gz });
    return cols;
  }
  const api = { JZ, nextGz, chartOf, flowOf, jinOf, gzYearOf, mingGong, GAN, ZHI, WX, ZWX, gi, zi, gw, zw, shishen, zss, pillarsOf, dayInfo, addDays, pageOf, daysOf, relations, features, stats, predict, ymdOf, solarOf, pad };
  if (typeof module !== 'undefined') module.exports = api; else root.BD = api;
})(typeof window !== 'undefined' ? window : globalThis);
