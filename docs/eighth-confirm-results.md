# 第8回　別の10資料で調べた最初の応答

[確認用の検査画面](https://muratataturo.github.io/japan-law-as-code/#results/unknown/eighth-confirm) · [元の393問](eighth-results.md) · [質問ごとの記録](../checks/external/eighth-confirm-observed.jsonl) · [集計](../checks/external/eighth-confirm-report.json) · [再現手順](eighth-replay.md)

**159問のうち65問**で、採点時点の判定か案内が少なくとも一つ役に立つと見込みました。その中で、必要な判定・案内を過不足なく選んだのは **20問（30.8%）** です。19組の合成相談は別集計で、2件とも順番を含め一致したのは3組でした。初回に使った資料は含みません。

## 何を固定して比べたか

[採点計画](external-eighth.md) → [資料を分け、類似問を除外](../checks/external/eighth.json) → [初回の対象版](https://github.com/muratataturo/japan-law-as-code/tree/17034a99232ff1d05af5a86da53e765aa8b33d07)から開発 → [変更版を固定](https://github.com/muratataturo/japan-law-as-code/tree/e459dc50319901900d79fadc3c80cd14a5f63f27) → [別資料の期待値を公開](https://github.com/muratataturo/japan-law-as-code/tree/b12e2ce5173291b4520952e8c8723c0e0cae4556/checks/external/eighth-confirm) → 両版で同じ質問を実行。質問ごとの期待値は[採点前の方針](eighth-confirm-labels.md)から変更していません。

| 分野 | 全問 | 判定か案内が役立つ | 初回の対象版で一致 | 変更版で一致 | 一部一致 | 見落とし | 対象外に応答 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [労働](https://muratataturo.github.io/japan-law-as-code/#results/unknown/eighth-confirm/work) | 32 | 21 | 5 | 5 | 1 | 15 | 0/11 |
| [暮らし](https://muratataturo.github.io/japan-law-as-code/#results/unknown/eighth-confirm/life) | 89 | 26 | 5 | 9 | 6 | 11 | 2/63 |
| [道路・交通](https://muratataturo.github.io/japan-law-as-code/#results/unknown/eighth-confirm/road) | 38 | 18 | 4 | 6 | 1 | 11 | 1/20 |
| 計 | 159 | 65 | 14 | 20 | 8 | 37 | 3/94 |

新たに一致したのは児童手当3問、介護保険料1問、放置駐車2問です。従来一致した14問はすべて維持しました。一方、判定も案内も対象外の94問に余計な案内を出したのは2問から3問に増えました。

- 判定を始めたのは15問。必要な14問のうち7問で判定の集合が一致し、残る7問は開きませんでした。案内だけが必要なのに始めたのは6問から8問に増えました。例として、[過去の雇用保険の届出](https://muratataturo.github.io/japan-law-as-code/#results/unknown/eighth-confirm/miyagi/miyagi-20)と[加入要件の確認](https://muratataturo.github.io/japan-law-as-code/#results/unknown/eighth-confirm/miyagi/miyagi-21)の区別が不十分でした。案内も判定も対象外の94問での開始は0件です。
- 明示されていない値を空欄にする41欄のうち、正しく開いて空欄を維持したのが22欄、開かなかったのが19欄。誤って埋めた欄は0。数値等を読み取る対象欄はなく、この標本では抽出率を測れません。曖昧な4問で、保留して内容を聞き返せたのは0問です。
- [道路改良の要望](https://muratataturo.github.io/japan-law-as-code/#results/unknown/eighth-confirm/jonan/jonan-2)や[通行を妨げる木の枝](https://muratataturo.github.io/japan-law-as-code/#results/unknown/eighth-confirm/hitachi/hitachi-2)を見落としました。[自転車の歩道通行](https://muratataturo.github.io/japan-law-as-code/#results/unknown/eighth-confirm/cycleY/cycleY-5)では、期待した判定に別の案内が余計に加わりました。[側溝の整備](https://muratataturo.github.io/japan-law-as-code/#results/unknown/eighth-confirm/jonan/jonan-6)に広い案内を返したケースは、事前に対象外としたため一致に数えていません。
- 単独159問中135問で、少なくとも一部は未対応です。[住民票・証明書](https://muratataturo.github.io/japan-law-as-code/#results/unknown/eighth-confirm/bunkyo)の20問はすべて対象外で、保留を正解数に加えていません。質問ごとの「未対応」で不足を確認できます。

## 2件をまとめて聞いた場合

| 別件を組み合わせた合成相談 | 分割・順番 | 変更前の一致 | 変更後の一致 | 一部一致 | 見落とし |
| --- | ---: | ---: | ---: | ---: | ---: |
| [両方に判定が必要](https://muratataturo.github.io/japan-law-as-code/#results/unknown/eighth-confirm/two) | 6/6 | 0/6 | 0/6 | 5 | 1 |
| [片方に判定が必要](https://muratataturo.github.io/japan-law-as-code/#results/unknown/eighth-confirm/mixed) | 13/13 | 3/13 | 3/13 | 5 | 5 |

区切りを正しく検出しても、両方で正しい項目を選べなければ一致にしていません。元の設問を再利用した合成例なので、実際の相談件数には加えません。

## 限界

自治体等の掲載見出しを含む偏った標本です。固有の地名や掲載元から質問の目的を推測して補っていません。資料選定の際には検索結果等を確認しており、完全な秘匿試験ではありません。期待値を作ったAIは実装にも関わっています。専門家の独立評価ではなく、対話終了時の結論や全国での正答率を示す数値でもありません。

改善のために参照した後の同一設問は既知の問題です。機能が増えて以前に対象外だった相談に答えられるようになっても、ここでの分類は変えません。

## 画面の見方

「初回」「別資料で確認」で資料を切り替えられます。同じ分野を選んだまま切り替えても、質問と版が違うため、その2画面の数値を直接引き算することはできません。変更前と比較するときは、同じ画面の「比較版との違い・採点方法」を開きます。

[![第8回の別資料で検査した画面。完全一致20問、一部一致8問、見落とし37問の内訳](screenshots/eighth-confirm-overview.png)](https://muratataturo.github.io/japan-law-as-code/#results/unknown/eighth-confirm)

[道路の内訳](screenshots/eighth-confirm-road.png) · [取り違えた相談の根拠](screenshots/eighth-confirm-detail.png) · [全問が対象外の例](screenshots/eighth-confirm-unsupported.png)

「判定が不要なのに開始」を押すと、誤って計算を開いた8問に絞れます。個別の「記録を保存」から質問の要旨、掲載先、位置、内容の照合用ハッシュ、比較した2版、選んだ判定・案内、期待値と根拠をJSONで出せます。
