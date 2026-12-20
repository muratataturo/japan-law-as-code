# 第2回の質問選びと採点規約

[初回の質問での修正前後](external-regression.md)と分け、修正を始める前に確保した予備と、新しく選んだ公表元の質問で確かめます。以下は質問の書き出しと採点より前に固定する内容です。[版の指定](../checks/external/second-plan.json)・[抽出コード](../checks/external/second.ts)・[件数と指紋](../checks/external/second.json)を公開します。

[588問の結果と再現手順](external-second-results.md)　·　[採点した期待値](../checks/external/second-labels/README.md)

## 質問の出所と使い方

| 集合 | 対象 | 選び方 |
| --- | ---: | --- |
| 予備 | 491問 | [第1回より前に確保した予備](../checks/external/split.json)を全部使う |
| 労働 | 77問 | [栃木労働局の相談事例](https://jsite.mhlw.go.jp/tochigi-roudoukyoku/hourei_seido_tetsuzuki/roudoukijun_keiyaku/roukijou/soudan_jirei/q_and_a1.html)の9分野23問、[厚生労働省「確かめよう労働条件」](https://www.check-roudou.mhlw.go.jp/qa/index.html)の労働者向け一覧81問のうち54問 |
| 自転車 | 20問 | [警察庁「自転車ポータルサイト」](https://www.npa.go.jp/bureau/traffic/bicycle/portal/faq.html)の17問と[千葉県警察の自転車の通行ルール](https://www.police.pref.chiba.jp/faq/bicycle.html)の3問 |

予備は松xR氏収集の[JaGovFaqs-22k](https://huggingface.co/datasets/matsuxr/JaGovFaqs-22k/tree/a9fd35ae0f7d984cef7c054cfa6ae68bc7b5d354)から[初回と同じ手順](external-evaluation.md)で抽出しています。[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)を適用し、各原典の情報を残します。

追加分は上記ウェブサイトから質問欄を抽出し、改行タグ・空白を整理して加工します。原本のFAQと回答は再配布しません。出典別の条件は[栃木労働局](https://jsite.mhlw.go.jp/tochigi-roudoukyoku/link_chosakuken_menseki.html)・[警察庁](https://www.npa.go.jp/rules/)・[千葉県警察](https://www.police.pref.chiba.jp/kohoka/help_point01.html)で確認できます。採点・分類・合成はこのプロジェクトが行います。公表元は評価にも実装にも関与していません。

追加の労働者向け一覧では、既存の例・開発用・第1回・予備と同じ掲載ページや資料選びの際に見えた見出しに対応する計27件を除きます。別ページでも既存の質問や先に選んだ質問と数字・表記を除いて似ていれば除外します。追加分の取得時は設問の中身を表示せず、HTMLの構造、質問数と指紋で検査します。サイトの掲載内容が変わると再取得に失敗する場合があります。固定した指紋を上書きして一致とはしません。

## 事前の約束

1. 比較するのは[初回測定の版](https://github.com/muratataturo/japan-law-as-code/tree/1c22e7ef8bfeb25942ff86de1d192257ed53accb)と[手続などを修正した版](https://github.com/muratataturo/japan-law-as-code/tree/a58e3c19cb53ddd542c77d6307eed693cb38bbcd)です。この抽出規約と件数を先にコミットして公開します。その後、質問だけを見て期待値をつけ、両版の予測を見る前に期待値をコミットして公開します。
2. 期待値は実装担当のAIが候補版の公開仕様を読んで決めます。独立した人の判定は含みません。以前に同じ分野の説明を参照している場合があり、予備の設問も含めて開発中に似た表現を一切見ていない保証はありません。
3. 初回と同じ[対象範囲の理由](../checks/external/labels/plan.json)とテーマIDを使用します。複数の依頼のうち一部だけ計算できる場合はそのテーマを指定し、混在と記して理由を残します。制度名だけが共通で、知りたいことが別なら計算を始めません。
4. 制度案内については、少なくとも一つの明示された問いに直接の答えを含む案内IDの集合を別に付けます。案内があっても計算が不要なら計算対象の集合は空です。周辺知識、関連資料のリンクだけ、明示された地域や制度が違う場合は正解にしません。元のFAQの回答は採点に使いません。
5. 期待値を付けた後、[既存の合成方法](../checks/external/pair.ts)で別件の2問をつなぎます。混在を除いた3群の行を連結し、異なる2テーマの組と、1テーマと対象外の組に分けます。原問との重複があるため588問の集計に加えません。
6. 公開後の修正は別の検査として示します。誤った割り当てや重複が後から分かっても、この時の結果は保存します。

## 採点すること

- 主な指標は、計算対象内でのテーマ完全一致、対象外での誤開始、自動で選んだ質問のうち完全一致した割合です。集合ごとに実数と分母を示します。提案だけ、資料の表示だけ、条文検索だけのときは自動開始に含めません。母数ゼロは未測定です。
- 不足・余分なテーマや混在、候補まで見ると必要なテーマがそろうかも調べます。合成はテーマ集合の一致と、各原問への順番どおりの割り当てを区別します。
- 案内の一致は修正した版で、出した案内のうち期待に含まれた割合と、期待した案内のうち提示できた割合を質問と案内IDの組で数えます。原問と合成は別集計です。
- この検査から法解釈や金額の正しさ、回答全体の解決率、質問を聞き返した後の成否は分かりません。質問群の構成も実際の利用頻度とは異なります。労働と自転車の件数が少ないことにも注意してください。

## 質問の範囲を再現する

```sh
npm ci
npm run external:sample -- download
npm run external:municipal -- download
npm run external:second -- download
VERIFY_SECOND=1 node --test test/external-second.test.ts
```

取得と検査は質問を表示しません。採点者用のファイルを書き出す場合は `npm run external:second -- reserve`、`work`、`bicycle` のいずれかを指定します。原本と書き出しはGit管理外の `.local/external` に置きます。
