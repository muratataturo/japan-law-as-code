# 就学と看護休暇を同じ生年月日で確認する

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)で「ほかの質問例を見る」から「就学と看護休暇」を選べます。

> 2017年4月2日生まれ。小学校の入学年度と子の看護休暇がいつまで使えるか知りたい

生年月日は仮の入力です。「同じ子の生年月日で確認する」を押すと、2件を計算し、同じ子の日付を使ったことをログに残します。年表の行を押すと、該当する条文を読めます。日付を直した場合、その日付を引き継いだ判定は未確認に戻ります。きょうだいの質問では個別に確認します。

<p>
<img src="screenshots/school-confirm.png" width="310" alt="生年月日の候補を確認する画面">
<img src="screenshots/school-result.png" width="310" alt="入学日と年齢条件の最終日から条文を開ける年表">
</p>

| 生年月日 | 小学校の始期 | 看護等休暇の年齢上限 | 中学校の始期 | 就学義務の終期 |
| --- | --- | --- | --- | --- |
| 2017年4月1日 | 2023年4月1日 | 2026年3月31日 | 2029年4月1日 | 2032年3月31日 |
| 2017年4月2日 | 2024年4月1日 | 2027年3月31日 | 2030年4月1日 | 2033年3月31日 |

[文科省の学年の説明](https://www.mext.go.jp/a_menu/shotou/shugaku/detail/1422233.htm)と学校教育法17条を基に、標準どおり小学校を修了する場合を計算します。式典の日、就学の猶予や免除は別に確認してください。[子の看護等休暇](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/nursing/)は、9歳に達した日以後の最初の3月31日が年齢の区切りです。実際に使えるかは理由や対象者、残日数も関係します。

## 複数の質問を切り分ける

| 再現する相談 | 分けて確かめる点 |
| --- | --- |
| [感染症による学級閉鎖と残日数](https://muratataturo.github.io/japan-law-as-code/#results/compound/nurse-reason) | 休業理由、養育する対象の子の人数、その年度の取得済み日数。台風だけでの休校や運動会だけの参加は対象事由に含めません |
| [有期雇用と分割取得](https://muratataturo.github.io/japan-law-as-code/#results/compound/parent-contract) | [通常の育休](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/childcare/)の契約満了の見込みと労使協定。1歳までの通常の取得回数と出生時育児休業の回数は別です |
| [通常の上限と両親での取得](https://muratataturo.github.io/japan-law-as-code/#results/compound/parent-extension) | [両親の特例](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/plus/)では子が1歳2か月に達する日と、本人の残日数の早い方。出生日から1歳到達日までの日数はうるう日も反映します |
| [申出時期と年齢の最終日](https://muratataturo.github.io/japan-law-as-code/#results/compound/parent-request) | 申出日から会社が開始日を指定できる範囲と、年齢上限を別に照合。延長できるか不明なら保留します |
| [3歳前後の時短と選択肢](https://muratataturo.github.io/japan-law-as-code/#results/compound/parent-choice) | [3歳未満の所定時間](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/shortworking/)と、3歳から就学前に事業主が用意する種類の数 |
| [在宅勤務と養育両立支援休暇](https://muratataturo.github.io/japan-law-as-code/#results/compound/parent-remote) | [柔軟な働き方](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/flexiblework/)で会社が各措置を選んだ場合の基準。月10労働日の在宅勤務等は週5日勤務に限って比較。養育両立支援休暇は年10労働日以上です |
| [残業免除・時間外労働・深夜業](https://muratataturo.github.io/japan-law-as-code/#results/compound/parent-hours) | [所定外労働の制限](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/unscheduled/)と[時間外労働の制限](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/overtimework/)の請求期間は重ねられません。[深夜業](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/midnightwork/)は22時から翌5時の制限です |
| [育休の公表と40歳の情報提供](https://muratataturo.github.io/japan-law-as-code/#results/compound/parent-company) | 公表義務の人数基準と、介護制度を従業員に知らせる時期。[年度を別に定める場合の厚労省の説明](https://www.mhlw.go.jp/content/11900000/001407488.pdf#page=16)に従い、月初開始の事業年度に対応します |
| [介護休業と短時間勤務](https://muratataturo.github.io/japan-law-as-code/#results/compound/care-work) | [介護の短時間勤務等](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/kaigo/shortworking/)は期間と回数を別々に比較。費用助成等は回数の例外があるため個別確認に戻します |

## 検査した範囲

- [115件の期待値](../src/examples/parenting.ts)を追加しました。公的資料の条件から作った事例には合成例と記載しています。厚労省や文科省が実際に判断した事案として扱いません。
- [独立に生成した1,020,942通り](../checks/parenting.ts)を比較しました。就学と通常の育休の上限は、グレゴリオ暦の400年周期を検査します。過去や将来にその日の法律が適用されるという主張はしません。
- [Leanの定理一覧](../proofs/manifest.json)に19本を追加しました。日付の上限、分割回数、時間外労働の閾値等の数学的な性質を示し、[出力](../proofs/Compare.lean)と[TypeScriptの実行結果](../scripts/proofs.ts)を有限個の入力で比較します。条文の解釈や当事者の事実関係をLeanが保証するものではありません。
- [判定の変更検査](../checks/versions-parenting-2026-12-20.json)で、直前の812件について状態・値・文章・適用範囲・基準日・引用の差を確認できます。新しい18項目はすべて誤った変更を1つずつ加え、実例が失敗することも確かめました。
- 2025年4月の看護休暇の対象拡大より前に年齢条件が終わる場合や、40歳到達日の属する年度が情報提供義務の施行前に始まる場合は保留します。事業主独自の制度や特例は勤務先と確認してください。
