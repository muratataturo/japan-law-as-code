# 健康保険の切り替えと、介護保険料・児童手当の開始月

[相談で試す](https://muratataturo.github.io/japan-law-as-code/#ask)ときに、氏名、住所、被保険者番号は不要です。以下は2026年12月18日を基準に、制度が定める日を計算する例です。過去の取扱い、休庁日、遡及、特例、将来の改正は窓口で確認してください。

<p><img src="screenshots/household-care.png" width="246" alt="65歳に達した3月だけを強調した年度表"> <img src="screenshots/household-switch.png" width="215" alt="国保を使える最終日と職場の保険で受診する開始日"> <img src="screenshots/household-leap.png" width="246" alt="うるう日に任意継続を始めた人の2年の満了と資格喪失"></p>

## 何月分からか、いつ受診できるか

| 相談で聞く例 | 条件が確認できたときの例 | 照合した資料 |
| --- | --- | --- |
| 1961年4月1日生まれ。65歳の介護保険料は何月分から？ | 同じ市区町村で資格が続く場合、65歳に達するのは2026年3月31日。最初の年度は3月の1か月分。納付書の発送や年金からの天引きは別に確認 | [高島市](https://www.city.takashima.lg.jp/soshiki/kenkofukushibu/chojukaigoka/1/1/1444.html)、[さいたま市](https://www.city.saitama.lg.jp/002/003/003/001/001/p117539.html) |
| 就職で社保の資格取得日は2026年4月1日。国保はいつまで使える？ | 職場の健康保険で加入日から給付を受けられるなら、国保で受診するのは3月31日まで。国保法8条の翌日は4月2日。56条の給付制限も確認 | [波佐見町の問13](https://www.town.hasami.lg.jp/kiji0031242/index.html)、[横浜市の返還手続](https://www.city.yokohama.lg.jp/kurashi/koseki-zei-hoken/kokuho/sonota4/henkan.html) |
| 会社の健康保険の扶養から外れたら国保にはいつから加入？ | 扶養削除日と加入先を確認。4月1日午前0時に前の資格を失い、同日から住所地の市町村国保へ入るなら4月14日が届出の14日目 | [中野区](https://www.city.tokyo-nakano.lg.jp/kurashi/hoken/tetsuduki/kanyu.html) |

> 任意継続の資格取得日は2024年4月1日。2年満了で資格喪失日はいつ？国保の届出もいつまで？

途中で再就職などがなければ、満了は2026年3月31日で喪失日は4月1日です。喪失日の通知と次の加入先を確認してから「通知と一致する資格喪失日を使う」を選べます。受理された申出でやめるときは、申出の受理日を別に聞きます。再就職で健康保険に加入するときは資格取得日が必要です。[協会けんぽの案内](https://www.kyoukaikenpo.or.jp/faq/voluntary_continuation/009/)と[岩手支部の3月受理の例](https://www.kyoukaikenpo.or.jp/shibu/iwate/public_relations/013/)で確認できます。

## 児童手当で増額・減額される月

<p><img src="screenshots/household-raise.png" width="246" alt="出生日、翌日から15日目、受理日、増額の開始月"> <img src="screenshots/household-older.png" width="246" alt="上の子本人への支給と下の子の順位に含むかを2行に分けて表示"></p>

> 児童手当を受給中、第2子の出生日は2026年6月30日、額改定請求の受理日は2026年7月15日。いつから増額？

- [太宰府市](https://www.city.dazaifu.lg.jp/site/navi/1700.html)と[文京区](https://www.city.bunkyo.lg.jp/b022/p001470.html)の案内を参照しています。通常の増額請求で、6月30日の翌日から15日目の7月15日までに受理されれば7月分から、7月16日の受理なら原則8月分からです。受理日が分からなければ、まず15日目を確認できます。実際の振込日や初回の入金額とは分けて表示します。
- 上の子が就職しても、年齢に応じて世話と生計費の負担を確認します。2004年4月2日生まれなら、2026年4月分では本人分の支給年齢を超えています。必要な条件を満たすときは、下の子の順位に2027年3月分まで含められます。画面上の18歳年度末は現行の年齢区分を確認するためのもので、当時の支給実績や当時の制度を表しません。[萩市の確認書と条件](https://www.city.hagi.lg.jp/soshiki/35/h69692.html)を参照してください。
- 自立に伴う減額の有無と事由の発生日を支給元で確認してから、原則としてその翌月分を表示します。就職日や届出日だけでは減額を確定できません。[静岡市の案内](https://www.city.shizuoka.lg.jp/s2873/s009123.html)も確認してください。

## 再現する

[7件の規則](../src/rules/households.ts)から参照する条文は「根拠条文」で、分岐、入力値と計算結果は「判定の詳細・ログを見る」で確かめられます。複合相談の記録には、別の計算から取り込んだ日付の出所も残ります。

- [カレンダーを独立に数えた検査](../checks/households.ts)とエンジンの共通検査を合わせて724,504件。日付の境界・条件の保留・未回答・不正入力を含みます。対象は実装した条件に限られます。
- [自然文の回帰検査](../test/households.test.ts)は対象内44文、似た対象外44文と表記の変更を検査します。すべて開発用です。
- [ブラウザ検査](../e2e/households.spec.ts)で8通りを再現します。`node --test test/households.test.ts` と `npm run e2e -- e2e/households.spec.ts` を実行できます。環境とビルド手順は[リポジトリの案内](../README.md)を参照してください。
- [出典の再照合と限界](../data/recheck-households-2026-12-23.md)で公式ページの変化を記録しました。
