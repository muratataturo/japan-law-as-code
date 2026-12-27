# 車間は何メートル必要か。法律と教則を分ける

[相談を開く](https://muratataturo.github.io/japan-law-as-code/#ask)　[車間の義務と目安を同時に確認](https://muratataturo.github.io/japan-law-as-code/#results/compound/space-high-duty)

> 高速道路で時速80キロ。雨で濡れた路面をすり減ったタイヤで走る。車間距離は？

[道路交通法26条](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.26.1)が求めるのは、同一進路の直前の車が急停止しても追突を避けられる間隔です。[教則の高速道路の例](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=73)によると、時速80kmでは乾いた路面で新品のタイヤなら約80m。雨でぬれた路面とすり減ったタイヤの両方が重なると、その約2倍が必要な場合があります。この相談では80 × 2で約160mを表示します。法律に一律の最低距離がある、あるいは160mあれば安全という意味ではありません。

<p align="center">
  <img width="30%" alt="時速80kmで条件ごとの目安を比較。運転者の入力は固定" src="screenshots/spacing-high.png"/>
  <img width="30%" alt="左側の間隔が149cm、150cm、151cmでどう変わるかを試す" src="screenshots/spacing-tram.png"/>
  <img width="30%" alt="追いつかれたときに加速と左寄りの条件を分けて確認" src="screenshots/spacing-pair.png"/>
</p>

比較用のボタンは判定に使った値を変えません。結果の下で「判断の流れと条文」を開くと、条件をどの順で使ったか読めます。「判定の詳細・ログを見る」からJSONに進むと、元の入力、判定の結果、参照した条文と記録のハッシュを確認できます。

## 結論を変える条件

| 相談の要点 | 読み取り・聞き返し | 根拠 |
| --- | --- | --- |
| 前車が急停止したら | 同じ進路の直後かを確認。前車の動きから自車の急ブレーキ違反を判定しません。 | [法26条](https://laws.e-gov.go.jp/law/335AC0000000105#Mp-At_26)・[教則50頁](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=50) |
| 高速で時速90km。何mあけるか | 教則にある80km・100kmの例を比例計算しません。制限速度の標識や前車の速度を自分の速度に流用しません。 | [例を適用しない相談](https://muratataturo.github.io/japan-law-as-code/#results/compound/space-high-ninety) |
| 乗降のために停車中の路面電車のそばを通る | 原則は後方で停止。乗降用の安全地帯があるか、安全地帯がなくても乗降客がおらず左に1.5m以上保てるときは、左側を徐行できる例外です。降車後の横断や危険も確かめます。 | [法31条](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.31.1)・[教則46頁](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=46) |
| 路線バスの発進と自分の進路変更 | 乗降のために停車したバスが発進する際の進路変更を、合図と急な操作の必要性で確認。自分の合図は別に質問します。 | [法31条の2](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.31_2.1)・[教則45頁](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=45) |
| 速い車に追いつかれた | 法定最高速度の関係と遅い速度を続けるかで加速の禁止を確認。左寄りでは車両通行帯や通行の余地も確認します。 | [加速禁止と左寄りの判断が分かれる例](https://muratataturo.github.io/japan-law-as-code/#results/compound/space-gain-lane)・[法27条2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.27.2) |
| 停止列への割込み、車の前を横切る | 停止の理由と後続車の状態を確認。「渋滞」だけでは判定しません。横を通ることの安全性や合流は別の問題です。 | [法32条](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.32.1)・[教則55頁](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=55) |

[神奈川県警の約4秒](https://www.police.pref.kanagawa.jp/kotsu/jiko_boshi/kosoku/mes87006.html)と[NEXCO東日本の約2秒](https://www.driveplaza.com/safetydrive/base/2seconds_distance.html)は、後者が混雑してきたときを想定しています。両方とも参考値です。

危険が続いているあおり運転の相談では、通常の入力よりも先に[警察庁の避難・通報案内](https://www.npa.go.jp/bureau/traffic/anzen/aori.html)を表示します。運転中は画面を操作しないでください。このアプリは通報できません。

## 再現する

- [七つのルール](../src/rules/spacing.ts)と[154事例](../src/examples/spacing.ts)を収録。計算39件、条件未充足15件、個別確認38件、情報不足23件、不正入力39件です。不正入力には[途中の選択変更で不要になった値](https://muratataturo.github.io/japan-law-as-code/#results/consult/highgap-old-speed)など14件を含みます。
- [複合相談83問](../checks/spacing-consult.ts)の169論点で、191欄の読み取り、239欄の保留、422通りの表記を確認しました。[同じ語を使う別の相談76件](../test/spacing.test.ts)では今回追加した運転者向けの判定と案内が出ないことを確認します。いずれも開発用の検査です。
- [境界検査](../checks/spacing.ts)は34,442組、誤変更の検査は60種類、Leanでの証明は44定理、実装との照合は10,380行を追加しました。証明したのはモデルの条件や境界です。法的解釈や分類の正しさは別に検討が必要です。

```sh
node --test test/spacing.test.ts
npm run matrix
npm run prove
npm run e2e -- e2e/spacing.spec.ts
```
