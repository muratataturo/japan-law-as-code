# 2026年12月24日　青切符の資料と参照先の再点検

法令の基準日は2026年12月18日です。判定に使う条文と、手続を補足する資料や事例の原文は分けて保存しています。

## 根拠条文

[道路交通法](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)の66条、85条、107条の2、117条の2、117条の2の2、[同施行令](https://laws.e-gov.go.jp/law/335CO0000000270/20260901_506CO0000000248)の44条の3、45〜47条、49・50条を加えました。合計11条29項です。

道路交通法の取得に使った7月21日施行版（`335AC0000000105_20260721_508AC0000000052`）と基準日の版（`335AC0000000105_20261218_508AC0000000098`）で、採録した107条342項を改めて照合しました。[抽出した部分](selected-revisions.json)のSHA-256は両方とも `9ad97dc57b513804fe0aaffc7105f98100c809edee97c245c654eaa2c2bc0743` です。他の条項や法令全体の同一性は示しません。

## 参照資料

[裁判所の事案1](https://www.courts.go.jp/assets/hanrei/hanrei-pdf-22415.pdf#page=1)・[事案2](https://www.courts.go.jp/assets/hanrei/hanrei-pdf-22973.pdf#page=2)、[警視庁の手続の流れ](https://www.keishicho.metro.tokyo.lg.jp/kotsu/torishimari/tetsuzuki/tsukoku.html)、[警察庁の制度図](https://www.npa.go.jp/bureau/traffic/shidou/hansokutuukokuseidogaiyou.pdf#page=1)を追加しました。[判定と設例に対応する資料](references.lock.json)は365件（HTML 299、PDF 66）、直接出典のある設例は801件です。`node scripts/references.ts --extend` の再取得で、次の2ページの変更を調べました。

### 中野区「国民健康保険」の加入手続

[区の案内](https://www.city.tokyo-nakano.lg.jp/kurashi/hoken/tetsuduki/kanyu.html)は新しい指紋に更新しました。2回取得して比較したところ、末尾の類似ページに `/faq/kokuho/kokuho19.html` と `/faq/kokuho/kokuho20.html` の案内が追加されていました。その2つの要素だけを除くと旧版にバイト単位で一致します。今後の取得でここを読み飛ばす処理は設けていません。

| 対象 | バイト数 | SHA-256 |
| --- | ---: | --- |
| 旧版 | 31,393 | `6cf2e816ddb37222df89565ab1c7bb5557e15ca9e008ecbf68ed543404f918a8` |
| 更新後 | 31,880 | `547b484c1782fcfce334534a1c9b78a0b9afbe61b7e40f90b03595f2efb81e07` |

### 厚生労働省の雇用保険手続一覧

[雇用保険の手続ページ](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/koyou/koyouhoken/tetsuduki_ichiran01.html)は元の指紋を維持しました。HTMLのコメント等の配置と空白の表し方が異なります。[このURLだけに対する復元処理](../scripts/download-diff.ts)を通したバイト列が元の指紋に一致した場合に限り、通常の点検で一致として扱います。厳密比較では差を報告します。別のURLや本文の変更は[回帰テスト](../test/download-diff.test.ts)で区別します。

| 対象 | バイト数 | SHA-256 |
| --- | ---: | --- |
| 旧版と復元後 | 55,911 | `24bde80dba3d698b6585d2edb4741b56bae2d3c434db9b63b664d3bc25d6aacf` |
| 取得したHTML | 55,622 | `4392ef051a7e46de7b8c2d2d5b82fbb1151fa49f570dfacaf157fcabda16f7ab` |
