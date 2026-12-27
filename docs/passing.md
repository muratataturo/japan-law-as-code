# 優先道路で追い越せるか。交差点と横断歩道を分けて考える

[相談を開く](https://muratataturo.github.io/japan-law-as-code/#ask)　[2か所の距離と判定記録を開く](https://muratataturo.github.io/japan-law-as-code/#results/compound/pass-near)　[道路交通法30条の本文](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.30.1)

> 優先道路に指定されている交差点の手前25mで普通車を追い越したい。横断歩道まで10m。

**この地点で追越しのための進路変更や側方通過はできません。** 自分が通行する優先道路上の交差点には例外があります。横断歩道は別に判定します。横断歩道の手前の側端から10mは30m以内に入ります。先に交差点の例外を確認しても、横断歩道を理由とする禁止は残ります。[道路交通法30条・36条2項](https://laws.e-gov.go.jp/law/335AC0000000105) と [警察庁「交通の方法に関する教則」54頁](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=54)

普通乗用車の運転者を想定した学習用の例です。運転中は使わないでください。写真からの標識の判定、相手の動きの予測や事故責任の判定はしません。示した規定に該当しない場合にも、ほかの禁止、標示、歩行者や対向車の状況、安全運転の義務が残ります。

<p align="center">
  <img width="30%" alt="交差点と横断歩道を25mと10mに分けて判定" src="screenshots/passing-pair.png"/>
  <img width="30%" alt="追い越そうとしている場所を図と文字から選択" src="screenshots/passing-zone.png"/>
  <img width="30%" alt="判定記録を保ったまま30mの境界を比較" src="screenshots/passing-edge.png"/>
</p>

## 距離と優先の根拠をどう確認するか

- 交差点と横断歩道では、どこまでの距離かを別に持ちます。「[10m先に横断歩道もある](https://muratataturo.github.io/japan-law-as-code/#results/compound/pass-ahead)」だけでは、交差点から10m先とも読めます。起点があいまいな欄は残して聞きます。交差点について答えた距離を流用しません。
- 優先道路の指定や、交差点内にも設けられている中央線・車両通行帯を確認します。[道路の幅](https://muratataturo.github.io/japan-law-as-code/#results/compound/pass-not-wide)だけで優先道路と決めません。
- その場所の上を0cmとして、手前の側端から3,000cmまでが範囲に入ります。3,001cmで開始しても追越しの途中で入るなら、そこで追越しのために進路を変えたり前車の横を通ったりはできません。カーブ付近、上り坂の頂上付近、急な下り坂、標識による禁止区間やトンネルに一律の30mは当てはめません。
- チャットで「三十メートル」は3,000cmに変換します。判定関数は整数cmを受け取ります。単位付き文字列を直接入れたり端数を切り捨てたりはしません。比較欄で1cm動かしても、元の回答と保存した判定は変わりません。

## 何をどこまで分けたか

| 疑問と再生リンク | 確認すること |
| --- | --- |
| [進路を変えずに前に出たら](https://muratataturo.github.io/japan-law-as-code/#results/compound/pass-kind-double) | 追いつき、進路を変え、横を通って前方に出るのが法2条の追越し。進路を変えない追抜きにも、横断歩道等では法38条3項があります。横断を信号等で禁じている場合の同項の除外を法30条の追越しにまで広げません。 |
| [片側2車線のトンネルなら](https://muratataturo.github.io/japan-law-as-code/#results/compound/pass-tunnel-unknown) | 法30条でのトンネルの例外には車両通行帯が必要です。見た目の車線数だけでは確定しません。 |
| [黄色い中央線を越えられるか](https://muratataturo.github.io/japan-law-as-code/#results/compound/pass-line) | 対面通行で追越しを目的とする、法17条5項4号のはみ出しだけを扱います。自分側に規制がなく、左側部分が6m未満で、右側を見通せ、対向する交通を妨げるおそれがないことが必要です。左側部分が6mちょうどなら、この例外を使えません。 |
| [相手が自転車なら](https://muratataturo.github.io/japan-law-as-code/#results/compound/pass-bike-mark) | 法30条の対象となる相手は自動車や一般原付です。相手が自転車でも、はみ出し禁止や安全な間隔などの確認が残ります。 |
| [前車が一般原付を追い越し中なら](https://muratataturo.github.io/japan-law-as-code/#results/compound/pass-double-moped) | 法29条の二重追越しは、前車がさらにどの車を追い越そうとしているかで判定します。自動車・トロリーバスが対象です。 |
| [追越し後はどこに戻るか](https://muratataturo.github.io/japan-law-as-code/#results/compound/pass-many) | 通常の通行区分で追越しを始めるときは直近の右側の通行帯、終了後は安全を確認して速やかに戻ります。通行帯の数、速度と他車への妨げ、標識等での別の指定を確認します。 |

[道路交通法17・20・28〜30条](https://laws.e-gov.go.jp/law/335AC0000000105)　[道路交通法施行令9条](https://laws.e-gov.go.jp/law/335CO0000000270)　[教則44頁](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=44)　[教則55頁](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=55)　[合図と黄色の車線境界線](manoeuvres.md)

## 再現する

```sh
node --test test/passing.test.ts
npm run matrix
npm run prove
npm run build
E2E_BROWSER=chromium npx playwright test e2e/passing.spec.ts
```

- [153件の設例](../src/examples/passing.ts)の内訳は、規定の区分を使った21件と、独自に作った132件です。計算50件、禁止の要件に該当33件、個別確認17件、不足22件、不正入力31件です。事故の個票や取締り記録を用いた集計ではありません。以前からある横断歩道の計算では、結果が計算済みでも `banned=1` は禁止です。
- [条件検査](../checks/passing.ts)では345,816件を追加しました。交差点・踏切・横断歩道等は0〜100,000cm、左側部分の幅員は1〜10,000cmを1cmずつ調べます。判定の比較や条件を意図的に変えた59通りを検出します。[Leanの証明](../proofs/JapanLaw.lean)は39件、対応する出力の照合は321,458件です。証明は定義した条件に対する性質を示します。条文の読み方や入力の真偽は別途確認が必要です。
- [複合78問](../checks/passing-consult.ts)を163の判定に分け、467欄を照合します。234欄は値を取り出し、233欄は入力を確定せずに残します。表記違い406件も調べます。開発用の問題で、[未知の質問の評価](ninth-policy.md)とは区別しています。
- [幅員を6mに変えたのに見通しの回答を残した例](https://muratataturo.github.io/japan-law-as-code/#results/consult/passcentre-old-view)など11件では、表示されない項目の古い値を判定関数に渡すと拒否されます。画面ではそこで質問を終えます。入力できなかった値と画面での判定を分けて記録します。
