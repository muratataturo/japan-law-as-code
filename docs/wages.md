# 最低賃金を検算する

比較する時給、地域と発効日、換算する賃金と時間の三つを分けています。収録基準日は2026年12月17日です。

## 地域別の公表額

[令和8年度の厚生労働省一覧表](https://www.mhlw.go.jp/content/11200000/001753406.pdf#page=1) と [過去の全国一覧](https://saiteichingin.mhlw.go.jp/table/page_list_past.html)、[現在の地域別一覧](https://saiteichingin.mhlw.go.jp/table/page_list_nationallist.html) を使います。勤務日以前に発効した最後の金額を選びます。給料日や年度名を基準にしません。

- 東京で時給1,226円と仮定すると、[9月30日](https://muratataturo.github.io/japan-law-as-code/#case/wage-tokyo-before) は基準と同額です。[10月1日](https://muratataturo.github.io/japan-law-as-code/#case/wage-tokyo) は54円下回ります。
- 秋田の令和7年度改定は[翌年3月31日](https://muratataturo.github.io/japan-law-as-code/#case/wage-akita) に発効します。沖縄の令和8年度改定は[12月2日](https://muratataturo.github.io/japan-law-as-code/#case/wage-okinawa) です。

地域別のみが適用され、比較対象が時給だけと確認済みのケースに限ります。特定最低賃金との競合、減額許可、適用する地域、派遣、算入する手当などが未確認なら「個別確認」を選びます。過去の公表額を参照しても、すべての法令・告示や個別の適用関係が当時の状態に戻るわけではありません。[最低賃金法](https://laws.e-gov.go.jp/law/334AC0000000137) 4条、6条、7条、9条、13条、14条等を確認してください。

## 時間額への換算

[厚生労働省の4設例](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/chingin/newpage_43899.html) と [最低賃金法施行規則](https://laws.e-gov.go.jp/law/334M50002000016) 1条・2条に基づく計算です。ここでは資料中の仮の最低賃金額を使い、特定の地域に割り当てません。

| 設例 | 計算方法 | 時間額 | 比較額 |
| --- | --- | ---: | ---: |
| [A](https://muratataturo.github.io/japan-law-as-code/#case/wage-conversion-a) | (220,000−40,000)×12÷(250×8) | 1,080円 | 1,000円 |
| [B](https://muratataturo.github.io/japan-law-as-code/#case/wage-conversion-b) | 6,000÷8＋(30,000−5,000)×12÷(250×8) | 900円 | 950円 |
| [C](https://muratataturo.github.io/japan-law-as-code/#case/wage-commission-c) | 168,000÷200 | 840円 | 950円 |
| [D](https://muratataturo.github.io/japan-law-as-code/#case/wage-commission-d) | 136,000÷170＋50,000÷200 | 1,050円 | 950円 |

日給と月給では毎日の所定時間が一定であるとし、月平均は年の所定時間を12で割ります。歩合給では算定期間を1か月とし、実際の総労働時間を使います。固定月給を併給する場合は所定時間で別に換算します。各額を丸めずに通分し、分母を掛けて整数で比較します。[月給が1円足りない設例](https://muratataturo.github.io/japan-law-as-code/#case/wage-conversion-below) は999と159/160円です。

## 再現

```sh
npm run wages:check
npm run wages:verify
node scripts/law.ts example wage-commission-d > d.json
node scripts/law.ts verify d.json
node scripts/matrix.ts --case=wage:1
```

- オフラインでは [保存した282件](../data/wages.json) の並びを検査し、最新改定の47組を [PDFから別に抽出した比較表](../checks/wage-2026.ts) と突き合わせます。オンラインでは二つのHTMLを再取得して再構築し、全件を比較します。元資料のURL・サイズ・ハッシュは [参照台帳](../data/references.lock.json) に残します。
- [検査](../test/wages.test.ts) はPDFの前日・当日を都道府県別に検算します。[生成テスト](../checks/scenarios.ts) では各日の1円下、同額、1円上を走査します。過去の年は判定と同じデータを使うため、走査だけでは過去の転記ミスを発見できません。
- 更新作業では `npm run wages:refresh` で一覧を再生成します。改定年度が変わると比較表と一致しなくなるため、対象期間・参照資料・抽出形式・設例・テストをまとめて見直してください。改定率を推測して補完しません。
