# 免許をなくした・手放す・期限を過ぎたとき

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)　·　[判定コード](../src/rules/licence.ts)　·　[検査の記録](coverage.md)　·　[更新できる日を調べる](renewal.md)

**有効な免許と、その免許を示す現物を確認できない間は運転しないでください。** 事故の直後は停止・救護と通報を優先します。[事故直後の案内](incident.md)を参照してください。法令の基準日は2026年12月18日です。

## 質問して確かめる

| 例 | 注目するところ |
| --- | --- |
| 普通車を運転。免許証の携帯義務は？画像だけです | 本人が確認してから、写真では携帯を満たさないことを表示。免許が有効かは別の確認事項 |
| 免許証を紛失。再交付の窓口はどこ？ | 条件を聞き返さずに窓口を案内。東京の受付条件は全国に適用しない |
| マイナ免許証だけです。本籍変更の届出は必要？ | 住所のワンストップの申込みと、本籍をオンラインで変更する手続を区別 |
| [大型免許の一部取消しで普通免許だけ残せますか？](https://muratataturo.github.io/japan-law-as-code/#case/licpartial-large-ordinary) | 組み合わせの可否と、自主返納の条件を区別。Ask での判定後は、その種類について表にあるすべての候補を表示 |
| [運転免許の自主返納の条件と、運転経歴証明書の申請条件を確認したい](https://muratataturo.github.io/japan-law-as-code/#results/compound/card-return) | 返納前の条件と証明書の交付要件の両方を確認。現在残っている免許を勝手に補わない |
| [普通免許の失効から8か月です。更新を忘れただけです。再取得と仮免許の試験はそれぞれ免除される？](https://muratataturo.github.io/japan-law-as-code/#results/compound/card-8m) | 再取得の理由と、仮免許に関する運転区分・除外事由を別々に確認 |

## 何を確認するか

- [運転中の携帯](https://www.npa.go.jp/bureau/traffic/r4kaisei_main.html)は自動車・一般原付の運転時を対象とし、警察官の求めによる[提示](https://www.pref.yamaguchi.lg.jp/site/police/10080.html)は道交法67条1項・2項と95条2項を確認します。職務質問の適法性や罰金額の判断はしません。
- 従来の免許証の再交付、[再交付後の発見](https://www.pref.shiga.lg.jp/police/pa24/16047.html)、マイナ免許証の記録の抹消を区別します。[記載事項の変更](https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshin/kisai00.html)で住所・本籍そのものは入力しません。暗証番号、氏名や免許証番号も入力しないでください。
- [自主返納](https://www.npa.go.jp/policies/application/license_renewal/jishuhennou.html)と[一部取消し](https://www.npa.go.jp/policies/application/license_renewal/partial_revocation.html)を区別します。施行令39条の2の3の表の12行で、原付、小型特殊や二種を含む42通りを扱います。以前から別に持っていた免許を残すケースや、任意の種類へ変更できるかの一般判定は含みません。
- 運転経歴証明書の新規交付は、申請日前5年以内に全部の自主返納で取り消された場合と更新を受けず失効した場合で、現在の免許がないか、失効前日の除外条件に当たらないかを確認します。**「ちょうど5年」のような期間だけでは境目を確定しません。** 取消日または失効日と申請日を[住所地の警察](https://www.npa.go.jp/link/prefectural.html)に伝えて確認してください。

### 失効した免許の試験

免許の自動復活や運転許可を判定する機能はありません。普通・準中型・中型・大型の第一種の再取得について、道交法97条の2第1項3号の学科・技能試験の免除と、同項4号の仮免許に限った免除を区別します。試験を受ける日で期間を確認します。

| 失効からの期間 | 確認事項と案内 |
| --- | --- |
| [6か月以内](https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshin/shikko/shikko01.html) | 再取得時の検査・講習の状況と除外事由。適性試験が必要 |
| [6か月を超え1年以内](https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshin/shikko/shikko03.html) | 対応する仮免許の種類と除外事由。適性試験と仮免許の取得手続が必要 |
| [6か月を超え3年以内](https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshin/shikko/shikko05.html) | 法定の事情で6か月以内に受験できず、事情がやんでから1か月以内かを確認。1年以内なら前の行も確認 |
| 3年を超えた | 通常の失効後の免除期間外。古くからの事情など、経過措置の可能性は窓口で個別に確認 |

期間を案内する図は、確認した区分を示すものです。免許の失効日・行政処分・事由の認定や、外国の免許、仮免許での練習の可否はここでは判定しません。

## 再現方法

- [公開事例173件](../src/examples/licence.ts)のうち38件は公的資料にある条件を使い、補った仮定も出典欄に記録しました。135件は合成です。[旧版からの照合](../checks/versions-licence.json)では2,186件で入力・結果・文言・適用範囲・基準日・引用の変更はありません。
- [独立検査](../checks/licence.ts)の960入力で法令表との照合、未回答、選択肢にない値を検査します。最初の検査で大型二種から中型二種への変更を除く誤りが公開事例を通過したため、[全42組の事例を要求](../test/licence.test.ts)し、[変更22件](../scripts/mutations.ts)をすべて検出しました。
- [Leanの18定理](../proofs/JapanLaw.lean)と[855行の照合](../proofs/Compare.lean)で、選択肢から免除条件を導く計算などを検査します。自然言語の読み取りや条文解釈の正しさ自体は証明していません。
- [28通りの複合相談](../checks/compound-journeys.ts)と[単独画面の操作](../e2e/licence.spec.ts)で、表示結果と保存される条件を確認します。入力前の候補だけで個別確認に止まった場合、確認操作前の候補は記録に入りません。
- [第7回の既知の問題](seventh-results.md)では道路交通の対象46問中44問が一致しました。以前の対象外102問中、自動開始が1問から5問、案内だけを含む応答ありは1問から7問に増えました。新たな6問は紛失、暗証番号、返納、経歴証明に関するものです。対象を増やす前の採点基準のまま、当初の正解数に加算していません。
- [第7回の再現手順](seventh-replay.md)で資料を用意し、版 `0471aa38cbd0e33919c782de42306f02a4a492fd` で `npm run -s external:seventh:practice` を実行した標準出力のSHA-256は `d2f8fb0689c2bbc690d5e17e0510aab25f585964132d1bb6405a0f341a924cbc` です。
