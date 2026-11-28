// 盲派做功計法（招感、粘連、啟動、做功）—— 由 blind8（heroheroz/blind8 index.html）自動抽出，唔好手改；
// 要更新就喺 blind8 改好，再用 tools/extract-engine.py 重新抽。顯示選項（VIEW）用 blind8 預設值。
(function (root) {
const Solar = root.Solar || (typeof require !== 'undefined' ? require('./lunar-1.7.7.js').Solar : null);
const GAN='甲乙丙丁戊己庚辛壬癸', ZHI='子丑寅卯辰巳午未申酉戌亥';

const WX='木火土金水';

const ZWX=[4,2,0,0,2,1,1,2,3,3,2,4];

const HIDE={子:'癸',丑:'己癸辛',寅:'甲丙戊',卯:'乙',辰:'戊乙癸',巳:'丙戊庚',午:'丁己',未:'己丁乙',申:'庚壬戊',酉:'辛',戌:'戊辛丁',亥:'壬甲'};

const SS=[['比肩','劫財'],['食神','傷官'],['偏財','正財'],['七殺','正官'],['偏印','正印']];

const CS='長生 沐浴 冠帶 臨官 帝旺 衰 病 死 墓 絕 胎 養'.split(' ');

const CS0=[11,6,2,9,2,9,5,0,8,3];

const gi=c=>GAN.indexOf(c), zi=c=>ZHI.indexOf(c);

const gw=g=>Math.floor(g/2);
// 字旁十神用一個字：比劫食傷才財殺官梟印

function shishen(dm,g){const d=(gw(g)-gw(dm)+5)%5;return SS[d][(dm%2)===(g%2)?0:1];}

function cs(g,z){const s=CS0[g];return CS[g%2===0?(z-s+12)%12:(s-z+12)%12];}

function lichun(Y){return Solar.fromYmd(Y,3,1).getLunar().getJieQiTable()['立春'];}

function gzYear(sol){const lc=lichun(sol.getYear());return sol.isBefore(lc)?sol.getYear()-1:sol.getYear();}

const ANHE={'寅丑':'暗合','午亥':'暗合','卯申':'暗合'};

const CHONG=['子午','丑未','寅申','卯酉','辰戌','巳亥'];

const CHUAN=['子未','丑午','寅巳','卯辰','申亥','酉戌'];

const SANHE=[['申子辰','水'],['亥卯未','木'],['寅午戌','火'],['巳酉丑','金']];

const SANHUI=[['寅卯辰','木'],['巳午未','火'],['申酉戌','金'],['亥子丑','水']];

function has(list,a,b){return list.includes(a+b)||list.includes(b+a);}

function inMap(map,a,b){return map[a+b]||map[b+a];}

function zhaogan(cols){
  const st=[],br=[],HE6={子:'丑',丑:'子',寅:'亥',亥:'寅',卯:'戌',戌:'卯',辰:'酉',酉:'辰',巳:'申',申:'巳',午:'未',未:'午'};
  const cs=cols.map((c,i)=>({...c,i})).filter(c=>c.gz);
  // v9（主人 11月13日）：流年、流月、流日（包括進氣、上下個流年流月、流時）之間唔互拱，一對字入面最少要有一個係原局、元運、三桓命宮、大運或者小運；
  // 老師嘅例子有原局＋運、大運＋流年（第45堂 23:08）、大運＋流月（第95堂 23:36），冇流年月日之間互拱
  const fl=c=>!!CALC_T.noFlowGong&&/流/.test(c.lbl||''),okPr=(A,B)=>!(fl(A)&&fl(B));
  const side=(arr,k,n,chars,lbl,partner,out)=>{
    const seen={};arr.forEach(c=>{if(c.hOff&&c.hOff[k])return;const v=chars.indexOf(c.gz[k]);if(v>=0)(seen[v]=seen[v]||[]).push(c);});
    for(const v in seen){const g=seen[v];if(g.length<2||g.every(fl))continue;const ch=chars[v];
      // v10（主人 11月13日）：N 個重字招 N−1 個（第51堂 8:03「三個辛金係拱出兩個丙火」、第96堂 39:21「三個丑土，夾兩個子水」）：
      // 照柱嘅次序，每兩個相鄰嘅重字之間招一個；如果相鄰嗰兩個都係流年月日（v9 唔互拱），後面嗰個改為同最近嘅非流年月日重字配
      if(CALC_T.heMulti){const gs=[...g].sort((p,q)=>p.i-q.i);for(let j=1;j<gs.length;j++){let A=gs[j-1];const B=gs[j];
          if(!okPr(A,B)){A=gs.filter(c=>c!==B&&!fl(c)).sort((p,q)=>Math.abs(p.i-B.i)-Math.abs(q.i-B.i))[0];if(!A)continue;}
          const [P,Q]=A.i<B.i?[A,B]:[B,A];out.push({c:partner(ch),pos:(P.i+Q.i)/2+0.5,pa:P.i,pb:Q.i,tag:ch+ch+'招合',kind:'he',src:[P.i,Q.i],boost:0,dyn:P.dyn||Q.dyn,from:[P,Q].map(c=>c.lbl+lbl+ch).join(' · ')});}
        continue;}
      // 幾多個重字都只招一個字，擺喺最近嗰兩個中間；多過兩個就加箭咀表示能量
      let j0=1;for(let j=2;j<g.length;j++)if(g[j].i-g[j-1].i<g[j0].i-g[j0-1].i)j0=j;
      out.push({c:partner(ch),pos:(g[j0-1].i+g[j0].i)/2+0.5,pa:g[j0-1].i,pb:g[j0].i,tag:ch.repeat(Math.min(g.length,3))+'招合',kind:'he',src:g.map(c=>c.i),boost:g.length-2,dyn:g.some(c=>c.dyn),from:g.map(c=>c.lbl+lbl+ch).join(' · ')});}
    // 夾：每個字只可以用一次，兩邊字一對一配（最近嘅先配），所以招幾多個 = 少嗰邊嘅字數
    for(let v=0;v<n;v++){const w=(v+2)%n,m=(v+1)%n;if(!seen[v]||!seen[w])continue;
      const pr=[];seen[v].forEach(P=>seen[w].forEach(Q=>{if(okPr(P,Q))pr.push(P.i<Q.i?[P,Q]:[Q,P]);}));
      pr.sort((p,q)=>(p[1].i-p[0].i)-(q[1].i-q[0].i));const used=new Set();
      // v9（主人 11月13日）：一個字可以同幾個字各夾拱一次（第66堂 20:26：三個壬同一個甲，虛拱出三個癸；倪匡一亥兩丑拱兩個子）。
      // 先照舊一對一配（最近先配），之後剩低未配嘅字，各自同對面最近嗰個字再配一次，所以招幾多個 = 多嗰邊嘅字數
      const pick=[];pr.forEach(([A,B])=>{if(used.has(A.i)||used.has(B.i))return;used.add(A.i);used.add(B.i);pick.push([A,B]);});
      if(CALC_T.jiaMulti)[...seen[v],...seen[w]].forEach(X=>{if(used.has(X.i))return;const p=pr.find(([A,B])=>A.i===X.i||B.i===X.i);if(p){used.add(X.i);pick.push(p);}});
      pick.forEach(([A,B])=>{
        const a=chars.indexOf(A.gz[k]),b=chars.indexOf(B.gz[k]);
        out.push({c:chars[m],pos:(A.i+B.i)/2+0.5,pa:A.i,pb:B.i,tag:chars[a]+chars[b]+'夾拱',kind:'jia',src:[A.i,B.i],dyn:A.dyn||B.dyn,from:`${A.lbl}${lbl}${chars[a]} · ${B.lbl}${lbl}${chars[b]}`});});
    }
    // 三合拱（只限地支）：三合局（申子辰、亥卯未、寅午戌、巳酉丑）有兩個字、缺一個（盤上冇），就招感缺嗰個字出嚟（v8 起淨係缺中間嗰個先招）；
    // 只招一個，盤上所有嗰兩種字（例如兩個申、一個辰）都同佢粘連；擺喺最近嗰對中間
    if(k===1)SANHE.forEach(([g])=>{const vs=[...g].map(c=>chars.indexOf(c)),have=vs.filter(v=>seen[v]);if(have.length!==2)return;
      const miss=chars[vs.find(v=>!seen[v])],pr=[];
      // v8（主人 11月13日）：老師只講過三合局兩頭拱中間（亥未拱卯、申辰拱子、巳丑拱酉、寅戌拱午；第8、17、24、27、43堂），冇講過拱頭拱尾（亥卯拱未、卯未拱亥），所以淨係缺中間先招
      if(CALC_T.gongMid&&miss!==g[1])return;
      seen[have[0]].forEach(P=>seen[have[1]].forEach(Q=>{if(okPr(P,Q))pr.push(P.i<Q.i?[P,Q]:[Q,P]);}));if(!pr.length)return;
      pr.sort((p,q)=>(p[1].i-p[0].i)-(q[1].i-q[0].i));const [A,B]=pr[0],all=[...seen[have[0]],...seen[have[1]]].sort((p,q)=>p.i-q.i);
      out.push({c:miss,pos:(A.i+B.i)/2+0.5,pa:A.i,pb:B.i,tag:chars[have[0]]+chars[have[1]]+(CALC_T.gongMid?'夾拱':'拱'),kind:'gong',src:all.map(c=>c.i),dyn:all.every(c=>c.dyn),from:`${all.map(c=>c.lbl+lbl+c.gz[k]).join(' · ')}（三合${g}缺${miss}）`});});
    };
  side(cs,0,10,GAN,'干',ch=>GAN[(gi(ch)+5)%10],st);
  side(cs,1,12,ZHI,'支',ch=>HE6[ch],br);
  return {st,br};
}
// 干支伏吟招出字當明現（VIEW.fuMing，試驗選項，預設閂，主人 11月24日）：兩條柱干支完全一樣（例如乙未＋乙未）重字招合出嚟嘅字（庚、午）當實字咁計：
// 當做功對象、當填實元運三桓命宮、填實加箭咀、自己都要做功。第90堂 21:14–21:20「兩個未月一齊呢，就係干支百分百伏吟。干支伏吟夾拱出來嗰個力係一定係明顯出來嘅」；
// 對照第98堂 26:58：淨係天干伏吟（兩丁）拱出嘅煞星係虛拱，等待使用，填實先更好

const fmOK=(cc,z)=>!!(VIEW.fuMing&&z&&z.kind==='he'&&z.pa!=null&&cc[z.pa]&&cc[z.pb]&&cc[z.pa].gz&&cc[z.pa].gz===cc[z.pb].gz);
// 額外箭咀（第20–22、24條）：add 方向跟個字狀態（同 Q7 力度一樣），mul 乘落個字嘅箭咀總數；只影響箭咀同當日運勢，唔改啟動

const AW={fu:1,he:1,lian:0.5,banhe:0.5,sanhe:1,zg:0.5,gong:1,zgb:0.5,chain:1,cx:1,kg:1,se:0.5,yr:1,sw:1.5,sem:1,anhe:1,anhe2:0.5,sanhui:1,banhui:0.5,hai:0.5,xing:0.5,he2:1,cg:1,cgy:0.5,kw:0.35,tian:1,jgz:1,gw:1.5,zc:2.5};
// 規則版本紀錄（主人 11月14日）：每次測試記低計法版本、試驗開關同箭咀力度；箭咀力度用一個短編號代表成套數值，數值一改編號就變

const lwOf=(l,i)=>i===l.a?(l.wa??l.w):i===l.b?(l.wb??l.w):l.w;

function chains(cols,k,virt){const cols0=cols;cols=ccK(cols,k);
  const n=k?12:10,chars=k?ZHI:GAN,out=[];
  const cs=cols.map((c,i)=>({i,gz:c.gz})).filter(c=>c.gz).map(c=>({i:c.i,v:chars.indexOf(c.gz[k])}));
  const occ={};cs.forEach(c=>(occ[c.v]=occ[c.v]||[]).push(c.i));
  for(const v in occ){const o=occ[v];for(let j=1;j<o.length;j++)out.push({a:o[j-1],b:o[j],t:'fu',tip:'伏吟 '+chars[v]+chars[v],zx:!!k&&[4,6,9,11].includes(+v)});}
  const HE6={0:1,1:0,2:11,11:2,3:10,10:3,4:9,9:4,5:8,8:5,6:7,7:6};
  for(let x=0;x<cs.length;x++)for(let y=x+1;y<cs.length;y++){const A=cs[x],B=cs[y];
    if(k?HE6[A.v]===B.v:(A.v+5)%10===B.v||(B.v+5)%10===A.v)out.push({a:A.i,b:B.i,t:'he',tip:chars[A.v]+chars[B.v]+'合'});
    // 地支半合（三合局兩個字，其中一個係子午卯酉）都算粘連
    else if(k&&A.v!==B.v&&SANHE.some(([g])=>g.includes(chars[A.v])&&g.includes(chars[B.v])&&(g[1]===chars[A.v]||g[1]===chars[B.v])))out.push({a:A.i,b:B.i,t:'banhe',tip:chars[A.v]+chars[B.v]+'半合'});
    // 暗合（第87堂、第48堂）：午亥、寅丑藏干完全相合，當一條合；卯申合中有害，輕微粘連
    else if(k&&!CALC_T.noAnhe&&inMap(ANHE,chars[A.v],chars[B.v]))out.push({a:A.i,b:B.i,t:has(['卯申'],chars[A.v],chars[B.v])?'anhe2':'anhe',tip:chars[A.v]+chars[B.v]+'暗合'});}
  for(let x=0;x<cs.length;x++)for(let y=x+1;y<cs.length;y++){const A=cs[x],B=cs[y];
    // 寅丑已經計暗合，唔再計連續
    if(((B.v-A.v+n)%n===1||(A.v-B.v+n)%n===1)&&!(k&&!CALC_T.noAnhe&&inMap(ANHE,chars[A.v],chars[B.v]))){const hui=k&&!CALC_T.noBanhui&&SANHUI.find(([g])=>g.includes(chars[A.v])&&g.includes(chars[B.v]));out.push(hui?{a:A.i,b:B.i,t:'banhui',tip:chars[A.v]+chars[B.v]+'半會'+hui[1]+'方'}:{a:A.i,b:B.i,t:'lian',tip:'連續 '+chars[A.v]+chars[B.v]});}}
  // 招感出嚟嘅字只同招佢出嚟嗰兩個字粘連：夾 → 連續，招合 → 合
  (virt||[]).forEach((z,vi)=>z.src.filter(ci=>Number.isInteger(ci)&&cols[ci]).forEach(ci=>{const t=z.kind==='jia'?'lian':z.kind==='gong'?'banhe':'he';
    out.push({a:ci,vx:z.pos,vi,vc:z.c,vname:`招感${z.c}（${z.tag}）`,t,gong:z.kind==='gong',tip:`${t==='he'?'合':'連續'} 招感${z.c}（${z.tag}）· ${cols[ci].h}${k?'支':'干'}${cols[ci].gz[k]}`});}));
  // 三合局（申子辰、亥卯未、寅午戌、巳酉丑）三個字齊：唔再計半合，三個字兩兩相連（每條半個箭咀），即係每個字合共一個箭咀
  if(k)for(const [g,e] of SANHE){const at=c=>cs.filter(x=>chars[x.v]===c);if(![...g].every(c=>at(c).length))continue;
    for(let j=out.length-1;j>=0;j--){const l=out[j];if(l.t==='banhe'&&l.vx==null&&g.includes(chars[cs.find(x=>x.i===l.a).v])&&g.includes(chars[cs.find(x=>x.i===l.b).v]))out.splice(j,1);}
    [[0,1],[1,2],[0,2]].forEach(([p,q])=>{for(const A of at(g[p]))for(const B of at(g[q]))out.push({a:Math.min(A.i,B.i),b:Math.max(A.i,B.i),...(CALC_T.huiOnce?(A.i<B.i?{da:at(g[q]).length,db:at(g[p]).length}:{da:at(g[p]).length,db:at(g[q]).length}):{}),t:'sanhe',tip:`${g}三合${e}局（${g[p]}${g[q]}）`});});}
  // 三會方（亥子丑、寅卯辰、巳午未、申酉戌）三個字齊：三會強過三合（第5堂），唔再計佢哋之間嘅連續、暗合，三個字兩兩相連，每對 AW.sanhui
  if(k&&!CALC_T.noHui)for(const [g,e] of SANHUI){const at=c=>cs.filter(x=>chars[x.v]===c);if(![...g].every(c=>at(c).length))continue;
    for(let j=out.length-1;j>=0;j--){const l=out[j];if((l.t==='lian'||l.t==='banhui'||l.t==='anhe'||l.t==='anhe2')&&l.vx==null&&g.includes(chars[cs.find(x=>x.i===l.a).v])&&g.includes(chars[cs.find(x=>x.i===l.b).v]))out.splice(j,1);}
    [[0,1],[1,2],[0,2]].forEach(([p,q])=>{for(const A of at(g[p]))for(const B of at(g[q]))out.push({a:Math.min(A.i,B.i),b:Math.max(A.i,B.i),...(CALC_T.huiOnce?(A.i<B.i?{da:at(g[q]).length,db:at(g[p]).length}:{da:at(g[p]).length,db:at(g[q]).length}):{}),t:'sanhui',tip:`${g}三會${e}方（${g[p]}${g[q]}）`});});}
  // 箭咀權重（AW）：預設伏吟、合一個；連續、半合、招感字粘連半個；三合局每個字一個（每個字有兩對，每對一半）
  out.forEach(l=>l.w=l.vx!=null?(l.gong?AW.gong:AW.zg):l.t==='sanhe'?AW.sanhe/2:AW[l.t]??1);
  // 試驗選項（主人 11月23日，預設閂）：天干同地支藏干五合（例如己亥：己合亥藏甲）當輕微粘連（每條 0.5）。zangHe＝只計同一條柱；zangHeX＝跨柱都計；zangHeBq＝只計地支本氣
  // 老師：第37堂 34:25 隱藏天干「合嘅傾向好細」、第6堂 28:36 盲派唔重視藏干；呢個選項淨係畀大家用命例試
  if(VIEW.zangHe){const L=[ccK(cols0,0),ccK(cols0,1)],ok=c=>c&&c.gz&&!c.sha;
    L[0].forEach((A,i)=>{if(!ok(A))return;const p=GAN[(gi(A.gz[0])+5)%10];L[1].forEach((B,j)=>{if(!ok(B)||(!VIEW.zangHeX&&i!==j))return;
      const hs=VIEW.zangHeBq?HIDE[B.gz[1]][0]:HIDE[B.gz[1]];if(!hs.includes(p))return;
      const tip=`${A.gz[0]}合${B.gz[1]}藏${p}（天干藏干暗合${i===j?'，同柱':''}）`;
      out.push(k?{a:j,b:null,t:'zh',w:0.5,hz:{c:A.gz[0],i},tip}:{a:i,b:null,t:'zh',w:0.5,hz:{c:p,j},tip});});});}
  // v7 自刑（Tom 11月11日）：辰辰、午午、酉酉、亥亥唔可以自己刑開自己，但呢對伏吟嘅粘連力度減半
  if(k&&CALC_T.zxWeak)out.forEach(l=>{if(l.t==='fu'&&l.zx){l.w*=0.5;l.tip+='（自刑，粘連力度減半）';}});
  // v12 試驗：元運未填實都照計粘連，但力度減半（第38堂 46:11、第44堂 2:56、第39堂 9:08）
  if(CALC_T.yuanHalf)out.forEach(l=>{if((cols[l.a]&&cols[l.a].yWeak)||(l.b!=null&&cols[l.b]&&cols[l.b].yWeak)){l.w*=0.5;l.tip+='（元運未填實，力度減半）';}});
  // v6（同學答案 2C）：三合局、三會方有重複字（例如一亥一子兩丑）只當一組：每個字對另外兩種字各計一次，唔會因為對方有兩個就計兩次；重複字之間嘅伏吟照計，所以係「一組特別緊密嘅會局」
  if(CALC_T.huiOnce)out.forEach(l=>{if(l.da){l.wa=l.w/l.da;l.wb=l.w/l.db;}});
  // v6（同學答案 1A）：招感出嚟嘅字被大運、流年、流月、流日嘅實字填實，同嗰個實字係同一個字：招感字嗰條粘連唔再另外計（實字自己嘅粘連照計，填實照加力）
  if(CALC_T.tianOne)out.forEach(l=>{if(l.vx!=null&&cols.some(c=>c.gz&&c.dyn&&!c.yuan&&c.gz[k]===l.vc)){l.wa=0;l.tip+='（已被實字填實，同一個字，來源字嗰邊唔再另計）';}});
  // 🤖 三合局／三會方三個字齊：中間嗰個字（子午卯酉）受力最大，兩邊嘅字粘連力減半（第12堂 21:47、第28堂）。每條粘連喺兩邊各自計：中間字照計，兩邊字 ×0.5
  if(k&&!CALC_T.noMid)out.forEach(l=>{if(l.t!=='sanhe'&&l.t!=='sanhui')return;const ca=cols[l.a].gz[1],cb=cols[l.b].gz[1],G=(l.t==='sanhe'?SANHE:SANHUI).find(([g])=>g.includes(ca)&&g.includes(cb));if(!G)return;
    const mid=G[0][1],wa0=l.wa??l.w,wb0=l.wb??l.w;l.wa=ca===mid?wa0:wa0/2;l.wb=cb===mid?wb0:wb0/2;});
  return out;
}
// 七殺激活：冇粘連嘅七殺破除該字粘連；七殺本身再被激活就多一級
// 天干：七殺激活；地支：沖、害、刑激活（自刑 v5 起計，見 activation）

const BR_ACT={};[[CHONG,'沖'],[CHUAN,'害'],[['寅巳','巳申','申寅','丑戌','戌未','未丑','子卯'],'刑']].forEach(([l,n])=>l.forEach(p=>{(BR_ACT[p[0]]=BR_ACT[p[0]]||{})[p[1]]=n;(BR_ACT[p[1]]=BR_ACT[p[1]]||{})[p[0]]=n;}));

const ZIXING=[4,6,9,11];// 辰午酉亥

function killers(k,v){if(!k)return [(v+6)%10];return Object.keys(BR_ACT[ZHI[v]]||{}).map(c=>zi(c));}

const actName=(k,v,w)=>k?BR_ACT[ZHI[v]][ZHI[w]]:'七殺';
// 招感殺星（Q6）：天干有粘連，而盤上冇佢嘅七殺，就自動招一個七殺。all（顯示選項「招殺星計全部柱」，預設開）＝盤上顯示緊嘅所有柱都計；閂咗就只計原局四柱
// 殺星由最右邊（流日右邊）向左行去招佢嗰個字。天干：途中有字五合佢＝「合住」，有佢嘅七殺＝「擋走」；地支：只計「沖走」，招感嚟嘅地支唔怕被合（第86堂）。
// path 由右至左列出途中所有可能阻住佢嘅字，喺 activation 用 shaBlk 逐個睇擋唔擋得住

function shaCalc(cols,links,K=0,all=true){cols=ccK(cols,K);
  const NAT=['時柱','日柱','月柱','年柱'],natal=cols.map((c,i)=>i).filter(i=>cols[i].gz&&!cols[i].sha&&(all||NAT.includes(cols[i].h)));
  const idx=c=>K?zi(c.gz[1]):gi(c.gz[0]),ns=natal.map(i=>idx(cols[i]));
  const chained=i=>links.some(l=>l.a===i||l.b===i),out={};
  natal.forEach(i=>{const v=idx(cols[i]),k=K?(v+6)%12:(v+6)%10;
    if((K?killers(1,v):[k]).some(x=>ns.includes(x))||!chained(i))return;
    const hw=K?(CALC_T.zhe?(13-k)%12:-1):(k+5)%10,kw=K?(k+6)%12:(k+6)%10;
    const path=[];for(let j=cols.length-1;j>i;j--){const c=cols[j];if(!c.gz)continue;const w=idx(c);
      if(w===hw)path.push({t:'合住',j});else if(w===kw)path.push({t:K?'沖走':'擋走',j});}
    (out[k]=out[k]||{c:(K?ZHI:GAN)[k],v:k,kc:kw,callers:[]}).callers.push({i,path,st:null,pass:[]});});
  return Object.values(out);}
// 途中嘅字擋唔擋得住（第20、46、58、81、98堂）：粘連 × 啟動四種狀態
//   有粘連、未啟動＝黐住，擋唔到；有粘連、已啟動＝啟動，擋得到；冇粘連、未啟動＝自由，擋得到；冇粘連、已啟動＝被剋住，擋唔到
// 合住（天干）：已啟動嘅字合唔住；殺星自己嘅七殺喺盤（啟動或者自由）就會剋開個合，殺星照入（第98堂：先黏合、後破開）
// CALC_T：測試用（用命例比較每條改動嘅效果），正常永遠係空

const CALC_T={};

const blkState=(ch,on)=>ch?(on?'啟動':'黐住'):(on?'被剋住':'自由');

function shaBlkF(vals,chained,all){
  const free=v=>vals.some((x,j)=>x===v&&(chained.has(j)===(all[j][0]>0)));
  return (b,kc)=>{const on=all[b.j][0]>0;if(CALC_T.oldBlk||!VIEW.newBlk)return !on;if(b.t==='合住')return !on&&(CALC_T.noFree||!free(kc));return chained.has(b.j)===on;};}
// 招感字（virt）都計：佢有粘連（同來源字），所以未被啟動之前唔會啟動其他字；被啟動之後就可以（Z5）
// opt.route（顯示選項「外圍柱入局要經年干」，第53、56、57堂）：天干由大運流年等外圍柱嘅七殺去啟動原局字，要行過中間嘅柱，途中合住或者擋走就啟動唔到（判斷同招殺星一樣）

function activation(cols,k,links,virt=[],sha=[],opt={}){cols=ccK(cols,k);
  const chars=k?ZHI:GAN,N=cols.length,lbl0=c=>c.aux?c.h:c.dyn?c.h.replace('大運','運'):c.h[0];
  const vals=[...cols.map(c=>c.gz?chars.indexOf(c.gz[k]):-1),...virt.map(z=>chars.indexOf(z.c))];
  const lbl=j=>j<N?lbl0(cols[j]):'招感';
  const chained=new Set();links.forEach(l=>{chained.add(l.a);if(l.b!=null)chained.add(l.b);if(l.vi!=null)chained.add(N+l.vi);});
  virt.forEach((_,vi)=>chained.add(N+vi));
  const route=!k&&opt.route;let prev=vals.map(()=>[0,'']),blkP=shaBlkF(vals,chained,prev);
  const outer=c=>c&&(c.dyn||c.yuan)&&!c.sha,inner=c=>c&&!c.dyn&&!c.yuan&&!c.aux;
  const routeBlk=(i,j)=>{for(let m=j-1;m>i;m--){if(!cols[m].gz||vals[m]<0)continue;const t=vals[m]===(vals[j]+5)%10?'合住':vals[m]===(vals[j]+6)%10?'擋走':null;
    if(t&&blkP({t,j:m},(vals[j]+6)%10))return {t,j:m};}return null;};
  // 招感殺星：途中阻擋字擋唔住（或者冇阻擋），就啟動招佢嗰個字（殺星本身冇粘連，算一層）；反覆計到穩定
  let seed={},memo=new Map(),loopC=[];
  // 同一個字（例如甲）喺同一條啟動鏈入面只可以出現一次，唔會繞住七殺圈兜（Q3）；seen 記低鏈入面已經有嘅字，最多追 6 層，同一輪入面記住計過嘅結果
  // 兜返轉頭嘅字（本身又已經啟動）記低，畫面標「全盤連鎖」；同一層數，地支優先用沖（第16堂：地支啟動用沖）
  const lvl=(i,seen)=>{const key=i+'|'+[...seen].sort((a,b)=>a-b).join(',');if(memo.has(key))return memo.get(key);let best=seed[i]||[0,'',-1];if(seen.size>=6)return best;
    for(let j=0;j<vals.length;j++){
      // v5 自刑（第16堂 54:33）：辰辰、午午、酉酉、亥亥伏吟粘連之餘亦係刑，自己做功分開自己（力度：沖 > 刑 > 害）；當刑啟動一層，唔使對方先啟動
      if(k&&CALC_T.zixing&&j!==i&&j<N&&vals[j]>=0&&vals[j]===vals[i]&&ZIXING.includes(vals[i])){if(best[0]<1)best=[1,`刑${lbl(j)}支${chars[vals[j]]}（自刑）`,j];continue;}
      // v13 試驗：地支見沖就當沖開，唔使等沖佢嗰個字先啟動（第59堂 32:01、第49堂 40:47；沖係雙向）；刑、害照舊要行啟動鏈
      if(k&&CALC_T.zhiChong&&j!==i&&j<N&&vals[j]>=0&&vals[j]===(vals[i]+6)%12){if(best[0]<1)best=[1,`沖${lbl(j)}支${chars[vals[j]]}（見沖就開）`,j];continue;}
      if(j===i||vals[j]<0||!killers(k,vals[i]).includes(vals[j]))continue;if(CALC_T.yuanNoAct&&j<N&&cols[j].yuan)continue;if(vals[j]===vals[i]||seen.has(vals[j])){loopC.push(j);continue;}
      if(route&&i<N&&j<N&&j>i&&outer(cols[j])&&inner(cols[i])&&routeBlk(i,j))continue;
      let [n,why]=lvl(j,new Set([...seen,vals[i]]));if(CALC_T.zixing&&!CALC_T.zixingProp&&n===1&&/^刑.*（自刑）$/.test(why||''))n=0;if(chained.has(j)&&n===0)continue;const t=actName(k,vals[i],vals[j]);
      if(n+1>best[0]||(k&&n+1===best[0]&&t==='沖'&&!/^沖/.test(best[1])))best=[n+1,`${t}${lbl(j)}${k?'支':'干'}${chars[vals[j]]}${why?'（'+why+'）':''}`,j];}
    memo.set(key,best);return best;};
  let all;
  for(let r=0;r<8;r++){memo=new Map();loopC=[];all=vals.map((v,i)=>v<0?[0,'',-1]:lvl(i,new Set()));
    const B=shaBlkF(vals,chained,all),ns={};sha.forEach(sh=>sh.callers.forEach(cl=>{if(!cl.path.some(b=>B(b,sh.kc)))ns[cl.i]=[1,`招感${k?'沖星':'殺星'}${sh.c}`,-1];}));
    const same=JSON.stringify(ns)===JSON.stringify(seed)&&(!route||JSON.stringify(all.map(a=>a[0]))===JSON.stringify(prev.map(a=>a[0])));
    seed=ns;prev=all;blkP=shaBlkF(vals,chained,prev);if(same)break;}
  const act=all.slice(0,N),vact=all.slice(N),B=shaBlkF(vals,chained,all);
  // 殺星顯示用：第一個（由右數）擋得住嘅字就係佢被合住／擋走嘅原因；擋唔住嘅記做「行過」
  sha.forEach(sh=>sh.callers.forEach(cl=>{cl.st=null;cl.pass=[];for(const b of cl.path){if(!B(b,sh.kc))cl.pass.push(b);else{cl.st=b;break;}}}));
  const brk=i=>act[i][0]>0;
  links.forEach(l=>{l.broken=brk(l.a)||(l.b!=null&&brk(l.b))||(l.vi!=null&&vact[l.vi][0]>0);});
  act.blk=B;act.state=j=>blkState(chained.has(j),all[j][0]>0);act.chained=chained;
  act.vact=vact;act.loop=[...new Set(loopC.filter(j=>all[j][0]>0).map(j=>chars[vals[j]]))];return act;
}
// 做功計算（選項，每次剔扣分）：先睇日主，再逐個睇原局四柱另外 7 個字（年干、月干、時干、年支、月支、日支、時支），每個字寫埋十神代表乜（六親、宮位）。
// 天干：有冇粘連 → 佢嘅七殺喺唔喺盤、啟動未；盤上冇就睇招唔招得到（右邊有冇字合住／擋走）→ 再睇七殺嘅七殺，到字重複、七殺冇粘連或者 6 層為止。
// 地支：有冇粘連 → 沖、害、刑佢嘅字喺唔喺盤、啟動未（包括招感字同招殺星），只睇一層，再寫盤上計出嚟嘅啟動鏈。
// 最後用盤上嘅計法（啟動、做功 W1）寫呢個位做唔做到功；做唔到就寫原因同粘連條數。最尾列出原局四柱招感出嚟嘅字。
// 十神意思（盲派常用講法，男女命唔同嘅分開寫）

function xjEngine(cc,k,nat,sha){
  const ZG=zhaogan(cc.map(c=>({gz:c.gz,hOff:c.hOff,dyn:!!c.dyn,lbl:c.aux?c.h:c.dyn?c.h.replace('大運','運'):c.h[0]}))),V=k?ZG.br:ZG.st;
  const links=chains(cc,k,V),act=activation(cc,k,links,V,shaCalc(cc,links,k,VIEW.shaAll),{route:VIEW.route});
  const lock=cc.map((c,i)=>links.filter(l=>l.a===i||l.b===i).reduce((t,l)=>t+lwOf(l,i),0)),st=x=>gi(k?HIDE[x.gz[1]][0]:x.gz[0]);
  // 選項「要做功連招感財星、被合」（VIEW.ysWork，預設閂，主人 11月24日）：偏財係招感出嚟嘅字（夾拱、招合）都算有粘連要做功；天干自己被合住都要做功（第65堂 張大千 癸亥戊寅天合地合、第68堂 伯娘兩庚夾乙、第45堂 商會會長兩辛夾丙）
  // 冇粘連被剋（直沖）唔當做到功（第1條）；ws[i]：null＝唔使做功、'ok'＝做到功、'no'＝做唔到功（包括直沖）
  let ok=0,no=0;const ws={};const ysW=VIEW.ysWork,vc=x=>gi(k?HIDE[x][0]:x);nat.forEach(i=>{const pc=(st(cc[i])+4)%10;if(!cc.some((x,j)=>j!==i&&x.gz&&st(x)===pc&&lock[j]>0)&&!V.some(z=>fmOK(cc,z)&&vc(z.c)===pc)&&!(ysW&&(V.some(z=>z&&z.c&&vc(z.c)===pc)||(!k&&links.some(l=>l.t==='he'&&l.b!=null&&(l.a===i||l.b===i)))))){if(act[i][0]>0&&!(lock[i]>0)){no++;ws[i]='no';}return;}if(act[i][0]>0&&lock[i]>0){ok++;ws[i]='ok';}else{no++;ws[i]='no';}});
  return [ok,no,V,act,lock,ws];}
// 第 ③ 步一定連招感殺星計（唔理顯示選項有冇剔）：殺星入唔入得到本身就係睇招唔招得到（11月12日；冇計招殺星嘅話日主一要做功就一定判做唔到）
// 元神斷滅三步（第63、66、68、86、92、96、98堂）：① 日主夾得實（日主粘連 ≥ 門檻，v1、v2 係 2，v3 係 2.5）② 日主要做功（偏財有粘連）③ 殺星入唔到（做唔到功）

const JIAZI60=Array.from({length:60},(_,i)=>GAN[i%10]+ZHI[i%12]);
// 小運由時柱起：外國時區嘅大運係用北京時間嗰個時刻計，小運要推返去當地時柱

const VIEW={fuMing:false,zangHe:false,zangHeX:false,zangHeBq:false,colOff:{},jinMode:'both',adjDyP:false,adjDyN:false,adjLnP:false,adjLnN:false,adjMoN:false,moJin:true,moJinCalc:true,lnJinG:true,lnJinGCalc:true,lnJinGM:'dz',yuanTrig:true,lnJin:false,lnJinCalc:true,dyJin:false,dyJinCalc:true,route:false,newBlk:false,prevMoCalc:false,jinqiCalc:true,xiaoCalc:true,virt:true,dyn:false,dynZg:true,only4:false,yuan:true,aux:false,ming:false,yuanCalc:true,auxCalc:false,zgMerge:false,lianSplit:false,core:false,noDyn:false,noMD:false,noD:false,xiao:false,mingLeft:false,mgQi:true,prevMo:false,sha:null,shaAll:true,tkAll:false,jinqi:false,muku:false,ssTag:true,noMidL:true,ganTop:true,wkMark:true,work:false,arNum:false,natL:true,cInfo:true,hr:false,hrCalc:true,sw:null,swm:'s1',fillSplit:false,natGong:false,capMode:false,ysWork:false};
// 分享連結帶埋顯示選項（v=鍵.值,鍵.值，淨係寫同預設唔同嘅），打開連結嘅人見到同一個樣
// 管理員專用、會員級別限定、會扣分嘅選項（做功、招感殺星、最強五行）唔帶

const LIUCHONG=['子午','丑未','寅申','卯酉','辰戌','巳亥'];
// 天剋地沖：天干同陰陽相剋（七殺）而且地支六沖；VIEW.tkAll 開就同盤上顯示緊嘅所有柱比，閂就只同原局四柱比

function lnJinG(so){if(VIEW.lnJinGM==='hai'){const e=Solar.fromYmdHms(so.getYear(),so.getMonth(),so.getDay(),23,59,59),z=e.getLunar().getMonthInGanZhiExact()[1],d='亥子丑'.includes(z)?1:'寅卯'.includes(z)?-1:0;
    if(!d)return null;const y=gzYear(e)+d;return {gz:JIAZI60[((y-4)%60+60)%60],Y:y,d,hai:true};}
  const m=so.getMonth();if(m>2&&m<12)return null;const Y=gzYear(Solar.fromYmdHms(so.getYear(),m,so.getDay(),23,59,59));let dz=LNJG_DZ.get(Y);
  if(!dz){dz=lichun(Y+1).next(-1).getLunar().getPrevQi(false).getSolar().next(-1).getLunar().getPrevQi(false).getSolar();LNJG_DZ.set(Y,dz);}
  if(so.toYmd()<dz.toYmd())return null;
  const nx=JIAZI60[((Y+1-4)%60+60)%60],en=dz.next((gi(nx[0])-gi(dz.getLunar().getDayInGanZhi()[0])+10)%10);
  return en.toYmd()<=so.toYmd()?{gz:nx,en,Y:Y+1}:null;}
// 流年進氣：月支寅卯＝年頭兩個月，加上一年；子丑＝年尾兩個月，加下一年

const ccK=(cc,k)=>cc.some(c=>c.hOff&&c.hOff[k])?cc.map(c=>c.hOff&&c.hOff[k]?{...c,gz:null}:c):cc;

root.MP = { xjEngine, zhaogan, chains, activation, VIEW, CALC_T, AW, HIDE };
if (typeof module !== 'undefined') module.exports = root.MP;
})(typeof window !== 'undefined' ? window : globalThis);
