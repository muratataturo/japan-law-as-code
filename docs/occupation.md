# 職場の健診と休養設備を比べる

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)に「勤務先での健診」と入れると、[確認したいことを選べます](screenshots/occupation-ask.png)。会社名や氏名、病名や検査値を記入する必要はありません。判定の下にある比較例を開くと、別の条件での結果とその根拠を読めます。元の相談の回答は変わりません。

<img src="screenshots/occupation-minute.png" width="304" alt="通常週40時間の職場で週29時間59分の場合と、1分増えた場合を比較"> <img src="screenshots/occupation-threshold.png" width="304" alt="常時49人の事務所で女性が29人、30人の境目を比較">

## あと1分、あと1人で何が変わるか

| 入力する例 | 確認すること |
| --- | --- |
| 通常業務の無期雇用のパートは週29時間59分、通常の労働者は週40時間。健康診断の対象ですか？ | 直接雇用で同じ事業場、同種業務なら、週30時間が4分の3の線です。週29時間59分は線の手前です。おおむね2分の1以上で実施が望ましい場合を区別し、受診できないとは決めません。有期雇用では契約や更新の見込みも確認します。[厚労省の通達](https://www.mhlw.go.jp/web/t_doc?dataId=00tc4731&dataType=1&pageNo=1) |
| 事務所で常時49人です。男女別の休養室は必要ですか？ | [女性の人数を尋ねます](screenshots/occupation-count.png)。総数50人以上、女性30人以上の一方に該当すれば横になれる休養室か休養所を男女別に設ける必要があります。総数が29人以下または50人以上なら内数で結論が変わらないので尋ねません。[事務所衛生基準規則](https://www.mhlw.go.jp/web/t_doc?dataId=74089000) |
| 常時49人の事業場で定期健康診断結果報告書は必要ですか？ | [一般の定期健診の報告](screenshots/occupation-filing.png)は常時50人以上の事業場が対象です。実施、記録、通知は別の義務です。有害業務の定期歯科健診の報告には人数の線を使いません。[歯科健診の報告](https://www.mhlw.go.jp/web/t_doc?dataId=00tc6726&dataType=1&pageNo=1)、[提出方法](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/denshishinsei_00002.html) |

## 回数、記録、費用を別々に確かめる

- [健診の間隔](screenshots/occupation-period.png)は通常業務、特定業務、歯に有害な業務を区別します。夜勤と書かれていても、該当する業務への常時従事を確認します。雇入れ時に前の健診を使う場合は、受診から3か月を経過する前の雇入れと結果を証明する書面が条件で、対応する検査項目に限ります。[健診の法令と項目](https://www.mhlw.go.jp/content/11201250/001418970.pdf#page=4)
- [健診後の会社の対応](screenshots/occupation-opinion.png)では、個人票の5年保存、会社が実施した健診の本人への通知、有所見者の医師等への意見聴取を分けます。会社が実施した日から3か月、同等の受診を証明する書面の提出から3か月、深夜業の自発的健診で要件を満たす場合は書面の提出から2か月と起点も表示します。特殊健診にはこの保存期間を転用しません。[労働安全衛生規則](https://www.mhlw.go.jp/web/t_doc?dataId=74003000&dataType=0&pageNo=2)
- [会社が負担する費用と受診中の賃金](screenshots/occupation-wage.png)は別の論点です。一般健診と特殊健診の扱いも分けています。[厚労省の賃金の説明](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/roudoukijun/faq/2.html)、[長崎労基署の資料](https://jsite.mhlw.go.jp/nagasaki-roudoukyoku/content/contents/nagasaki-22083102.pdf#page=1)
- [休む場所](screenshots/occupation-places.png)は休憩設備、横になれる休養室、仮眠の場所、立ち作業で使ういすを選びます。実際に使う場所が事務所か、別の作業場かも確認します。[厚労省の設備の解説](https://www.mhlw.go.jp/content/11300000/000905329.pdf#page=6)
- [年収5000万の税金。入社時健診は省略可能？ 雇用保険の資格取得届はいつまで？](screenshots/occupation-salary.png)では、年収は税額の試算の候補だけに使います。健診と届出はそれぞれの条件を確認します。

## 検証の範囲

[実装](../src/rules/occupation.ts)に対し[公開90例](../checks/occupation.ts)、生成124,582件、複合26組を追加。総数と内数の関係、1分単位での比較、保存と意見聴取の違いなどを検査しています。Leanに21定理を加え、47,268行をTypeScriptの結果と照合します。数式や分岐についての検査で、法律の解釈や自然言語の理解を保証するものではありません。

[質問の開発用試験](../test/occupation.test.ts)は対象105問、周辺80問、入力候補65例です。最初は対象87問の一致、周辺8問の誤反応、候補3例の差があり、修正後はこの組で全件一致。既に見て調整した質問です。[画面操作9例](../e2e/occupation.spec.ts)と、総数が変わったときや途中で答えを直したときの値の破棄も別に検査します。
