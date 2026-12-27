# ウインカーは3秒前か、30m手前か

[相談を開く](https://muratataturo.github.io/japan-law-as-code/#ask)　[交差点と車線変更の回答を再生する](https://muratataturo.github.io/japan-law-as-code/#results/compound/lane-switch)

> 交差点で右折するために右に車線変更します。ウインカーはそれぞれ何秒前、何メートル前？

普通乗用車の運転を想定します。まず進路を変える合図は、変え始める3秒前。通常の交差点で右折する合図は、交差点の手前の側端から30m手前です。道路外へ曲がる場合や転回の場合は、その動作をする地点を基準にします。動作を終えるまで合図を続け、終えたらやめます。[道路交通法53条](https://laws.e-gov.go.jp/law/335AC0000000105#Mp-At_53)、[施行令21条の表](https://laws.e-gov.go.jp/law/335CO0000000270#Mp-At_21)、[警察庁の教則52〜53ページ](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=52)を突き合わせています。教則の「約3秒前」に対応する表の数値は3秒前です。

[通常の合図の表](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficOrder.21.1)と[環状交差点の表](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficOrder.21.2)では、狭い画面でも左の動作名を動かさずに時期・方法を見比べられます。通常の左折と左への進路変更、右折・転回と右への進路変更は、それぞれ方法の欄を共有します。法令データの結合セルを維持しているため、同じ方法の文章は1回だけ表示されます。

運転中に画面を操作しないでください。合図を出しても進路変更の優先権が生じるわけではありません。このページの図は状況の確認用です。標識の画像認識、周辺の安全の判定、事故の責任や点数の計算は行いません。

<p align="center">
  <img width="30%" alt="右折と進路変更の合図を分けた相談" src="screenshots/movement-pair.png"/>
  <img width="30%" alt="二重線や注意喚起表示の位置から選ぶ" src="screenshots/movement-line.png"/>
  <img width="30%" alt="環状交差点の出口ごとの合図の開始" src="screenshots/movement-ring.png"/>
</p>

## 画面で何を確認できるか

| 入力する質問 | 確認できる内容 |
| --- | --- |
| ウインカーはいつ？ | 曲がる、車線を移る、転回する、環状交差点を出る、2つの基準を比べる、の5つを提示します。 |
| 黄色い線は越えられる？ | 線の位置を尋ねます。中央線、同方向の車線の境界、[手前の矢羽根形の注意喚起表示](https://www.npa.go.jp/bureau/traffic/seibi2/kisei/mokuteki/shinnrohennkoukinnshi/gaiyo.pdf)を区別します。 |
| [白と黄の二重線。自分側は黄。車線変更できる？ 合図はいつ？](https://muratataturo.github.io/japan-law-as-code/#results/compound/lane-pair) | 必要性、後続車への危険、自分側の規制、例外の順で確認。右折に備えるだけでは禁止の線を越えられません。 |
| [工事で今の車線が通れない。後ろの車が急ブレーキをかけそう](https://muratataturo.github.io/japan-law-as-code/#results/compound/lane-danger) | 第26条の2第2項の禁止を先に確認します。工事のため通行できないという事情で、後続車への危険を打ち消すことはできません。 |
| [環状交差点を出るときはいつ合図する？](https://muratataturo.github.io/japan-law-as-code/#results/compound/lane-exit-both) | 最初の出口なら進入時、次以降なら出たい出口の直前の出口の横を通過した時から左の合図。[長野県警の説明](https://www.pref.nagano.lg.jp/police/anshin/koutsu/roundabout.html)も参照します。駅前のロータリーでは標識を確認します。 |
| [前車が右折のため中央に寄る。後ろの私は譲る？](https://muratataturo.github.io/japan-law-as-code/#results/compound/lane-protect) | 交差点での右左折、道路外へ出るための右左折、指定通行区分の3場面を確認します。合図の有無、後続車が急な操作を要するかで分岐します。 |

質問から拾った条件は仮入力です。自車側の色が不明な二重線、制限速度だけを書いた文、後続車の有無が矛盾する文では対応する欄を空けます。「よく分からない」を選べば、確かめるべき点を表示します。根拠条文の直下にある「判断の流れ」を開くと、各段階の説明から適用した条文の本文へ進めます。

## 距離表の照合

一定の時速を `v` km/h として、3秒で進む距離は `v × 3,000 ÷ 3,600` m、30mの所要時間は `108 ÷ v` 秒です。両者が一致するのは時速36kmのときです。速度の候補とスライダーで比較しても、元の判定ログの条件は変わりません。速度を一定とした単位換算に限り、法定速度や適切な車間距離を判定する機能はありません。

| 時速 | [佐賀県警の表](https://www.police.pref.saga.jp/koutsu/jikoboshi/_6705.html)の1秒 | 同じ表の3秒 | 途中で丸めず最後にcmまで表示 | 相談の表示 |
| ---: | ---: | ---: | ---: | ---: |
| 40km/h | 11.11m | 33.33m | 33.33m | 33.3m |
| 50km/h | 13.89m | 41.67m | 41.67m | 41.7m |
| 60km/h | 16.67m | 50.01m | 50.00m | 50.0m |

各行で「表の1秒の表示値 × 3」は表の3秒の値に一致します。時速60kmでは途中で丸めない計算と1cm違います。公表元の計算手順は推定せず、差を残したまま、どちらも0.1m単位に丸めた結果が一致することをテストします。

## 検証をやり直す

```sh
npm ci
npm run signals:verify
node --test test/manoeuvres.test.ts
npm run matrix
npm run prove
```

- [公表資料の照合](../checks/signal-table.ts)は元のバイト数とSHA-256、見出し、行の順序、単位と各数値を照合します。2026年12月27日に3行を再確認し、取得したHTMLを登録し直しました。前版とのページ全体の差分は未特定です。このURLのHTML末尾の配信日時19文字だけが異なる場合と、既知の原本で末尾のコメント89バイトだけがない場合は、[全体の差異を区別して照合](delivery-review.md)します。本文・数値・ファイル名などの変更は再確認が必要です。`npm run references:verify -- --strict` では日時の差も不一致です。
- [147件の設例](../src/examples/manoeuvres.ts)は公表表・規定の区分から作った34件と独自の113件です。判定結果は計算83件、禁止4件、個別確認23件、入力不足18件、不正入力19件。警察が公表した事故の個票や実測記録ではありません。
- [追加の条件検査](../checks/manoeuvres.ts)は1,226件です。禁止と例外の順序、距離と秒数、合図の左右などを意図的に変えた60種類をテストが検出します。[Lean](../proofs/JapanLaw.lean)に55の定理を追加し、[照合用の値](../proofs/Compare.lean)190件をTypeScriptと比較します。形式化した条件の範囲で検証し、条文解釈や日本語の読み取りの正しさ全体を証明するものではありません。
- [複合70問](../checks/manoeuvre-consult.ts)は145の判定と247欄を照合します。162欄は読み取り、85欄は空欄が正解です。358件の表記違いを別に確認します。これらは開発用です。[初見の質問による評価](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth)とは分けます。
- [画面で入力できない古い値の例](https://muratataturo.github.io/japan-law-as-code/#results/consult/lanechange-old-line)では、画面が後続車の危険までで質問を終えたこと、古い例外まで含む元データは判定器が拒否したことを別々に記録します。[ブラウザテスト](../e2e/manoeuvres.spec.ts)では画面幅、キーボード、読み上げ用の名前、条文とログも確認します。
