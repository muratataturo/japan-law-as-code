# この車線を走ってよいか

[Askで相談する](https://muratataturo.github.io/japan-law-as-code/#ask)　[右折専用レーンを直進した設例](https://muratataturo.github.io/japan-law-as-code/#logs/public/arrowlane-wrong)　[優先通行帯が渋滞している設例](https://muratataturo.github.io/japan-law-as-code/#logs/public/buslane-blocked)

> 年収5000万円の会社員の税金と、普通車で右折専用レーンから直進したら反則金と点数は？

[この設例を一問ずつ見る](https://muratataturo.github.io/japan-law-as-code/#results/compound/lane-trio)と、給与の税額・交差点の進み方・指定通行区分違反の表を別々に確認できます。税額は対象年、住所地、控除などの条件で変わります。道路の相談では標識等の指定、車の種類、工事や緊急車への対応の有無を確かめます。「右折専用」という表現だけで違反を確定しません。

<p>
  <img width="31%" src="screenshots/lanes-ask.png" alt="スマートフォンから質問を入力する"/>
  <img width="31%" src="screenshots/lanes-group.png" alt="複数の論点を相談のまとめから確認する"/>
  <img width="31%" src="screenshots/lanes-arrow-diagram.png" alt="指定と実際の進み方を交差点の図で確認する"/>
</p>

## よく似た三つの指定

| 現場で確認するもの | 確かめ方 | 法令と教則 |
| --- | --- | --- |
| バス優先とバス専用 | 有効な時間帯、対象車、左折等の必要や工事等の事情を確認。優先の場合、後ろから路線バス等が近づいたときの退避と、混雑して出られなくなるおそれがあるときの通行制限を区別します。通常の路線バス等専用通行帯と優先通行帯では小型特殊自動車の扱いも変わります。 | 道交法20条、20条の2、施行令10条。[教則45–46頁](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=45) |
| 交差点の進行方向別の通行区分 | 標識・標示の指定と実際の方向を照合。軽車両と特定小型原付を除き、一般原付では二段階右折が必要な交差点での左折・右折と直進を分けます。別の左端通行や右折方法の義務は残ります。 | 道交法34条5項、35条1項。[教則57頁](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=57) |
| 牽引する車の本線車道 | 牽引する側とされる側の構造・装置、牽引される車の車両総重量、道路と区間、別の指定の有無を順に確認。高速自動車国道で特別な指定がないときは第一通行帯。自動車専用道路では標識等で指定された区間を区別します。 | 道交法75条の8の2、51条の4第1項。[教則74頁](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=74) |

[バス優先と反則金](https://muratataturo.github.io/japan-law-as-code/#results/compound/lane-priority)　[バス専用と通行帯違反](https://muratataturo.github.io/japan-law-as-code/#results/compound/lane-only)　[二段階右折の交差点の左折](https://muratataturo.github.io/japan-law-as-code/#results/compound/lane-turn)

## 750kgと751kgを試す

車両総重量が**750kgちょうど**ならこの特則の重さの要件を満たしません。[751kgの例](https://muratataturo.github.io/japan-law-as-code/#results/compound/lane-marked)では、装置の条件も満たすと、道路や通行区分の指定を確認する段階に進みます。荷物だけの重さや牽引する車の重量は使いません。

[最低速度に達していない自動車を追い越す設例](https://muratataturo.github.io/japan-law-as-code/#results/compound/lane-slow)では、直近の右側の通行帯を使う例外を確認します。単に自分より遅いだけでは判断できません。追越し禁止や安全確認は別に必要です。

<p>
  <img width="36%" src="screenshots/lanes-bus-diagram.png" alt="バス優先と専用の違いを試す"/>
  <img width="36%" src="screenshots/lanes-tow-750.png" alt="750kgに変更して通行帯の条件が不要になることを確かめる"/>
</p>

図の中の選択を変えても、元の相談の回答や保存する判定ログは変わりません。図は条件を比べるための模式図です。現地の標識、補助標識、路面標示を確認し、無理な進路変更をしないでください。


## 反則金表と基礎点数表の見方

[3種類を一度に調べる](https://muratataturo.github.io/japan-law-as-code/#results/compound/lane-full)　[同じ行為に関する合算を保留する例](https://muratataturo.github.io/japan-law-as-code/#results/compound/lane-joint)

通常の単独違反として各種別に該当し、反則制度の対象となる場合です。金額は円単位、点数は各行の対象車についての基礎点数です。横線はこの欄で計算しない組合せです。

| 違反種別 | 普通車 | 大型車 | 二輪車 | 小型特殊車 | 一般原付 | 自転車 | 基礎点数 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [指定通行区分違反](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f18-12/car) | 6,000 | 7,000 | 6,000 | 5,000 | 5,000 | — | [1点](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/p1-11-17) |
| [路線バス等優先通行帯違反](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f18-3/car) | 6,000 | 7,000 | 6,000 | 5,000 | — | — | [1点](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/p1-11-4) |
| [牽引自動車本線車道通行帯違反](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f18-38/car) | 6,000 | 7,000 | — | — | — | — | [1点](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/p1-11-51) |

[施行令の別表第六・第二](https://laws.e-gov.go.jp/law/335CO0000000270)、警視庁の[反則金一覧表](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html)と[点数一覧表](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/gyosei/seido/tensu.html)を参照します。[道路交通法](https://laws.e-gov.go.jp/law/335AC0000000105)120条1項3号の罰金の上限は5万円で、過失の場合は3項も確認します。反則金と刑事罰は区別し、同一行為、事故、酒気帯び等や実際の処分について金額・点数を単純に足しません。基準日は2026年12月18日です。

## 検査の範囲

- [通行方法](../src/rules/lanes.ts)と[反則金・基礎点数](../src/rules/offences.ts)の計6ルール。設例120件のうち44件が公的資料を使った再構成、76件が境界・不足・矛盾などを調べる自作例です。
- [3種類の通行方法](../checks/lanes.ts)と[3種類の反則金](../checks/offences.ts)で合計61,323件。重量1〜3,000kgを1kgずつ動かす検査、入力上限付近、変更前の値が不要な欄に残る場合などを含みます。意図的な誤り28件を検出し、[Leanの25定理](../proofs/JapanLaw.lean)と[出力55,619行の照合](../proofs/Compare.lean)で分岐を確かめます。公的資料の読み方や現場の事実認定まで証明するものではありません。
- [複合質問48件](../checks/roadlane-consult.ts)で102論点、仮入力137欄、保留208欄、追加回答136件、表記238通りを確認します。751kgと20km/hが同じ文にあるときの重量と速度の取り違え、「別件で」と続く別の相談からの条件の混入も検査します。既知の質問を使う開発時の検査であり、未知の質問での正答率を示す数ではありません。
- [テスト](../test/lanes.test.ts)と[ブラウザ操作](../e2e/lanes.spec.ts)。実行方法は[全件検査](replay-all.md)を参照してください。
