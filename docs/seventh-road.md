# 道路の相談を直した後の再検査

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask) から、次のような質問を試せる。名前や住所を入れる必要はない。

| 質問例 | 見るところ |
| --- | --- |
| 市道の側溝の清掃と、横断歩道の塗り直しを頼みたい。 | 側溝は公道の排水用かを確認し、道路管理者と警察の相談先を分ける。 |
| 国道に広告看板を設置したい。どこに申請する？ | 道路を継続して使う占用の許可と、警察の道路使用許可を分ける。許可が下りるかは決めない。 |
| 青切符の署名は必須？支払いの期限は？ | 供述書欄への署名・押印の任意性と、仮納付・本納付の起点を分ける。保存した JSON を「履歴」で照合できる。 |
| 一輪車と電動アシスト自転車、電動キックボードは自転車に入る？ | 自転車の定義を最初に開く。製品の性能や公道を走れるかは推定しない。 |
| 交通取締りの目的は何？ | 特定の車種、年齢や運転者を仮定しない。 |

[道路の維持管理](https://www.qsr.mlit.go.jp/sakoku/works/roadiji/)・[除雪](https://www.mlit.go.jp/road/soudan/soudan_08b_16.html)・[標識BOX](https://www.npa.go.jp/bureau/traffic/seibi2/annzen-shisetu/hyoushiki-shingouki/hyoushikibox/hyousiki/index.html)・[道路使用許可](https://www.keishicho.metro.tokyo.lg.jp/tetsuzuki/kotsu/road_permission.html)・[占用制度](https://www.mlit.go.jp/road/senyo/01.html)・[交通反則通告制度](https://www.npa.go.jp/bureau/traffic/shidou/hansokutuukokuseidogaiyou.pdf)を参照。国道事務所や県警の事例は、全国の具体的な作業範囲や信号時間の保証に使わない。照合には[取得時の資料一覧](../data/guide-links.lock.json)と、案内ごとの参照先、収録した条文を使う。

## 初見と既知の質問を分ける

[初回](seventh-results.md)で出題・期待値・観測を確定した後に、誤りを読んで実装を変えた。[修正した版](https://github.com/muratataturo/japan-law-as-code/tree/0d2727d55044594b6d77ee3ab1aded68f94c8699)に同じ質問を再び与えた結果を示す。判定、案内、別件との対応が全部一致した場合だけ数えた。選択候補は含めない。

| 対象 | 初見の版 | 修正に使った質問での再検査 |
|---|---:|---:|
| 道路・交通 148問中、判定か案内を期待 | 18 / 46 | 44 / 46 |
| 同、判定も案内も想定せず実際には応答 | 3 / 102 | 0 / 102 |
| 同、計算等の判定を期待しないのに開始 | 1 / 142 | 0 / 142 |
| 同、明示された値の一致 | 1 / 2 | 2 / 2 |
| 同、空欄の維持 | 8 / 8 | 8 / 8 |
| 元の3分野全体で判定か案内を期待 | 52 / 144 | 78 / 144 |
| 別件で判定が2件 | 3 / 26 | 3 / 26 |
| 別件で片方だけが判定 | 13 / 53 | 18 / 53 |

- [歩道と車道の通行](https://muratataturo.github.io/japan-law-as-code/#results/unknown/seventh/road/osakaIndex-4)と[横断歩道の歩行者優先](https://muratataturo.github.io/japan-law-as-code/#results/unknown/seventh/road/hyo-7)は、必要な判定のほかに一般的な案内も出す。案内の追加は不一致として残している。
- 道路で判定を期待したのは6問だけ。残り102問には免許手続や地域の保険制度など、当時の版が扱わない論点もある。応答を出さなかったこと自体は回答の成功を意味しない。車種を列挙した質問も、ここで採点するのは選んだ案内まで。説明の文言や制度の適用結果を採点するものではない。
- この再検査を、新しい質問への正答率には使えない。独立した評価者が付けた正解でもない。改修後の質問には、未知の語順・略語・複数の制度、地域差や年次の違いによる誤りが残る。

## 確かめ方

1. 付記した修正版を使い、[取得・復元の手順](seventh-replay.md)に従う。質問の原文はリポジトリに含めない。
2. `npm run -s external:seventh:practice > .local/report.json` で[再検査](../scripts/practice-seventh.ts)を実行。上記の版で出力したファイルの SHA-256 は `5a5036baa74b060e9aba76e5fce14e89cdcade9c2923e81718175161baf7ecdf`。`groups.road` の `first` と `practice` を比較する。`-- --details` を追加すると、案内の ID や入力の不一致などを確認できる。将来追加した制度も、初回に期待していなければ追加として数える。
3. 質問の取得をせずに、`node --test test/road-requests.test.ts test/guides.test.ts` で独自の90問、別件の210通りの割り当て、表示の切り替え、入力、資料や条文のすり替えを検査できる。[画面の検査](../e2e/road-requests.spec.ts)では、スマートフォン幅の表示や保存した案内の読込みも確認する。

この変更の前後で、`npm run -s external:sixth:practice` の出力も比較し、差がないことを確認した。すべて開発中に見た質問に対する確認である。
