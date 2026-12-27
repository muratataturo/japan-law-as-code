# 反則金と基礎点数を、質問から原表までたどる

[32問の検証レポート](https://muratataturo.github.io/japan-law-as-code/#results/traffic)　[Askで聞く](https://muratataturo.github.io/japan-law-as-code/#ask)　[表全体](https://muratataturo.github.io/japan-law-as-code/#laws/traffic)　[ログを照合](https://muratataturo.github.io/japan-law-as-code/#logs)

> 年収5000万円の会社員の税金と、普通車の無灯火と泥はね運転の反則金と点数をそれぞれ知りたい

[この質問を開く](https://muratataturo.github.io/japan-law-as-code/#results/traffic/salary) → 「この質問を相談する」 → 「反則金と基礎点数を確認」。年収は給与の試算にだけ使います。交通の欄では、車種・違反名と対象になる表を確認します。収録時点は2026年12月18日です。

<p>
 <img width="31%" src="screenshots/traffic-ask-mix.png" alt="年収5,000万円を給与の入力候補にし、反則金と基礎点数の2項目も示す"/>
 <img width="31%" src="screenshots/traffic-ask-both.png" alt="無灯火と泥はね運転を別々に表示し、対応する点数の行がない場合も区別"/>
 <img width="31%" src="screenshots/traffic-ask-source.png" alt="無灯火の法的な定義、反則金と点数表の行・列を開く"/>
</p>

## 二つの表を読み分ける

通常の単独違反についての例です。違反の成立、実際の取締り、刑事罰や行政処分の結果は確定できません。下の金額は実際の納付額を予測するものではありません。

| 入力 | 反則金表の普通車欄 | 基礎点数表 | 確認するところ |
| --- | ---: | ---: | --- |
| [無灯火](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f18-16/car) | 6,000円 | 1点 | 施行令別表第六と別表第二。警視庁の反則金表56行3列と点数表84行2列 |
| [泥はね運転](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f18-26/car) | 6,000円 | 対応行なし | 反則金表66行3列。無灯火の点数を流用しない |
| [警音器吹鳴義務違反](https://muratataturo.github.io/japan-law-as-code/#results/traffic/duty) | 6,000円 | 1点 | 鳴らす義務のある場所や状況か |
| [警音器使用制限違反](https://muratataturo.github.io/japan-law-as-code/#results/traffic/use) | 3,000円 | 対応行なし | 法令上の義務や危険防止のためのやむを得ない使用か |

行・列は見出しを除いた収録データの先頭から1で数えます。[警視庁の反則金表](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html)の単位は千円です。[警視庁の点数表](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/gyosei/seido/tensu.html)では通常の基礎点数の欄を読みます。「対応行なし」はこの照合で対応を確認できなかったという意味です。0点・0円を補いません。車種に対する「＊」、高速道路を通行できない車種、反則者の除外事由も区別します。

## 曖昧なときは選んでから表示する

- [クラクション](https://muratataturo.github.io/japan-law-as-code/#results/traffic/horn)は「鳴らさなかった」と「鳴らした」を区別します。[警察庁の教則53頁](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=53)と道路交通法54条を参照します。「初心者マーク」も表示義務と保護義務を分けます。
- [後部座席のシートベルト](https://muratataturo.github.io/japan-law-as-code/#results/traffic/seat)は、一般道か高速道路かを確認します。後部座席での違反について、基礎点数が付くのは高速自動車国道・自動車専用道路に限られます。一般道でも着用義務があります。[警察庁の説明](https://www.npa.go.jp/bureau/traffic/anzen/seatbelt.html)と施行令別表第二の備考で確認できます。
- [自転車の15歳](https://muratataturo.github.io/japan-law-as-code/#results/traffic/minor)と[16歳](https://muratataturo.github.io/japan-law-as-code/#results/traffic/sixteen)を比べられます。反則制度の年齢条件と交通ルールの適用を区別します。[警察庁の自転車FAQ](https://www.npa.go.jp/bureau/traffic/bicycle/portal/faq.html)を参照します。
- [罰金だけを聞いた場合](https://muratataturo.github.io/japan-law-as-code/#results/traffic/criminal)は反則金を回答として出さず、制度の違いを案内します。事故・飲酒・無免許などの疑い、[同時の違反や合計](https://muratataturo.github.io/japan-law-as-code/#results/traffic/sum)の質問では表の数字を保留します。
- [支払い方だけ](https://muratataturo.github.io/japan-law-as-code/#results/traffic/payment)や、商品の値段、外国の制度、旧制度を尋ねる例では表を開きません。未収録や曖昧な質問がすべて見分けられるわけではありません。

<p>
 <img width="31%" src="screenshots/traffic-ask-choose.png" alt="クラクションの使い方を2候補から選ぶ"/>
 <img width="31%" src="screenshots/traffic-ask-rear.png" alt="座席と道路による点数の扱いを切り替えて確認する"/>
 <img width="31%" src="screenshots/traffic-ask-list.png" alt="初期表示の検査を一覧から選ぶ"/>
</p>

## 検証の手順

1. [検証レポート](https://muratataturo.github.io/japan-law-as-code/#results/traffic)で、複合・単独・聞き返し・保留・表示しない例から選びます。[正解とした初期状態](../checks/traffic-prompts.ts)は手書きです。候補と順序、車種、金額、基礎点数、保留理由、指定した場合は同時に開く個別判定も照合します。
2. 質問画面で車種や候補を選び、「根拠と原表を見る」で該当箇所を開きます。「対象になる人と算定の条文」で道路交通法125条1〜3項と施行令45条1項・33条の2第3項の本文を確認できます。原表は[道路交通法施行令](https://laws.e-gov.go.jp/law/335CO0000000270)、反則者の定義は[道路交通法](https://laws.e-gov.go.jp/law/335AC0000000105)に収録されています。
3. 「参照ログを保存」で `jp-law-traffic/v1` のJSONを保存し、履歴タブの「ログを照合」に読み込みます。車種選択前や保留の場合も記録できます。元の質問、氏名、給与額、端末の識別情報は含めません。給与や他の個別判定はそれぞれのログで確認します。
4. 端末で再現する場合は、同じ版を取得して次を実行します。

```sh
node scripts/law.ts verify ./traffic-XXXXXXXXXX.json
node --test test/traffic-lookup.test.ts
npm run e2e -- e2e/traffic-lookup.spec.ts
```

[検証コード](../src/traffic-record.ts)は入力候補と選択から表を引き直し、原表の位置・値・版・条文・参照先と保留理由を照合します。ハッシュを付け直しても、選択と異なる金額や出典を混ぜた記録は一致しません。選択そのものを別の有効な選択に置き換えて記録全体を作り直すことはできます。署名や本人確認の機能はありません。元の質問の解釈が正しいかは、質問例と入力欄を見比べてください。

## 数えたもの

- [分類と表のテスト](../test/traffic-lookup.test.ts)で施行令の反則金109種別と基礎点数132種別を確認し、警視庁の掲載名も合わせて延べ451通りを照合します。同じ名称や同一対象の重複を含み、451種の独立した違反を意味しません。
- 反則金109種別 × 6車種の654欄で、金額がある544欄、対象外88欄、高速道路の通行制限で使わない22欄を区別しました。金額があるうち通常の基礎点数を対応させたのは444欄です。別に基礎点数表132行を直接照合します。
- [画面のテスト](../e2e/traffic-lookup.spec.ts)で同じ質問を別件として入力し、異なる車種を保持できることも検査します。名前を含む候補は最大12件、同じ種別・車種の重複はまとめます。
- 既存の個別判定が担当する違反はそちらを優先します。独立した原表の参照は判定ルール数にも、既存の複合質問の完全一致件数にも足しません。32問は開発で使った例です。未知の相談の評価は[別の手順](ninth-policy.md)で行います。
