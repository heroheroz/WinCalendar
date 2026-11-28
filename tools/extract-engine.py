#!/usr/bin/env python3
"""由 blind8 index.html 抽出盲派做功計法（xjEngine 同佢用到嘅所有函數、常數），寫去 engine.js。
用法：python3 tools/extract-engine.py /path/to/blind8/index.html
blind8 改咗計法之後重新行一次，兩個 app 嘅做功就會一致。"""
import re, sys
src = open(sys.argv[1], encoding='utf-8').read()
js = max(re.findall(r'<script>(.*?)</script>', src, re.S), key=len)
defs = {}
for m in re.finditer(r'^(?:async\s+)?function\s+(\w+)\s*\(|^(?:const|let|var)\s+(\w+)\s*=', js, re.M):
    defs.setdefault(m.group(1) or m.group(2), m.start())
starts = sorted(defs.items(), key=lambda x: x[1])
spans = {n: (st, starts[i + 1][1] if i + 1 < len(starts) else len(js)) for i, (n, st) in enumerate(starts)}
seen, stack, ident = set(), ['xjEngine', 'ccK'], re.compile(r'\b([A-Za-z_$][\w$]*)\b')
while stack:
    n = stack.pop()
    if n in seen or n not in spans: continue
    seen.add(n)
    for t in set(ident.findall(js[spans[n][0]:spans[n][1]])):
        if t in spans and t not in seen: stack.append(t)
seen -= {'muku', 'MUKU'}
code = '\n'.join(js[spans[n][0]:spans[n][1]] for n in sorted(seen, key=lambda n: spans[n][0]))
hdr = """// 盲派做功計法（招感、粘連、啟動、做功）—— 由 blind8（heroheroz/blind8 index.html）自動抽出，唔好手改；
// 要更新就喺 blind8 改好，再用 tools/extract-engine.py 重新抽。顯示選項（VIEW）用 blind8 預設值。
(function (root) {
const Solar = root.Solar || (typeof require !== 'undefined' ? require('./lunar-1.7.7.js').Solar : null);
"""
ftr = """
root.MP = { xjEngine, zhaogan, chains, activation, VIEW, CALC_T, AW, HIDE };
if (typeof module !== 'undefined') module.exports = root.MP;
})(typeof window !== 'undefined' ? window : globalThis);
"""
open('engine.js', 'w', encoding='utf-8').write(hdr + code + ftr)
print('engine.js', len(hdr + code + ftr), 'chars,', len(seen), 'definitions')
