# 説明と試算を区別する

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)で試せる、2026年12月18日時点の例です。金額の計算、一般的な説明、対象外の確認先を分けます。質問の中のすべての名詞について一つずつ判定を始めると、誤った前提の試算を出すことがあります。

## 金額と税務上の扱い

| 入力例 | 最初の応答で確認すること |
| --- | --- |
| 出産手当金と出産育児一時金は妻の配偶者控除の合計所得金額に入れる？ | [健康保険法に基づく2給付の扱い](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1191_qa.htm)と、健康保険法62・101・102条、所得税法83条。支給額や出産日を尋ねません。 |
| 出産手当金の日額はいくら？ 配偶者控除の所得に入れる？ | 税の説明と日額の条件を両方表示。標準報酬月額等を確認します。 |
| 非居住者です。年収5000万円の税金は？ | [所得税の課税範囲](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2010.htm)と確認先を提示。国内居住者の給与モデルで年収から試算しません。 |
| 妻は非居住者です。私は日本に住む会社員で年収5000万円。税金は？ | 本人と配偶者を区別。本人の給与年収を読み取り、試算の前提の確認に進みます。家族や国外の個別控除は試算範囲に含まれません。 |
| 在職中の役員退職慰労金は退職所得になる？ | [制度廃止時の事例](https://www.nta.go.jp/law/shitsugi/shotoku/02/17.htm)に限った説明。株主総会の決議が経緯に出ても、必要な賛成票の計算を始めません。 |

## 相続人の続柄

「甥は相続税法第18条（相続税額の加算）の適用がない？」と聞くと、本文を参照できるリンクと、[国税庁の続柄の例](https://www.nta.go.jp/law/shitsugi/sozoku/07/02.htm)が表示されます。質問の単語から家系図を確定せず、代襲・養子縁組の有無と財産を取得した人の続柄を確認します。

[相続放棄後に遺贈で取得した事例](https://www.nta.go.jp/law/shitsugi/sozoku/07/01.htm)と[相続時精算課税を使った孫養子の事例](https://www.nta.go.jp/law/shitsugi/sozoku/16a/12.htm)は通常の判定だけでは扱えません。「代襲して相続人になった」という条件が当てはまるか、贈与時と相続時の続柄が変わっていないかを原典で確認してください。

## 同じ単語を使う異なる相談

| 手がかり | 質問の違い |
| --- | --- |
| 何歳から | 自分が飲酒できる年齢と、[酒販店の確認や表示](https://www.nta.go.jp/taxes/sake/qa/13/54.htm) |
| 子どもの同意 | 未成年者の契約と、[個人情報の取扱いへの同意](https://www.ppc.go.jp/all_faq_index/faq1-q1-62/)、[両親による開示請求](https://www.ppc.go.jp/all_faq_index/faq7-q5-3-5_/) |
| 購入 | [個人向け国債の取扱い](https://www.mof.go.jp/jgbs/individual/kojinmuke/main/how_to_buy/)と、取引の取消し |
| マンション | 賃貸借の期間と、[完成前の売買契約の取得時期](https://www.nta.go.jp/law/shitsugi/joto/05/09.htm)、[役員社宅の賃料](https://www.nta.go.jp/law/shitsugi/gensen/03/29.htm) |
| 雇用 | 雇用保険の加入と、[事業主の助成金の要件](https://www.mhlw.go.jp/content/001672064.pdf#page=1) |
| 支給開始年齢 | 年金を受け取る条件と、[継続雇用のかつての経過措置](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/koyou/koureisha/topics/tp120903-1.html) |

## 確認する方法

- [文脈の切り分け](../src/consult/plan/context-goals.ts)と[出典付きの説明](../src/consult/context-guides.ts)は別に記録しています。説明の「案内と根拠を保存」から、質問本文を含まないJSONを保存できます。
- [言い換え、複数の用件と語順](../test/context-goals.test.ts)と[画面からの聞き返し・保存](../e2e/context-goals.spec.ts)を検査します。メニューから手動で開いた計算は、適用条件を別途確認してください。
- [第2回の結果](external-second-results.md)を見た後に加えた対策です。この設問を再利用した結果は初見での精度から分けます。扱えるテーマを選べても案内が正しいとは限りません。
