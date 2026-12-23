# 退職・引っ越し・子育ての手続き

[相談を開く](https://muratataturo.github.io/japan-law-as-code/#ask) で質問を入力します。氏名、保険証の番号、住所、病名は不要です。画面は2026年12月18日時点の制度を扱います。

<p><img src="screenshots/life-health.png" width="246" alt="退職後の健康保険を申し出る先と期限の一覧"> <img src="screenshots/life-coverage.png" width="246" alt="医療費を全額支払った場合に受診時の加入先を質問"> <img src="screenshots/life-receipts.png" width="246" alt="国保を選んだ後に現れる書類のチェック欄と公的資料へのリンク"></p>

[加入・脱退と手当の開始月の例](households.md)では、任意継続の満了日、国保の届出の14日目、児童手当の増額請求の15日目を画面で確認できます。

## どこへいつまでに届けるか

> 会社を辞めて健康保険の資格を失った。どこで手続きする？

まず [協会けんぽの3つの選択肢](https://www.kyoukaikenpo.or.jp/faq/voluntary_continuation/001/) を見比べます。通常の退職で資格を失った日を基準にします。新しい勤め先で加入する場合などは個別に確認してください。

| 選択肢 | 相談先 | この画面で確認できる範囲 |
| --- | --- | --- |
| 市区町村の国保 | 住所地の役所 | [国保に入る場合の14日目](https://muratataturo.github.io/japan-law-as-code/#rule/nhi)。勤務先の保険や家族の扶養に入る予定があるか確認 |
| 任意継続 | 退職前の保険者 | [申出期限と継続加入期間](https://muratataturo.github.io/japan-law-as-code/#rule/voluntary)。申出は原則20日以内 |
| 家族の被扶養者 | 家族の勤務先 | [今後の見込み収入と続柄などの確認](https://www.nenkin.go.jp/service/kounen/tekiyo/hihokensha1/20141202.html)。認定の可否や個別の保険料は未判定 |

同じ人の退職日を使う場合も、[両方の手続きを並べた例](https://muratataturo.github.io/japan-law-as-code/#results/compound/health-options) では、それぞれの前提を確認します。実際に二つの健康保険へ同時に加入することを勧める表示ではありません。

## 一文に複数の質問があるとき

> 年収5000万円のそれぞれの税金と、病院で医療費を全額立て替えた時の申請先を知りたい

給料と受診時の保険を別々に聞きます。給与の情報を補って試算し、医療費の質問に戻ってから加入先を選べます。医療費控除、手取りへの影響など二つがつながる質問は切り離さず、試算できる範囲を確認します。

[税金と退職後の健康保険を一緒に聞く画面](screenshots/life-salary.png) では、「年収5000万円のそれぞれの税金と、退職後の健康保険の手続きを教えて」に対し、給与の年収を読み取ってから、国保と任意継続で確認する条件を並べます。

| 受診時の保険 | 相談先と必要書類の例 |
| --- | --- |
| 市区町村国保 | [長岡京市の例](https://www.city.nagaokakyo.lg.jp/0000001530.html)。全額を支払ったときの領収書・レセプトと、治療用装具を作ったときの医師の意見書等を分けて表示 |
| 勤務先の健康保険 | [協会けんぽの案内](https://www.kyoukaikenpo.or.jp/application_form/benefit/002/index.html)。組合健保の場合は加入先の指定を確認 |
| 後期高齢者医療 | [新宿区の例](https://www.city.shinjuku.lg.jp/hoken/koreiiryo01_002017.html)。支給の可否や金額は広域連合が審査 |

「案内と根拠を保存」で、書類の説明、確認した条文の本文と出典、公的資料のリンクを保存します。チェック欄の状態も、質問文も保存されません。「療養費を支払うのでATMへ」と電話で言われた場面では、申請案内より [詐欺への注意](https://www.npa.go.jp/bureau/safetylife/sos47/case/refund/) を優先します。

## 同じ言葉が出ても結論を分ける例

| 質問 | 確認すること |
| --- | --- |
| 進学で他県に転出する娘の国保は？ | 修学による転出と生活費の負担を確認。[修学の特例](https://www.city.asaka.lg.jp/soshiki/59/marugaku.html) |
| 会社員の夫が75歳。扶養されていた私の健康保険は？ | 夫と家族の保険を分け、家族が改めて加入する手続きを案内。[川口市](https://www.city.kawaguchi.lg.jp/faq/kenko_kaigo/syogai/18029.html) |
| 65歳になった直後に介護保険料の納付書が届いた | 誕生日の前日の属する月と、実際に引き落とされた月を区別。[ひたちなか市](https://www.city.hitachinaka.lg.jp/fukushi/kaigo/1005455/1005459.html) |
| 高校生の子が就職。児童手当をもらえる？ | 親の監護・同一生計を確認。就職だけで除外しない。[京都市](https://www.city.kyoto.lg.jp/hagukumi/page/0000322669.html) |
| 大学生年代の兄が就職。第3子のカウントは？ | 兄の分の支給と、下の子の順位を決める人数を分ける。[津幡町](https://www.town.tsubata.lg.jp/page/1742.html) |
| 児童手当を受給中。次の子が生まれたら？ | 出生届のほかに増額の手続きが必要か確認。新規認定用の日付計算に流用しない。[こども家庭庁](https://www.cfa.go.jp/policies/kokoseido/jidouteate/annai) |
| 転入届と婚姻届はどちらを先に？ | 手続きの目的を分け、姓の変更履歴の扱いを案内。[高石市](https://www.city.takaishi.lg.jp/faq/kosekishomei/tennyukonin.html) |

## 検証

[質問の判別](../src/router/life.ts) と [制度・手続きの説明](../src/consult/life-guides.ts) は、個別の金額や期限を計算する [ルール](../src/rules/medical.ts) から分けています。窓口案内の文章や質問の読み取りに形式証明は付いていません。市区町村の資料は例示した地域の取扱いです。

[開発中に作ったテスト](../test/life.test.ts) では71文を3形式で、別の意味の50文と合わせて照合します。複合質問、誰の何歳か、保険を選び直したときの回答も検査します。未見の正答率を推定する標本には含めません。[画面の検査](../e2e/life.spec.ts) では、補足前の給与の試算が消えないことと、書類のチェック前後で保存した記録のバイト列が同じことを検査します。

```sh
node --test test/life.test.ts test/subject-details.test.ts test/guides.test.ts
npm run guides:check
npm run build
npm run e2e -- e2e/life.spec.ts e2e/subject-details.spec.ts
```
