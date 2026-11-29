// 盲派日記核心計法：干支、十神、同原局嘅關係、統計同預估。純函數，瀏覽器同 node 都用得。
(function (root) {
  const LJ = typeof require !== 'undefined' && !root.Solar ? require('./lunar-1.7.7.js') : root;
  const Solar = LJ.Solar, Lunar = LJ.Lunar;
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

  // ---------- 出生時間校正（同 blind8 correct() 一樣） ----------
  // 城市：名、經度、標準時區（小時）、IANA 時區（用嚟判斷當時有冇夏令時間）
  const CITIES = [['香港', 114.17, 8, 'Asia/Hong_Kong'], ['澳門', 113.54, 8, 'Asia/Macau'], ['廣州', 113.26, 8, 'Asia/Shanghai'], ['深圳', 114.06, 8, 'Asia/Shanghai'], ['北京', 116.40, 8, 'Asia/Shanghai'], ['上海', 121.47, 8, 'Asia/Shanghai'], ['台北', 121.56, 8, 'Asia/Taipei'], ['新加坡', 103.82, 8, 'Asia/Singapore'], ['吉隆坡', 101.69, 8, 'Asia/Kuala_Lumpur'], ['東京', 139.69, 9, 'Asia/Tokyo'], ['倫敦', -0.13, 0, 'Europe/London'], ['紐約', -74.01, -5, 'America/New_York'], ['多倫多', -79.38, -5, 'America/Toronto'], ['溫哥華', -123.12, -8, 'America/Vancouver'], ['三藩市', -122.42, -8, 'America/Los_Angeles'], ['悉尼', 151.21, 10, 'Australia/Sydney'], ['墨爾本', 144.96, 10, 'Australia/Melbourne'], ['自訂', null, null, null]];
  // 當地鐘錶時間嗰刻，IANA 時區有冇行夏令時間（瀏覽器內置歷史時區資料，例如香港 1941–1979、內地 1986–1991）
  function dstAt(iana, std, y, m, d, h, mi) {
    if (!iana || typeof Intl === 'undefined') return false;
    try {
      const f = new Intl.DateTimeFormat('en-US', { timeZone: iana, timeZoneName: 'longOffset' });
      const utc = Date.UTC(y, m - 1, d, h, mi) - std * 3600e3;
      const v = f.formatToParts(new Date(utc)).find(p => p.type === 'timeZoneName').value;
      const mm = v.match(/GMT([+-])(\d\d):?(\d\d)?/); if (!mm) return false;
      const off = (mm[1] === '-' ? -1 : 1) * (+mm[2] + (+(mm[3] || 0)) / 60);
      return off - std >= 0.5;
    } catch (e) { return false; }
  }
  const eot = (y, m, d) => { const N = Math.round(Solar.fromYmd(y, m, d).getJulianDay() - Solar.fromYmd(y, 1, 1).getJulianDay()) + 1, Bq = 2 * Math.PI * (N - 81) / 364; return 9.87 * Math.sin(2 * Bq) - 7.53 * Math.cos(Bq) - 1.5 * Math.sin(Bq); };
  // 校正：扣夏令；用真太陽時就再加經度時差同均時差
  function correct(b) {
    const tz = b.tz ?? 8, dst = !!b.dst, lon = b.lon ?? 114.17, off = (tz + (dst ? 1 : 0)) * 60;
    let diff, why;
    if (b.tst) { const e = eot(b.y, b.m, b.d); diff = Math.round(lon * 4 + e - off); why = `真太陽時：經度 ${Math.round(lon * 4 - tz * 60)} 分、均時差 ${Math.round(e)} 分${dst ? '、扣夏令 60 分' : ''}，合共 ${diff > 0 ? '+' : ''}${diff} 分`; }
    else { diff = dst ? -60 : 0; why = dst ? '扣夏令時間 1 小時' : '用當地鐘錶時間'; }
    const t = Solar.fromJulianDay(Solar.fromYmdHms(b.y, b.m, b.d, b.h || 0, b.mi || 0, 0).getJulianDay() + (diff + 0.5 / 60) / 1440);
    return { sol: t, diff, why, bjOff: b.tst ? 0 : Math.round(480 - (tz + (dst ? 1 : 0)) * 60) - (dst ? -60 : 0) };
  }
  // 原局四柱（同 blind8 預設一樣：sect 1，23:00 後當第二日）
  function pillarsOf(b) {
    if (!b || !b.y) return null;
    const ch = chartOf(b); return ch ? ch.P : null;
  }

  function dayInfo(ymd) {
    const s = solarOf(ymd), lu = s.getLunar();
    // 交節嗰日成日當新月（同 blind8 月曆一樣），所以流月流年用嗰日 23:59 計
    const [y, m, d] = ymd.split('-').map(Number), late = Solar.fromYmdHms(y, m, d, 23, 59, 0).getLunar();
    const lm = lu.getMonth();
    return {
      ymd, day: s.getDay(), month: s.getMonth(), year: s.getYear(), week: s.getWeek(),
      gz: lu.getDayInGanZhi(), mgz: late.getMonthInGanZhiExact(), ygz: late.getYearInGanZhiExact(),
      jq: fixJq(lu.getJieQi() || ''), jqT: (() => { const c = lu.getCurrentJieQi(); return c ? c.getSolar().toYmdHms().slice(11, 16) : ''; })(),
      lygz: lu.getYearInGanZhi(),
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
      if (gz === q) { out.push({ k: 'fy', f: `${lbl}伏吟${p}柱`, fs: `${lbl}${gz}伏吟${p}柱`, t: `${lbl}${gz}同原局${p}柱${q}伏吟` }); }
      else {
        if (g === qg) r.push({ k: 'fy', f: `${lbl}干伏吟${p}干`, fs: `${lbl}干${g}伏吟${p}干`, t: `${g}伏吟${p}干` });
        if (z === qz) r.push({ k: 'fy', f: `${lbl}支伏吟${p}支`, fs: `${lbl}支${z}伏吟${p}支`, t: `${z}伏吟${p}支` });
      }
      const gh = pair(g, qg, GHE), gk = kills(g, qg) || kills(qg, g);
      const zc = pair(z, qz, CHONG), zh = pair(z, qz, LIUHE);
      if (gk && zc) out.push({ k: 'kc', f: `${lbl}剋沖${p}柱`, fs: `${lbl}${gz}剋沖${p}柱${q}`, t: `${lbl}${gz}同${p}柱${q}天剋地沖` });
      else if (gh && zh) out.push({ k: 'he', f: `${lbl}天地合${p}柱`, fs: `${lbl}${gz}天地合${p}柱${q}`, t: `${lbl}${gz}同${p}柱${q}天合地合` });
      if (gh) r.push({ k: 'he', f: `${lbl}干合${p}干`, fs: `${lbl}干${g}合${p}干${qg}`, t: `${g}${qg}合（${p}干）` });
      if (gk) r.push({ k: 'kc', f: kills(g, qg) ? `${lbl}干剋${p}干` : `${p}干剋${lbl}干`, fs: kills(g, qg) ? `${lbl}干${g}剋${p}干${qg}` : `${p}干${qg}剋${lbl}干${g}`, t: kills(g, qg) ? `${g}剋${p}干${qg}（七殺）` : `${p}干${qg}剋${g}（七殺）` });
      if (zc) r.push({ k: 'kc', f: `${lbl}支沖${p}支`, fs: `${lbl}支${z}沖${p}支${qz}`, t: `${z}${qz}沖（${p}支）` });
      if (zh) r.push({ k: 'he', f: `${lbl}支合${p}支`, fs: `${lbl}支${z}合${p}支${qz}`, t: `${z}${qz}六合（${p}支）` });
      if (z !== qz && pair(z, qz, XING)) r.push({ k: 'xh', f: `${lbl}支刑${p}支`, fs: `${lbl}支${z}刑${p}支${qz}`, t: `${z}${qz}刑（${p}支）` });
      if (z === qz && '辰午酉亥'.includes(z)) r.push({ k: 'xh', f: `${lbl}支自刑${p}支`, fs: `${lbl}支${z}自刑${p}支${qz}`, t: `${z}${z}自刑（${p}支）` });
      if (pair(z, qz, HAI)) r.push({ k: 'xh', f: `${lbl}支害${p}支`, fs: `${lbl}支${z}害${p}支${qz}`, t: `${z}${qz}害（${p}支）` });
      out.push(...r);
    });
    return out;
  }

  // 一日嘅所有統計特徵
  // vdm：太極點（例如睇父親用偏財嗰粒干做「日主」計十神）
  function features(info, P, vdm) {
    const dm = P && P[2] ? (vdm || P[2][0]) : null, f = [];
    f.push('日干:' + info.gz[0], '日支:' + info.gz[1], '日柱:' + info.gz, '流月:' + info.mgz, '流年:' + info.ygz);
    if (dm) {
      f.push('日干十神:' + shishen(dm, info.gz[0]), '日支十神:' + zss(dm, info.gz[1]), '流月十神:' + shishen(dm, info.mgz[0]) + '／' + zss(dm, info.mgz[1]));
      f.push('日干五行:' + WX[gw(info.gz[0])], '日支五行:' + WX[zw(info.gz[1])]);
      relations(info.gz, '流日', P).forEach(r => f.push('關係:' + (r.fs || r.f)));
      relations(info.mgz, '流月', P).forEach(r => f.push('關係:' + (r.fs || r.f)));
      relations(info.ygz, '流年', P).forEach(r => f.push('關係:' + (r.fs || r.f)));
    }
    return [...new Set(f)];
  }

  // 統計：每個特徵嘅次數、總分、好事數、壞事數；cat 揀咗就只計嗰類
  function stats(events, P, cat, vdm) {
    const m = new Map(), cache = {};
    events.forEach(e => {
      if (cat && (typeof cat === 'function' ? !cat(e) : e.cat !== cat)) return;
      if (e.score == null) return;   // 0 = 冇乜特別，都要計（係對照）
      // 只知月份：淨計流月、流年；只知年份：淨計流年（唔計流日，免得拉歪）
      const ck = e.day + (e.prec || 'd');
      const fs = cache[ck] || (cache[ck] = features(dayInfo(e.day), P, vdm).filter(k => e.prec === 'y' ? /流年/.test(k) : e.prec === 'm' ? /流年|流月/.test(k) : true));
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
  function predict(info, P, st, vdm) {
    const hits = features(info, P, vdm).map(k => st.get(k)).filter(s => s && s.n >= 2);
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
    const noT = !!b.noT, bb = noT ? Object.assign({}, b, { h: 12, mi: 0, tst: false, dst: false }) : b;
    const c = correct(bb), sol = c.sol, zi = b.zi === 2 ? 2 : 1;
    const lun = sol.getLunar(), ec = lun.getEightChar(); ec.setSect(zi);
    // 年柱、月柱、起運睇節氣交接嘅真正時刻：曆法庫嘅節氣係北京時間，外國時區要換算做北京時間嚟比（同 blind8）
    const ecB = c.bjOff ? (() => { const e = Solar.fromJulianDay(sol.getJulianDay() + c.bjOff / 1440).getLunar().getEightChar(); e.setSect(zi); return e; })() : ec;
    const P = [ecB.getYear(), ecB.getMonth(), ec.getDay(), noT ? null : ec.getTime()];
    const yun = ecB.getYun(b.sex === 0 ? 0 : 1, 1);
    const dys = yun.getDaYun(13).map(d => ({ gz: d.getGanZhi() || null, y0: d.getStartYear(), y1: d.getEndYear(), age: d.getStartAge(), xy: noT ? {} : Object.fromEntries(d.getXiaoYun().map(x => [x.getYear(), x.getGanZhi()])) }));
    const hid = [{ h: '胎元', gz: ec.getTaiYuan() }, { h: '胎息', gz: ec.getTaiXi() }];
    if (!noT) hid.push({ h: '命宮', gz: mingGong(lun, ec) }, { h: '身宮', gz: ec.getShenGong() });
    const by = JZ[((b.y - 4) % 60 + 60) % 60] === P[0] ? b.y : b.y - 1;   // 出生嘅干支年（立春換年）
    const ss = yun.getStartSolar();
    return { P, dm: P[2][0], dys, hid, noT, startAge: yun.getStartYear(), start: { y: yun.getStartYear(), m: yun.getStartMonth(), d: yun.getStartDay(), ymd: ymdOf(ss) }, sex: b.sex, by, corr: c, ecRaw: ec };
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
  // 元運柱：每 60 年一柱，1924–1983 庚申，之後順排（同 blind8）；出生同睇緊嗰年唔同元運就排元運1、元運2…
  const yper = Y => Math.floor((Y - 1924) / 60);
  function yuanOf(by, Y) {
    const pb = yper(by), pl = yper(Y), out = [];
    for (let n = Math.min(pb, pl), i = 1; n <= Math.max(pb, pl); n++, i++) out.push({ h: pb === pl ? '元運' : '元運' + i, gz: JZ[((56 + n) % 60 + 60) % 60], yuan: true });
    return out;
  }
  function flowOf(ch, ymd) {
    const info = dayInfo(ymd), Y = gzYearOf(info), cols = [];
    if (ch) {
      cols.push(...yuanOf(ch.by, Y));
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
  // ---------- 子平：格局、身強弱、喜忌、調候（簡化計法，只供參考） ----------
  const CANG = { 子: '癸', 丑: '己癸辛', 寅: '甲丙戊', 卯: '乙', 辰: '戊乙癸', 巳: '丙戊庚', 午: '丁己', 未: '己丁乙', 申: '庚壬戊', 酉: '辛', 戌: '戊辛丁', 亥: '壬甲' };
  const CW = [1, 0.5, 0.3];
  // vdm：太極點（例如父親睇偏財），用嗰粒星做「日主」重新計強弱喜忌
  function ziping(P, vdm) {
    if (!P || !P[2]) return null;
    const dm = vdm || P[2][0], E = gw(dm), items = [];
    P.forEach((q, i) => {
      if (!q) return;
      if (i !== 2 || vdm) items.push({ c: q[0], w: 1, from: PN[i] + '干' });
      [...CANG[q[1]]].forEach((c, k) => items.push({ c, w: CW[k] * (i === 1 ? 2.5 : 1), from: PN[i] + '支' }));
    });
    const by = [0, 0, 0, 0, 0]; items.forEach(x => by[gw(x.c)] += x.w);
    const tot = by.reduce((a, b) => a + b, 0), sup = by[E] + by[(E + 4) % 5], ratio = sup / tot;
    const strong = ratio >= 0.5;
    // 格局：月支藏干透出天干（本氣優先），冇透就用本氣
    const mz = P[1][1], stems = P.filter((q, i) => q && (i !== 2 || vdm)).map(q => q[0]);
    const tou = [...CANG[mz]].find(c => stems.includes(c)) || CANG[mz][0];
    let ss = shishen(dm, tou), ge = ss + '格';
    if (ss === '比肩') ge = '建祿格'; else if (ss === '劫財') ge = gi(dm) % 2 === 0 ? '月刃格' : '建祿格';
    const el = k => (E + k) % 5;
    let xi, ji, why;
    if (strong) {
      const yin = by[el(4)], bi = by[E];
      const yong = yin > bi ? el(2) : bi > yin * 1.5 ? el(3) : el(1);
      xi = [yong, ...[el(1), el(2), el(3)].filter(x => x !== yong)]; ji = [E, el(4)];
      why = `身強（幫身 ${Math.round(ratio * 100)}%）：喜洩耗剋，${yin > bi ? '印重用財破印' : bi > yin * 1.5 ? '比劫重用官殺制' : '用食傷洩秀'}`;
    } else {
      const kill = by[el(3)], cai = by[el(2)];
      const yong = kill >= cai && kill >= by[el(1)] ? el(4) : E;
      xi = [yong, yong === E ? el(4) : E]; ji = [el(1), el(2), el(3)];
      why = `身弱（幫身 ${Math.round(ratio * 100)}%）：喜生扶，${yong === el(4) ? '官殺重用印化殺生身' : '財食重用比劫幫身'}`;
    }
    // 調候：用《窮通寶鑑》表（日干 × 月支）首選嘅字；冬夏月先當調候為急，加入喜、移出忌
    const th = (TIAOHOU[dm] || {})[mz] || '', tiaoG = th[0] || null;
    let tiao = null;
    if (tiaoG && '亥子丑巳午未'.includes(mz)) { tiao = gw(tiaoG); ji = ji.filter(x => x !== tiao); if (!xi.includes(tiao)) xi.push(tiao); }
    // 從格、專旺提示：幫身極少而地支冇根，或者幫身極多
    const root = P.some(q => q && [...CANG[q[1]]].some(c => gw(c) === E || gw(c) === (E + 4) % 5));
    const cong = ratio < 0.15 && !root ? '可能從格（身極弱又冇根，喜忌可能要倒轉，請人工確認）' : ratio > 0.85 ? '可能專旺格（身極旺，喜忌可能要順勢，請人工確認）' : '';
    return { dm, E, ratio, strong, ge, tou, by, xi, ji, tiao, th, cong, why };
  }
  // 子平睇日子：流日天干、地支（本氣）五行係喜就 +1，係忌就 −1；流月減半
  // dy：大運干支；大運係喜，好日加強；大運係忌，壞日加強（各 ×1.5）
  function zpDay(info, zp, dy) {
    if (!zp) return null;
    const sc = c => zp.xi.includes(c) ? 1 : zp.ji.includes(c) ? -1 : 0;
    const parts = [['流日干', gw(info.gz[0]), 1], ['流日支', zw(info.gz[1]), 1], ['流月干', gw(info.mgz[0]), 0.5], ['流月支', zw(info.mgz[1]), 0.5]];
    let v = parts.reduce((a, [, e, w]) => a + sc(e) * w, 0);
    const dv = dy ? sc(gw(dy[0])) + sc(zw(dy[1])) : 0;
    if (dv > 0 && v > 0 || dv < 0 && v < 0) v *= 1.5;
    return { v, dv, parts: parts.map(([h, e, w]) => ({ h, e, s: sc(e) })) };
  }
  // ---------- 盲派（簡化）：流日啟動原局幾多個字、粘住幾多個字 ----------
  // 啟動：流日天干七殺剋原局天干；流日地支沖、刑、害原局地支。粘連：天干五合、地支六合、伏吟。
  // pos：太極點只計呢啲位（例如 ['g1','z0']，g=天干 z=地支），冇就計晒
  function mpDay(info, P, pos) {
    if (!P) return null;
    const g = info.gz[0], z = info.gz[1], on = [], stick = [], okG = i => !pos || pos.includes('g' + i), okZ = i => !pos || pos.includes('z' + i);
    P.forEach((q, i) => {
      if (!q) return; const p = PN[i];
      if (okG(i) && kills(g, q[0])) on.push(`${g}剋${p}干${q[0]}`);
      if (okZ(i) && pair(z, q[1], CHONG)) on.push(`${z}沖${p}支${q[1]}`);
      else if (okZ(i) && z !== q[1] && pair(z, q[1], XING)) on.push(`${z}刑${p}支${q[1]}`);
      if (okZ(i) && pair(z, q[1], HAI)) on.push(`${z}害${p}支${q[1]}`);
      if (okG(i) && pair(g, q[0], GHE)) stick.push(`${g}${q[0]}合（${p}干）`);
      if (okZ(i) && pair(z, q[1], LIUHE)) stick.push(`${z}${q[1]}合（${p}支）`);
      if (okG(i) && g === q[0]) stick.push(`${g}伏吟${p}干`);
      if (okZ(i) && z === q[1]) stick.push(`${z}伏吟${p}支`);
    });
    return { v: on.length - stick.length, on, stick };
  }
  // ---------- 空亡、三合三會三刑、調候 ----------
  // 旬空：干支所屬嗰一旬冇配到嘅兩個地支
  const xunkong = gz => { const g = gi(gz[0]), z = zi(gz[1]), s0 = (z - g + 12) % 12; return ZHI[(s0 + 10) % 12] + ZHI[(s0 + 11) % 12]; };
  const SANHE = [['申子辰', '水局'], ['寅午戌', '火局'], ['巳酉丑', '金局'], ['亥卯未', '木局']];
  const SANHUI = [['寅卯辰', '東方木'], ['巳午未', '南方火'], ['申酉戌', '西方金'], ['亥子丑', '北方水']];
  const SANXING = [['寅巳申', '無恩之刑'], ['丑戌未', '恃勢之刑']];
  // 流日地支加入去（原局＋其他柱）之後先湊齊三個字嘅局；have = 已有地支（字串）
  function triads(z, have) {
    const out = [], hv = have.split('');
    [[SANHE, '三合'], [SANHUI, '三會'], [SANXING, '三刑']].forEach(([L, kind]) => L.forEach(([set, nm]) => {
      if (!set.includes(z)) return;
      const others = set.split('').filter(c => c !== z);
      if (others.every(c => hv.includes(c)) && !set.split('').every(c => hv.includes(c))) out.push({ kind, set, nm, t: `${set}${kind === '三刑' ? '三刑（' + nm + '）' : kind + nm}` });
    }));
    return out;
  }
  // 《窮通寶鑑》調候用神（常見版本，日干 × 月支，排頭係首選；只供參考）
  const TIAOHOU = {
    甲: { 寅: '丙癸', 卯: '庚丙丁', 辰: '庚丁壬', 巳: '癸丁庚', 午: '癸丁庚', 未: '癸丁庚', 申: '庚丁壬', 酉: '庚丁丙', 戌: '庚甲丁', 亥: '庚丁丙', 子: '丁庚丙', 丑: '丁庚丙' },
    乙: { 寅: '丙癸', 卯: '丙癸', 辰: '癸丙戊', 巳: '癸', 午: '癸丙', 未: '癸丙', 申: '丙癸己', 酉: '癸丙丁', 戌: '癸辛', 亥: '丙戊', 子: '丙', 丑: '丙' },
    丙: { 寅: '壬庚', 卯: '壬己', 辰: '壬甲', 巳: '壬癸庚', 午: '壬庚', 未: '壬庚', 申: '壬戊', 酉: '壬癸', 戌: '甲壬', 亥: '甲戊庚', 子: '壬戊己', 丑: '壬甲' },
    丁: { 寅: '甲庚', 卯: '庚甲', 辰: '甲庚', 巳: '甲庚', 午: '壬庚癸', 未: '甲壬庚', 申: '甲庚丙', 酉: '甲庚丙', 戌: '甲庚戊', 亥: '甲庚', 子: '甲庚', 丑: '甲庚' },
    戊: { 寅: '丙甲癸', 卯: '丙甲癸', 辰: '甲丙癸', 巳: '甲丙癸', 午: '壬甲丙', 未: '癸丙甲', 申: '丙癸甲', 酉: '丙癸', 戌: '甲丙癸', 亥: '甲丙', 子: '丙甲', 丑: '丙甲' },
    己: { 寅: '丙庚甲', 卯: '甲癸丙', 辰: '丙癸甲', 巳: '癸丙', 午: '癸丙', 未: '癸丙', 申: '丙癸', 酉: '丙癸', 戌: '甲丙癸', 亥: '丙甲戊', 子: '丙甲戊', 丑: '丙甲戊' },
    庚: { 寅: '戊甲壬', 卯: '丁甲庚', 辰: '甲丁壬', 巳: '壬戊丙', 午: '壬癸', 未: '丁甲', 申: '丁甲', 酉: '丁甲丙', 戌: '甲壬', 亥: '丁丙', 子: '丁甲丙', 丑: '丙丁甲' },
    辛: { 寅: '己壬庚', 卯: '壬甲', 辰: '壬甲', 巳: '壬甲癸', 午: '壬己癸', 未: '壬庚甲', 申: '壬甲戊', 酉: '壬甲', 戌: '壬甲', 亥: '壬丙', 子: '丙戊壬', 丑: '丙壬戊' },
    壬: { 寅: '庚丙戊', 卯: '戊辛庚', 辰: '甲庚', 巳: '壬辛庚', 午: '癸庚辛', 未: '辛甲', 申: '戊丁', 酉: '甲庚', 戌: '甲丙', 亥: '戊丙庚', 子: '戊丙', 丑: '丙丁甲' },
    癸: { 寅: '辛丙', 卯: '庚辛', 辰: '丙辛甲', 巳: '辛', 午: '庚辛壬', 未: '庚辛壬', 申: '丁', 酉: '辛丙', 戌: '辛甲壬', 亥: '庚辛戊', 子: '丙辛', 丑: '丙丁' }
  };
  // ---------- 香港公眾假期（按政府規則推算：遇星期日順延；只供參考，以政府公佈為準） ----------
  const holCache = {};
  function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return `${y}-${pad(mo)}-${pad(da)}`; }
  function hkHolidays(y) {
    if (holCache[y]) return holCache[y];
    const L = (m, d) => { const so = Lunar.fromYmd(y, m, d).getSolar(); return ymdOf(so); };
    const qm = (() => { for (let d = 3; d <= 6; d++) { const x = `${y}-04-0${d}`; if (dayInfo(x).jq === '清明') return x; } return `${y}-04-05`; })();
    const ea = easter(y), list = [[`${y}-01-01`, '元旦'], [L(1, 1), '農曆年初一'], [L(1, 2), '農曆年初二'], [L(1, 3), '農曆年初三'], [addDays(ea, -2), '耶穌受難節'], [addDays(ea, -1), '耶穌受難節翌日'], [qm, '清明節'], [addDays(ea, 1), '復活節星期一'], [`${y}-05-01`, '勞動節'], [L(4, 8), '佛誕'], [L(5, 5), '端午節'], [`${y}-07-01`, '香港特區成立紀念日'], [L(8, 16), '中秋節翌日'], [`${y}-10-01`, '國慶日'], [L(9, 9), '重陽節'], [`${y}-12-25`, '聖誕節'], [`${y}-12-26`, '聖誕節後第一個周日']];
    const out = {};
    list.forEach(([d, n]) => { let x = d; while (solarOf(x).getWeek() === 0 || out[x]) x = addDays(x, 1); out[x] = out[x] ? out[x] + '、' + n : (x !== d ? n + '（補假）' : n); });
    return holCache[y] = out;
  }
  // ---------- 盲派做功（用 engine.js：由 blind8 抽出嘅招感、粘連、啟動、做功） ----------
  // 砌同 blind8 一樣嘅柱：時日月年 → 元運（預設唔計，gz 留空）→ 大運 → 流年 → 進氣流年 → 流月 → 進氣流月 → 流日
  function mpCols(ch, ymd) {
    const P = ch.P, cc = [];
    if (P[3]) cc.push({ h: '時柱', gz: P[3] });
    cc.push({ h: '日柱', gz: P[2], dm: true }, { h: '月柱', gz: P[1] }, { h: '年柱', gz: P[0] });
    const fl = flowOf(ch, ymd);
    fl.filter(c => c.yuan).forEach(c => cc.push({ h: c.h, gz: null, dyn: true, yuan: true }));
    const dy = fl.find(c => c.h === '大運'); cc.push({ h: '大運', gz: dy ? dy.gz : null, dyn: true });
    fl.filter(c => ['流年', '進氣流年', '流月', '進氣流月', '流日'].includes(c.h)).forEach(c => cc.push({ h: c.h, gz: c.gz, dyn: true }));
    return cc;
  }
  // 每日做功：天干、地支分開計；ws[i] = 'ok' 做到功、'no' 做唔到功（同 blind8 逐日計（卡死日子）用嘅 xjEngine 一樣）
  function mpWork(ch, ymd) {
    const MP = root.MP || (typeof require !== 'undefined' ? require('./engine.js') : null);
    if (!ch || !MP) return null;
    const cc = mpCols(ch, ymd), nat = cc.map((c, i) => i).filter(i => /^[年月日時]柱$/.test(cc[i].h) && cc[i].gz);
    const r = [0, 1].map(k => MP.xjEngine(cc, k, nat));
    return { cc, ws: r.map(x => x[5]), ok: r[0][0] + r[1][0], no: r[0][1] + r[1][1] };
  }
  const api = { mpCols, mpWork, xunkong, triads, TIAOHOU, hkHolidays, CITIES, dstAt, correct, yuanOf, ziping, zpDay, mpDay, CANG, nextGz, chartOf, flowOf, jinOf, gzYearOf, mingGong, GAN, ZHI, WX, ZWX, gi, zi, gw, zw, shishen, zss, pillarsOf, dayInfo, addDays, pageOf, daysOf, relations, features, stats, predict, ymdOf, solarOf, pad };
  if (typeof module !== 'undefined') module.exports = api; else root.BD = api;
})(typeof window !== 'undefined' ? window : globalThis);
