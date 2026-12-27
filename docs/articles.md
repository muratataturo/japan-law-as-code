# 条文の確認と適用の判定

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)で「民法709条と710条を見せて」と聞くと、両方の本文を順に開けます。事例や判定がない条文も対象です。「第34条」だけなら法令名を確認します。キーワードから探す場合は[本則を検索](https://muratataturo.github.io/japan-law-as-code/#laws/text)を選んでください。

<p><img src="screenshots/consult-articles.png" width="252" alt="民法709条と710条を続けて表示"> <img src="screenshots/consult-law-facts.png" width="252" alt="労基法34条の本文を開ける状態で、休憩を除いた勤務時間を質問"> <img src="screenshots/article-search.png" width="252" alt="収録本則の検索、法令の選択と入力例"></p>

画面は[1c22e7e](https://github.com/muratataturo/japan-law-as-code/tree/1c22e7ef8bfeb25942ff86de1d192257ed53accb)での操作です。

| 入力する例 | 確認する点 |
| --- | --- |
| 道交法第７１条の３第３項 | [道路交通法の指定した項](https://muratataturo.github.io/japan-law-as-code/#laws/text/traffic/71_3/3)を表示。根拠と使用例も開ける |
| 労基法34条で、8時間勤務の休憩は何分？ | 条文は折りたたみ、実労働や休憩など判定に必要な条件を質問 |
| 民法39条 | [まとめて削除した範囲](https://muratataturo.github.io/japan-law-as-code/#laws/text/civil/39)を表示 |
| 道路法32条と道交法77条 | [道路の占用](https://muratataturo.github.io/japan-law-as-code/#laws/text/roadlaw/32)と[道路の使用](https://muratataturo.github.io/japan-law-as-code/#laws/text/traffic/77)を別の法令で読む |
| 法定養育費省令2条と民法766条の3 | [法務省令](https://muratataturo.github.io/japan-law-as-code/#laws/text/childSupport/2)の正式名に含まれる条番号を別の指定に数えない |
| 著作権法30条 | [著作権法の条文](https://muratataturo.github.io/japan-law-as-code/#laws/text/copyright/30)を表示 |
| 情報公開法1条 | 名称索引に同じ略称を持つ法令が複数あるので、対象を確認する |
| 森林法1条 | この版では名称索引にあるため、e-Govに案内 |
| 旧民法709条、未収録の附則、労基法34条999項 | 過去の版や本則と附則の違い、項の不一致を示して本文を保留 |

## 収録の範囲

| 画面 | 2026年12月18日版 | 用途 |
| --- | ---: | --- |
| [法令を探す](https://muratataturo.github.io/japan-law-as-code/#laws) | 9,593件 | 名称・略称・版を検索。未施行、廃止なども含む |
| [根拠を読む](https://muratataturo.github.io/japan-law-as-code/#laws/articles) | 2,935項 | 判定用に選定した本則2,835項と附則100項（制定時41項、改正時59項）から事例や検査行へ |
| [本則を検索](https://muratataturo.github.io/japan-law-as-code/#laws/text) | 173法令の76,091項 | その173法令の本則を横断検索し、条文全体と前後の条文を読む |

判定用の96法令の本則2,835項は両方に含まれます。金融商品取引法や医薬品医療機器等法など[追加の77法令](../scripts/additional-volumes.ts)は、本則の検索・参照専用です。76,091項のすべてについて個別事案に適用できるわけではありません。収録した本則は[法令別の一覧](../data/articles.lock.json)にある30,232行です。条の要素が30,229行、条番号がない本則が3行です。削除の範囲をまとめた171行はそのまま数え、仮想の条文を作っていません。

[デジタル庁 e-Gov 法令API](https://laws.e-gov.go.jp/api/2/swagger-ui/)で各法令の履歴IDを指定し、[本則の抽出](../scripts/articles.ts)と[整形](../scripts/law-text.ts)を行いました。読み仮名、項番号の重複表示、表の罫線などを省き、号や段落の改行を整えています。表・式・図のある585項は配置の注意を表示します。本則外の別表、附則や経過措置、施行日、判例の解釈はe-Govや担当機関の資料でも確認してください。

## 入力と検索の限界

- [番号の読取り](../src/consult/articles.ts)は法令名、略称、漢数字、全角数字、枝番号、項を扱います。条ごとに指定し、一度に6件までです。号を指定した場合もその号が実在することは保証できないため、条または項全体を表示し、注意を示します。自由な言い換えや引用の省略には未対応のものがあります。
- [本則の検索](../src/article-search.ts)は同じ条の中での文字列の一致を調べます。スペース区切りの語はすべて必要です。法令を指定した場合は空欄のまま検索すると、その本則を順に読めます。抜粋は検索用に文字幅や空白を整えている場合があります。本文は結果の行を開いて確認します。
- 質問文や検索語をサーバーへ送信する処理はありません。本文ファイルは閲覧時に法令単位で取得するため、配信元にはどの法令ファイルを取得したかが伝わります。全173法令の本文は合計約51.5 MBです。照合に失敗した法令は検索や表示から外し、エラーにします。

## 保存した参照記録の照合

本文の「参照記録」でJSONを保存できます。記録は法令ID・版・本則ファイルのSHA-256・指定した条と項・照合した本文などを含み、質問文や個別の判定を含みません。[履歴](https://muratataturo.github.io/japan-law-as-code/#logs)の「ログを照合」またはコマンドで、同じ版から再生成できるか検査します。一致は署名、発行者の証明、法的な適用判断を意味しません。番号を指定して別の正当な参照記録を作り直すことはできます。

```sh
npm run articles:check
npm run articles:verify
npm run article:verify -- path/to/reference.json
node --test test/read-article.test.ts
npm run e2e -- e2e/read-article.spec.ts
```

`articles:check` はローカルのファイルと法令別のハッシュ、件数、判定用の本文を検査します。`articles:verify` は全173法令を再取得して再整形し、保存済みのファイルと照合します。[単体検査](../test/read-article.test.ts)では各条・各項に正式名と番号からたどり着けるか、[ブラウザー検査](../e2e/read-article.spec.ts)では参照記録の差し替え、通信失敗、本文の欠損、再読込みなども検査します。自然文の相談テーマを初見で選べるかは[別の検査](external-evaluation.md)です。
