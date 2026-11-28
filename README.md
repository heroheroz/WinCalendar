# 盲派萬年曆日記（WinCalendar）

萬年曆（節月／西曆月，五行顏色），每日記低發生咗咩事（大凶 −2 至大吉 +2，加類別），再統計邊啲天干、地支、十神、刑沖合害伏吟對自己好定唔好，並估未來日子。

- 用返 blind8 個 Supabase project 同帳號：表 `diary_profiles`、`diary_events`（RLS 只准本人讀寫）。
- 「同步去八字網站命例」會喺 blind8 `cases` 建立／更新一個私人命例，事件寫入 `input.events`（帶 `dz` 標記，唔郁八字網站手動加嘅事件）。
- 未登入都用得，資料存瀏覽器；登入後可以上傳。
- 計法喺 `core.js`（純函數），曆法用 lunar-javascript 1.7.7。
