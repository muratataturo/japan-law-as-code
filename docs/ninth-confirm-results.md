# 別の発行元の212問で初めの応答を確かめる

[全記録を開く](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth-confirm)　[道路の48問](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth-confirm/road)　[異なる制度を重ねた39組](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth-confirm/pairs)　[期待値](ninth-confirm-policy.md)

[初回の210問](ninth-results.md)を開発に使った後、発行元の重ならない別の資料に替え、初回の対象版と灯火版に同じ質問を入力した。判定や案内が役立つと見込んだ80問で、期待した組合せが過不足なくそろったのは **21問から23問**。入力値と空欄の一致も求めると18問から20問だった。初回の資料で良くなった成績が、別の発行元でそのまま出るわけではない。

![比較対象の版、判定と案内の一致、必要な聞き返し、対応外を区別する](screenshots/ninth-confirm.png)

## 何ができて、何を取り違えたか

| 観点 | [比較版 d09ce7f](https://github.com/muratataturo/japan-law-as-code/tree/d09ce7f724883bfdaff68b4cfdbea9f1676d1330) | [対象版 b9ecd25](https://github.com/muratataturo/japan-law-as-code/tree/b9ecd2545812d724b2b0eeb8d3d31d1fbdbc3168) |
| --- | ---: | ---: |
| 対応可能とした質問で過不足なく一致 | 12 / 42 | 12 / 42 |
| 一部に対応できる質問で、その範囲だけ一致 | 9 / 38 | 11 / 38 |
| 上記80問のうち、少なくとも一つの判定・案内が合った | 35 / 80 | 37 / 80 |
| 判定か案内を表示したうち過不足なく一致 | 21 / 68 | 23 / 69 |
| 要確認で期待した内容を聞き返した | 7 / 46 | 7 / 46 |
| 対応外で判定・案内・条文の表示を控えた | 66 / 86 | 66 / 86 |
| 対応外で判定を始めた | 16 / 86 | 16 / 86 |
| 明示値の一致 | 0 / 11 | 0 / 11 |
| 空欄の維持 | 26 / 41 | 26 / 41 |

11項目のうち9項目は判定を開いたが値を入れず、2項目は判定自体が開かなかった。空欄を保つべき41項目のうち15項目も判定が開かず未観測だった。たとえば[有期職員の健康診断](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth-confirm/work/kochi-53)は健診の対象を確認するところまでは進んだが、通常の業務、勤続年数、週の時間が反映されなかった。

| 分野 | 全問 | 過不足なく一致 | 入力も一致 | 必要な聞き返し | 対応外で判定を開始 |
| --- | ---: | ---: | ---: | ---: | ---: |
| [道路・交通](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth-confirm/road) | 48 | 4 / 12 | 4 / 12 | 2 / 18 | 5 / 18 |
| [仕事・保険](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth-confirm/work) | 50 | 7 / 23 | 5 / 23 | 1 / 7 | 0 / 20 |
| [税金](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth-confirm/tax) | 39 | 6 / 26 | 6 / 26 | 4 / 10 | 0 / 3 |
| [暮らし](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth-confirm/home) | 50 | 4 / 16 | 4 / 16 | 0 / 10 | 5 / 24 |
| [消費者](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth-confirm/consumer) | 25 | 2 / 3 | 1 / 3 | 0 / 1 | 6 / 21 |

- [亡くなった配偶者の住民税](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth-confirm/tax/ako-2)と[親の死亡後の納付](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth-confirm/tax/kaku-5)の2問は必要な案内を開けるようになった。相続人ごとの納付義務まで確定できたわけではない。
- [大型特殊免許の追加試験](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth-confirm/road/alic-17)に普通免許の取得年齢、[通信販売の法定表示](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth-confirm/consumer/advert-3)に商品の返品を開いた。言葉が近くても、知りたい行為や質問した側が異なる。
- [仮納付後の点数](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth-confirm/road/hpark-8)に納付手続の案内が出たが、点数への影響が欠けた。[二重払いを心配する人](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth-confirm/tax/kaku-15)には差引きの説明だけでは足りなかった。

## 二つの依頼を同時に受けたとき

「別件です。」でつないだ[合成39組](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth-confirm/pairs)は、どちらの版でも39組を分割できた。両方の依頼で判定と案内がそろったのは3組、入力も合ったのは1組だった。片方だけが合ったのは14組から16組に変わった。単独時から判定や入力が変わった組は0組。単独での見落としがそのまま複合でも繰り返されている。区切りのない自然な複合質問への能力はこの方法では測れない。

<p>
<img width="31%" src="screenshots/ninth-confirm-road.png" alt="道路の設問の内訳">
<img width="31%" src="screenshots/ninth-confirm-notes.png" alt="見直した期待値と当初の記録">
<img width="31%" src="screenshots/ninth-confirm-pair.png" alt="分割と両方一致の違い">
</p>

## 採点の側にも限界がある

採点は作成者が事前指定した組との厳密な一致。元の標本内の制度の割合にも影響される。法律の最終判断の正答率や、全利用者に当てはまる確率ではない。追加の案内が有用でも過剰として数える。[健康保険の扶養](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth-confirm/work/higashi-6)と[配置転換](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth-confirm/work/kochi-62)は、事前に対応外としたが、個別の適否に至る前に関連する案内があり、部分対応とみる余地がある。

「注記のある8問」から、見直した例を読める。元の期待値・計算・生ログは変えず、書き出しでも `afterReview` に分けた。単独問と合成問で、選んだ記録に関係する注記だけを保存する。

## 確定の順序と再現

[対象を選定](https://github.com/muratataturo/japan-law-as-code/tree/803ebeae8259785ea36554e1d14f1dbcfb4beccf) → [2つの版を固定](https://github.com/muratataturo/japan-law-as-code/blob/1bd23926a70bd8e8f95c47c9952a3fd9c7dc8c42/docs/ninth-confirm-policy.md) → [期待値と組を公開](https://github.com/muratataturo/japan-law-as-code/tree/86cec8316326b5bdfba2a2ef7374c434bddc51f8/checks/external) → [応答と集計を保存](https://github.com/muratataturo/japan-law-as-code/tree/622f0fede4a5558a9e54e07787d973e57661a83a/checks/external)。

Node.js 24、履歴を含むクローンで `npm ci` の後、最初の1行で[保存した応答](../checks/external/ninth-reserve-observed.jsonl)の指紋と[集計](../checks/external/ninth-reserve-report.json)をオフラインで照合する。残りは[掲載元](ninth-sample.md)の資料を取得し、同じ内容と位置を確認してから両版を動かす。配信内容が変われば一致を要求する検査は止まる。

```sh
node --test test/ninth-*.test.ts
npm run external:ninth -- download
npm run external:ninth
npm run external:ninth:confirm
```

以後の変更を試すには `npm run external:ninth:practice -- --confirm` を使う。ここから先は同じ質問を見て開発した結果で、上記の初見の値に加えない。
