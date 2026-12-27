# トンネルの視界が50mなら、ライトは必要？

[Askで相談する](https://muratataturo.github.io/japan-law-as-code/#ask)　[昼の視界50m](https://muratataturo.github.io/japan-law-as-code/#logs/public/carlamp-fifty)　[夜に照明で前方50mまで明瞭](https://muratataturo.github.io/japan-law-as-code/#logs/public/carlamp-tube)

> 昼間のトンネルでライトが必要？

車種を尋ねます。普通乗用車を選ぶと、暗さ、道路の種類、視界などを必要に応じて聞き返します。昼間にトンネルを通るという情報だけで点灯の有無は決めません。自転車の場合は自転車の灯火の相談に進みます。

<p>
  <img width="31%" src="screenshots/lights-choose.png" alt="質問にない車種を選ぶ"/>
  <img width="31%" src="screenshots/lights-day.png" alt="昼間の一般道の暗い場所で視界50mなら点灯"/>
  <img width="31%" src="screenshots/lights-night.png" alt="夜のトンネルで照明により前方50mまで明瞭なら例外"/>
</p>

## 同じ50mを反対向きに比べる理由

[道路交通法52条](https://laws.e-gov.go.jp/law/335AC0000000105)と[道路交通法施行令18〜20条](https://laws.e-gov.go.jp/law/335CO0000000270)の2026年12月18日基準の規定に沿って、普通乗用車で走行する例を比較します。夜間は日没時から日出時までです。

| 前提 | 49m | 50m | 51m | 確かめる距離 |
| --- | --- | --- | --- | --- |
| 昼間の暗い一般道 | 点灯 | 点灯 | この条件の外 | [暗い場所での視界](https://muratataturo.github.io/japan-law-as-code/#laws/text/trafficOrder/19/1) |
| 夜間に照明のある一般道のトンネルを走行 | 点灯 | 例外 | 例外 | [照明で前方を明瞭に見通せる距離](https://muratataturo.github.io/japan-law-as-code/#laws/text/trafficOrder/18/1) |

高速自動車国道・自動車専用道路では、それぞれ200mで比べます。夜間の市街地に街灯があるだけでは、トンネルの例外に入りません。これらは点灯義務の範囲を示すもので、消灯を勧めるものではありません。[警察庁の教則68頁](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=68)も確認してください。車種ごとの装備基準、故障や乗合自動車の室内灯は個別の確認に委ねます。

## 動かせる比較例

相談の判定後、場面と境目の前後の値を選べます。比較例も同じTypeScriptの判定関数で計算します。比較例には別の前提を明記し、保存するログは相談で確認した値のままです。

<p>
  <img width="31%" src="screenshots/lights-park.png" alt="高速道路で停止表示器材を置いた場合の灯火"/>
  <img width="31%" src="screenshots/lights-beam.png" alt="対向車、走行用を点灯、すれ違い用を装備、光度10001cdの比較"/>
  <img width="31%" src="screenshots/lights-water.png" alt="歩行者に水がかかった後は状況を確かめる"/>
</p>

- **駐停車**　[施行令18条2項](https://muratataturo.github.io/japan-law-as-code/#laws/text/trafficOrder/18/2)の対象車では、夜間などに幅員5.5m以上の道路で非常点滅表示灯か尾灯をつけます。歩道・路側帯と車道の区別があれば車道幅を使います。基準適合の駐車灯をつけているときは例外です。一般道では照明で後方50mから明瞭に見える場合などの例外も確認します。一般道ですでに尾灯をつけている場合、点灯済みの事実だけで足りるため、未確認の例外について義務ありとは記録しません。[高速道路の故障時の表示と退避](https://www.npa.go.jp/bureau/traffic/highway/index.html)や駐停車できる場所の判断は別です。
- **対向車・前車**　対象の時間・場所で、行き違いか直後の追従で他の車両等の交通を妨げるおそれがあるかを確かめます。[施行令20条](https://muratataturo.github.io/japan-law-as-code/#laws/text/trafficOrder/20/1)の装備に対応する操作を区別します。たとえば基準に沿った走行用前照灯を点灯し、すれ違い用前照灯を備える自動車では、光度が[10,000cd](https://muratataturo.github.io/japan-law-as-code/#logs/public/lowbeam-equal)を超えると[切り替え](https://muratataturo.github.io/japan-law-as-code/#logs/public/lowbeam-switch)の規定に当たります。光度が低い場合も相手への配慮が必要です。Wやルーメンからcdは推定しません。
- **水たまり・ぬかるみ**　[道路交通法71条1号](https://muratataturo.github.io/japan-law-as-code/#laws/text/traffic/71/1)と[警察庁の教則47頁](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=47)を参照できます。徐行や泥よけは対策の例です。[すでに人に水がかかった場合](https://muratataturo.github.io/japan-law-as-code/#logs/public/mudsplash-happened)は具体的な状況の確認に進みます。違反の成立や賠償額の判定は含みません。

## 複数の質問と検証の範囲

> 年収5000万円の会社員の税金と確定申告は？昼間の暗い一般道で視界50m、普通車はライトをつける必要がある？水たまりで泥はねを防ぐには？

[4テーマの相談](https://muratataturo.github.io/japan-law-as-code/#results/compound/light-full)で給与の税額と申告、走行中の点灯、飛散防止の入力を分けて確認できます。[点灯・駐停車・減光・泥はね](https://muratataturo.github.io/japan-law-as-code/#results/compound/light-four)では、別の場面の時刻や道路を引き継ぎません。反則金や点数を聞いたときは[表の根拠](ask-traffic.md)を別に確認します。

- [82件の事例](../src/examples/lighting.ts)は架空の設定です。計算43、保留14、未入力8、不正入力17。合計[152,335通りの組み合わせ](../checks/lighting.ts)と、境目・例外・未確認事項などを意図的に誤る32変更を検査しました。
- [Lean](../proofs/JapanLaw.lean)で26定理を追加し、[照合プログラム](../scripts/proofs.ts)で140,388行を比較しました。証明するのはモデル内の条件分岐や数の関係です。法解釈、入力の真偽、文章の読み取り、UIの正しさまで保証するものではありません。
- [手作業の複合質問48件](../checks/lighting-consult.ts)で100テーマのうち409欄を照合しました。質問から読める200欄と空欄にする209欄を区別します。開発に使った質問なので未知の質問の成績には含めていません。[単体テスト](../test/lighting.test.ts)と[ブラウザテスト](../e2e/lighting.spec.ts)に訂正、単位、曖昧な否定、根拠、比較例と保存ログの分離の検査があります。
