# 道路交通と年齢の質問を試す

[道路の維持や規制、青切符、車種の比較](seventh-road.md)に相談例と第7回の再検査をまとめました。初見の記録も別に確認できます。

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask) の「ほかの質問例を見る」から始められます。法令基準日は2026年12月18日です。特例や取締りの見込み、事故の過失割合を判定するものではありません。

[道路の質問をまとめて聞く](road-questions.md)では、乗り物の聞き返し、スマホ・イヤホン・傘の扱い、事故と道路損傷の連絡先、出典の保存を画面で確認できます。

## 信号が書かれていないときの聞き返し

[相談画面](https://muratataturo.github.io/japan-law-as-code/#ask) で「歩行者が横断歩道を渡ろうとしているとき、車で先に通過してもいい？」と入力してください。歩行者の動作だけを仮入力し、先に信号や手信号の有無を聞きます。「どちらもない」で進むと、[道路交通法38条1項](https://muratataturo.github.io/japan-law-as-code/#laws/text/traffic/38/1) による確認に進めます。信号あり・不明では、この無信号の条件で一時停止の結論を出しません。

- 写真の中身を読み取る機能はありません。本文に普通自転車専用通行帯などの名前があるときは、その制度の説明と図についての補足欄を一緒に表示します。
- 「青信号で自転車は直進と右折ができる？」で信号の色は読み取ります。進む方向を決めつけず、直進についての条件と右折の説明を分けます。
- 自転車に乗ったまま横断歩道を渡るときは、付近の自転車横断帯や、歩行者の正常な交通を妨げるおそれを確認します。[道路交通法25条の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/text/traffic/25_2/1)、[警察庁の説明（PDF 45ページ）](https://www.npa.go.jp/bureau/traffic/bicycle/portal/pdf/guide_traffic-rules.pdf#page=45)も参照できます。

### 既知の98問を使った再検査

[初回記録](external-sixth-results.md)を読み、表現や案内を調整しました。表は [PR #178](https://github.com/muratataturo/japan-law-as-code/pull/178) 時点で同じ正解を使った結果です。未使用の質問に対する精度は別途検査が必要です。

| 観点 | 初回 | 修正後 |
| --- | ---: | ---: |
| 必要な判定が過不足なく揃った | 16/31 | 31/31 |
| 必要な案内が過不足なく揃った | 32/51 | 51/51 |
| 判定か案内を用意できた設問で両方の集合が一致 | 33/61 | 61/61 |
| 期待値にない判定を1つ以上開始 | 7/98 | 0/98 |
| 期待値にない案内を1つ以上表示 | 13/98 | 3/98 |
| 事前に指定した入力候補が一致 | 0/10 | 10/10 |
| 指定した入力欄を開き、推測で埋めずに残した | 22/32 | 32/32 |

初回に判定も案内も用意できなかった37問のうち、3問（ish1-3、saitama-5、tottori-14）は上記の乗車横断に関する追加案内です。正解を後から書き換えず、案内の差として残しました。残る34問には判定・案内がありません。画像の補足、制度の対象外、未収録などが含まれます。ここで照合するのは応答の選択と指定した入力欄です。正誤問題の全記述を自動で採点する機能はありません。

[原本とGit履歴の準備](external-sixth-sample.md#原本からの照合)後に `npm run -s external:sixth:practice -- --details` を実行すると、347件すべてについて初回と作業中の版を比較できます。原文は出力しません。`groups.road` は自転車の原問のみで、分子と分母の順です。`extra` に余分な判定と案内、`lost` に初回の集合一致が崩れたID、`all` に別件ごとの照合結果も入ります。今後の版の出力は上の表と異なる場合があります。

## 自転車の車体と通行方法

「普通自転車の条件は？」からは長さと幅を図で見ながら回答できます。「全長1.9m、幅61センチの自転車は普通自転車の範囲ですか」なら、数値を確認して構造が未確認のままでも寸法の超過を判定できます。長さと幅の一方だけが書かれたときは、もう一方を聞きます。1cm未満の端数は丸めずに確認を止めます。

| 相談 | どこまで確かめるか | 試せる例 |
| --- | --- | --- |
| 普通自転車に該当する？ | 長さ190cm以下・幅60cm以下。車輪、座席、側車、制動装置の位置、突出部とけん引を別に確認 | [幅60cmと61cm](https://muratataturo.github.io/japan-law-as-code/#pair/cyclefit-limits/cyclefit-wide) |
| ブレーキは片方でいい？ | 前輪と後輪の制動、規定の舗装路で時速10kmから3m以内に円滑に停止する性能。危険の有無や処罰を断定しない | [両輪と前輪だけ](https://muratataturo.github.io/japan-law-as-code/#pair/cyclebrake-both/cyclebrake-front) |
| 日中もライトが必要？ | 一般道で日没・日出、トンネル内の照明、暗さと視界50m以下の条件。街灯だけから例外と決めない | [日中の明るい場所と濃霧](https://muratataturo.github.io/japan-law-as-code/#pair/cyclelamp-day/cyclelamp-fog) |
| 尾灯があれば反射器材はいらない？ | 夜間等の尾灯の適法な点灯と後方の反射器材を区別。反射光の色が赤か橙でも、所定の条件で後方100mから見えるかを確認 | [尾灯の消灯と点灯](https://muratataturo.github.io/japan-law-as-code/#pair/cyclerear-dark/cyclerear-on) |
| 自転車道以外の車道は使える？ | 自転車道と普通自転車専用通行帯を区別。横断と、やむを得ない事情の例外を確認 | [通常と横断](https://muratataturo.github.io/japan-law-as-code/#pair/cyclepath-usual/cyclepath-cross) |
| 横断歩道で降りる必要がある？ | 自転車横断帯の位置、歩行者や他の車両等の正常な交通を妨げるおそれ。乗っていることだけで適否を判定しない | [横断歩道の状況を比べる](https://muratataturo.github.io/japan-law-as-code/#pair/cyclecross-clear/cyclecross-crowded) |
| 自転車はどのように右折する？ | 通常の交差点を車道から進むときの方法。付近の横断帯、進路、対面する信号を確認 | [二段階右折の際の信号](https://muratataturo.github.io/japan-law-as-code/#pair/cycleturn-open/cycleturn-red) |

[道路交通法](https://laws.e-gov.go.jp/law/335AC0000000105)25条の2・34条・52条・63条の3・63条の6・63条の7・63条の9などを、判定手順の該当箇所から開けます。点灯は[施行令](https://laws.e-gov.go.jp/law/335CO0000000270)18条・19条、寸法や装備は[施行規則](https://laws.e-gov.go.jp/law/335M50000002060)9条の2の2・9条の3・9条の4に照らしています。走る場所の都道府県公安委員会規則、電動アシストの出力特性、罰金の金額、事故の責任割合はこの7判定の範囲外です。ブレーキの異常が疑われるときは乗らず、点検を依頼してください。

[警察庁のルールブック](https://www.npa.go.jp/bureau/traffic/bicycle/portal/pdf/guide_traffic-rules.pdf#page=14)と[教則](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=21)を基に条件を構成した7件を含め、[67件の事例](../src/examples/cycle.ts)を追加しました。計算42件、個別確認10件、情報不足7件、入力エラー8件です。[独立した判定表](../checks/cycle.ts)は入力の欠落や型違いを含む57,243件を比較します。[Leanとの比較](../proofs/README.md#交通の条件と例外)は56,103行です。[従来の1,341件](../checks/versions-cycle.json)で判定・数値・説明・適用範囲・基準日・引用の変更はありません。

[口語84問と周辺の73問](../test/cycle.test.ts)は開発用です。初回は84問中10問で必要な判定が開かず、対象外73問中22問でこの7判定のいずれかが開きました。修正後はこの157問に加えて分類用21問、7ルールの見本とその全42通りの組み合わせも検査します。例として「止まれれば」の一部を一時停止の標識と読んだり、「自転車道を外れる」を道路の損傷と読んだりしないことを確かめました。

### 第6回と同じ基準で再採点した場合

[第6回の正解と予測](external-sixth-results.md)は変更していません。[この7判定を追加した版](https://github.com/muratataturo/japan-law-as-code/tree/00da8cd7c155687ea0898042e93d99e080135de4)を同じ98問で再検査すると、従来からの判定対象は31/31、案内対象は51/51でそれぞれ一致します。以前の期待値にない判定を始めたのは11/98で、うち5問では従来の案内に判定が加わり、両集合の完全一致は56/61です。この差を自動的に正解に数えません。以前は答えを用意できなかった37問のうち、31問には判定も案内もありません。別件の組でも同様に差が出ます。新しい設問に対する精度はこの再検査では測れません。

## 電動アシストと原付

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)で下の文を入力すると、文から拾った情報と、追加で確認したい条件が別々に表示されます。各結果の「判定の詳細・ログを見る」から判定理由・条文・入力と出力を確認できます。

| 入力例 | 何を確認するか | 関連事例 |
| --- | --- | --- |
| 電動アシスト自転車は時速17kmなら人力の何倍まで？ | 一般の二輪で1倍、所定のリヤカーをけん引中の三輪・四輪は3/2倍。比較用のスライダーで速度を変えても入力・記録はそのままです。 | [二輪の上限](https://muratataturo.github.io/japan-law-as-code/#case/assistlimit-seventeen) |
| 二輪の電動アシストで時速11km、補助力は人力の186%です | 上限は13/7倍。185%は範囲内で186%は超過です。端数は丸めず、入力できない場合は確認に戻ります。 | [185%](https://muratataturo.github.io/japan-law-as-code/#case/assistcheck-below)・[186%](https://muratataturo.github.io/japan-law-as-code/#case/assistcheck-rounded) |
| 長さ1.9m、幅60cm、定格0.6kWなら特定小型原付になる？ | 最高速度と、走行中の切替・クラッチ・最高速度表示灯の仕様を確認します。 | [寸法・出力の境界](https://muratataturo.github.io/japan-law-as-code/#case/smallmotor-limits) |
| 特定小型原付は16歳で免許なしでも大丈夫？ 歩道を時速6キロで走れますか？ | 年齢と歩道通行を個別に検査します。特定小型の区分、表示灯の点滅と構造上の上限、車体の状態、標識等と警察官等の指示を確認します。 | [年齢](https://muratataturo.github.io/japan-law-as-code/#case/smallage-boundary)・[速度を出せる設定](https://muratataturo.github.io/japan-law-as-code/#case/smallwalk-limited) |
| モペットの電源を切ってペダルだけで走っても免許が必要？ | 車両の区分と使い方を分けて確認します。押し歩きの取扱いは保留します。 | [ペダル走行](https://muratataturo.github.io/japan-law-as-code/#case/pedaluse-off) |

### 確認できる範囲

- [道路交通法施行規則第1条の3](https://muratataturo.github.io/japan-law-as-code/#laws/text/trafficRules/1_3)の補助比率を指定速度で照合します。ほかの速度での動作、制御の滑らかさ、改造のしにくさ等を含めた車両全体の適合は判断できません。[警察庁の型式認定品一覧](https://www.npa.go.jp/bureau/traffic/bicycle/katashiki.html)と[警視庁の区分説明](https://www.keishicho.metro.tokyo.lg.jp/kotsu/jikoboshi/electric_mobility/pedal.html)も参照してください。
- [警察庁の特定小型原付の交通ルール](https://www.npa.go.jp/bureau/traffic/anzen/tokuteikogata.html)と[国土交通省の性能等確認制度](https://www.mlit.go.jp/jidosha/jidosha_fr7_000058.html)で使用する車両の表示や型式を確認してください。車体の6km/h制限と現在の走行速度を混同せず、歩道の通行指定を推測しません。特定小型原付に該当するかが不明のときは、年齢だけで運転の可否を出しません。
- [警察庁のペダル付き電動バイクの運転に関する通達](https://www.npa.go.jp/laws/notification/241031newmobility.announcement.pdf)の適用場面は道路上の使用です。免許の保有状況、処罰や個別の事故責任までは扱いません。

### 検算の記録

[6ルール](../src/rules/mobility.ts)に[74事例](../src/examples/mobility.ts)を追加しました。[旧版との比較](../checks/versions-mobility.json)では、既存1,408件について判定、出力、文面、適用範囲、基準日、根拠に変更はありません。[生成入力](../checks/mobility.ts)と[画面の再現手順](../e2e/mobility-rules.spec.ts)は独立に実行できます。

第6回の自転車98問での再検査では、従来の判定対象31問と案内対象51問でそれぞれ必要な集合に一致しました。以前の期待値に含まれない判定が始まったのは、開発中の [fb1b54f](https://github.com/muratataturo/japan-law-as-code/commit/fb1b54f) で13問、[公開版 a283808](https://github.com/muratataturo/japan-law-as-code/commit/a283808) で11問です。従来から判定または案内の対象だった61問のうち、両方が過不足なく一致したのは56問です。初回の評価と現在の対応範囲を区別し、追加の判定を自動で正解には数えません。

## 信号や最高速度などを確認する

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)に質問を入れ、提案された条件を確認・訂正します。次の事例リンクから同じ入力、該当する条文、判断の手順までたどれます。

| 質問例 | 分けて確認する条件 | 試せる事例 |
| --- | --- | --- |
| 赤点滅は止まる？ | 該当する対面信号と、直進する車両・横断を始める歩行者を区別。黄の点灯は、信号が変わった時点で安全に停止できるかを確認 | [自転車と歩行者](https://muratataturo.github.io/japan-law-as-code/#pair/lightphase-cycle/lightphase-walker)・[黄の点灯の例外](https://muratataturo.github.io/japan-law-as-code/#case/lightphase-near) |
| 生活道路は30キロ制限？ | 2026年9月1日以降の普通乗用車。標識や標示の指定、道路の区分、中央線・車両通行帯・往復分離を確認。道の呼び名や質問中の数字だけでは決めない | [指定なしと40km/hの指定あり](https://muratataturo.github.io/japan-law-as-code/#pair/speedlimit-local/speedlimit-marked)・[道路区分が不明](https://muratataturo.github.io/japan-law-as-code/#case/speedlimit-unknown) |
| バック中も後席はベルトが必要？ | 後退の例外は運転者本人。同乗者の疾病や健康上の事情などは別に確認 | [運転者と後席](https://muratataturo.github.io/japan-law-as-code/#pair/seatbelt-backing/seatbelt-passenger) |
| 固定したスマホを注視していい？ | 通話と注視、走行と完全停止を区別。短い視線が注視に当たるかを秒数から推定しない | [自転車での注視](https://muratataturo.github.io/japan-law-as-code/#case/drivephone-gaze)・[短い視線](https://muratataturo.github.io/japan-law-as-code/#case/drivephone-short) |
| お酒を飲んだ翌朝、運転していい？ | 時間だけで酒気の有無を決めない。運転に加えて車の貸与、酒の提供、送迎を求めて同乗する条件を区別 | [残酒が不明](https://muratataturo.github.io/japan-law-as-code/#case/drivealcohol-sleep)・[同乗](https://muratataturo.github.io/japan-law-as-code/#case/drivealcohol-ask) |
| 急ブレーキが違反になるのは？ | 急停止・急減速の別と、危険防止のためやむを得なかったかを確認 | [回避できた場合とやむを得ない場合](https://muratataturo.github.io/japan-law-as-code/#pair/hardbrake-avoidable/hardbrake-safe) |
| 自転車は何台並んで走れる？ | 並進可の指定、普通自転車か、2台か。3台以上なら指定が未確認でも例外にならない | [2台と3台](https://muratataturo.github.io/japan-law-as-code/#pair/sidebyside-pair/sidebyside-three) |

[警察庁の教則](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=93)、[生活道路](https://www.npa.go.jp/bureau/traffic/seikatsudouro/seikatsudoro.html)、[シートベルト](https://www.npa.go.jp/bureau/traffic/anzen/seatbelt.html)、[端末の使用](https://www.npa.go.jp/bureau/traffic/keitai/info.html)、[飲酒運転](https://www.npa.go.jp/bureau/traffic/insyu/info.html)を参照。現地の表示、危険の有無、酒気や健康状態をソフトウェアで認定できません。事故の責任・処分や反則金の額も判定の対象外です。

[事例65件](../src/examples/travel.ts)のうち7件は公的な表や解説から条件を構成したものです。公的機関が作成・認証した判定ではありません。[全242組の独立した判定表](../checks/travel.ts)と[Leanの13定理](../proofs/README.md)を使い、保留82組と計算160組を確認しました。[既存1,276件](../checks/versions-travel.json)では判定・数値・説明・適用範囲・基準日・引用に変化はありません。

[口語84問と対象外の例](../test/travel.test.ts)は開発中に読み取りを直した文です。初見時は84問中60問で目的の判定を選択しました。修正後は84問に加え、7テーマを組み合わせた全42順で、別の質問から条件を取り違えないかを検査します。これらは回帰テストであり、未知の質問の精度推定には使えません。

## 歩く人、止まっている車、走っている車を分ける

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)で次の文を試せます。横断歩道が同じでも、何をしようとしているかで要件が違います。

> 横断歩道で歩行者がいたら一時停止は必要？ 横断歩道の直前で止まっている車の前に出る時と、横断歩道の手前で走行中の車を追い抜く時は？

| 場面 | 入力で確かめること | 根拠と事例 |
| --- | --- | --- |
| 信号のない横断歩道に車で接近 | 歩行者が見えなくても、不在が明らかでなければ直前で停止できる速度で接近。横断中か渡ろうとしていれば一時停止して通行を妨げない | [第38条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/text/traffic/38/1) ・ [塀で見えない例](https://muratataturo.github.io/japan-law-as-code/#case/crossyield-hidden) |
| 横断歩道上か手前の直前で停止中の車 | 側方を通って前に出る前に一時停止。通過時に信号等で歩行者等の横断が禁止されている場合は第2項の対象外 | [第38条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/text/traffic/38/2) ・ [停止車の例](https://muratataturo.github.io/japan-law-as-code/#case/crossblind-open) |
| 走行中の普通車を抜く | 横断歩道上と手前の側端から30m以内は、追越し目的の進路変更・側方通過と進路を変えない追抜きを分けて確認。横断側の信号による除外は前者には及ばない | [第30条第3号](https://muratataturo.github.io/japan-law-as-code/#laws/text/traffic/30/1) ・ [第38条第3項](https://muratataturo.github.io/japan-law-as-code/#laws/text/traffic/38/3) ・ [30m](https://muratataturo.github.io/japan-law-as-code/#case/crosspass-exact) ・ [30mと1cm](https://muratataturo.github.io/japan-law-as-code/#case/crosspass-outside) |

[3つの判定を再生する](https://muratataturo.github.io/japan-law-as-code/#results/compound/crossing)と、聞き返した項目、入力、根拠を確認できます。禁止範囲の外でも、動作の途中に禁止範囲に入る場合や別の標識・規制がある場合を含めて通行を認める判定ではありません。[警察庁の解説](https://www.npa.go.jp/bureau/traffic/oudanhodou/info.html)と[交通の方法に関する教則](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=47)も参照してください。

## どう聞き返すか

- 「[自転車で右側の路側帯を走っていい？](https://muratataturo.github.io/japan-law-as-code/#case/bikestrip-unknown)」では、歩行者への影響が未確認でも右側という条件で結論が出ます。左側は標示や歩行者の状況を確認します。歩道を走れるかと、[通行できる歩道での徐行・一時停止](https://muratataturo.github.io/japan-law-as-code/#rule/bikefoot)も別に確認します。
- 「[踏切の警報が鳴っているけど、信号に従えば進める？](https://muratataturo.github.io/japan-law-as-code/#case/railstop-alarm)」では、警報・遮断・前方の車の状況による進入禁止を優先します。進行を許す信号に従う場合の停止の例外は、進入禁止を解除しません。
- 「[救急車が交差点に近づいたら？](https://muratataturo.github.io/japan-law-as-code/#case/emergency-right)」では、一方通行か、左に寄ると緊急自動車を妨げるかを確認します。一方通行という回答だけで右に寄るとは決めません。
- 「自転車の右側を車で通過するときの距離と速度は？」では、進路変更を伴う[追越し](https://muratataturo.github.io/japan-law-as-code/#case/bikepass-change)と[間隔の足りない側方通過](https://muratataturo.github.io/japan-law-as-code/#case/bikepass-short)を区別します。[警察庁の資料](https://www.npa.go.jp/bureau/traffic/bicycle/202603.pdf#page=1)の目安を一律の可否判定には使いません。

「分からない」を含む選択肢すべてで判定結果と出力値が一致したときだけ、踏切・路側帯の特定の項目で未確認の選択肢を先頭に表示します。未回答で保留する操作とは分かれています。

## 17個の通行ルールで何を確かめたか

- [実装](../src/rules/roadDuties.ts)と[131事例](../src/examples/roadDuties.ts)に、歩行者の通行位置・横断、路側帯、歩道上の運転、自転車の側方通過、横断歩道と交差点、徐行・停止、踏切、緊急車両、警音器、渋滞、通学通園バスを追加しました。公的資料の条件から作った17件を含みます。[前の1,057事例との比較](../checks/versions-road-duties.json)では既存の判定・値・説明・適用範囲・基準日・引用に差はありませんでした。
- [独立に書いた期待値](../checks/roadDuties.ts)で選択肢の全組合せを確認します。横断歩道の追抜きでは0〜100,000cmを1cmずつ検査します。Leanでは[18定理と400,117行の比較](../proofs/README.md)を追加し、[誤った実装20種類](../scripts/mutations.ts)を事例で検出しました。
- [自然文の検査](../test/road-duties.test.ts)は開発用です。想定した対象を選べたことと、未知の質問への正答率は区別します。距離の概数、事故の責任、費用、通報先、制度改正前の事案などを安易に個別の通行判定へ入れません。

## 自転車で歩道を走れるか、ヘルメットと青切符はどうか

[3テーマの操作記録](https://muratataturo.github.io/japan-law-as-code/#results/compound/bike)ではそれぞれに別の設例を使っています。ひとりの年齢の設定を全相談に流用していません。

- [普通自転車の歩道通行](https://muratataturo.github.io/japan-law-as-code/#rule/sidewalk)では、車種、禁止の指示、標識等、年齢、障害、やむを得ない道路状況を分けます。13歳未満や70歳以上であっても、警察官等が歩行者の安全確保のため通行を禁じた場合にはその指示が優先します。[禁止の指示を優先した例](https://muratataturo.github.io/japan-law-as-code/#logs/public/sidewalk-directed)と[警察庁の解説](https://www.npa.go.jp/bureau/traffic/bicycle/info.html)を確認できます。
- [自転車のヘルメット](https://muratataturo.github.io/japan-law-as-code/#rule/helmet)では、運転する本人、同乗者を乗せる運転者、児童・幼児の保護責任者について、着用に努める対象を示します。同乗を許可する判定は行いません。[警察庁の交通ルール](https://www.npa.go.jp/bureau/traffic/bicycle/portal/rule.html)も参照してください。
- [青切符の対象年齢](https://muratataturo.github.io/japan-law-as-code/#rule/blueticket)は、2026年4月1日以後に自転車を運転した際の年齢条件を確認します。[15歳](https://muratataturo.github.io/japan-law-as-code/#case/blueticket-fifteen)と[16歳](https://muratataturo.github.io/japan-law-as-code/#case/blueticket-sixteen)の差を見られます。個々の違反の認定や反則金額は[警察庁の制度案内](https://www.npa.go.jp/bureau/traffic/bicycle/portal/system.html)で確認してください。

## 短時間の停止と禁止場所

[駐車と停車を比較する](https://muratataturo.github.io/japan-law-as-code/#results/compound/park)ときは、以下の順で考えます。距離は「5.01m」「501cm」のどちらでも入力できます。センチメートル未満を丸めて判定することはありません。

| 確認すること | 境界の例 | 判定を読むときの注意 |
| --- | --- | --- |
| [駐車と停車](https://muratataturo.github.io/japan-law-as-code/#rule/stoptype) | 5分以内の積み下ろし | [車を離れて直ちに運転できない](https://muratataturo.github.io/japan-law-as-code/#case/stoptype-away)場合には時間だけで除外しません。客待ちと実際の乗降も区別します。 |
| [駐停車禁止](https://muratataturo.github.io/japan-law-as-code/#rule/nostop) | 横断歩道の端から5m、踏切の端から10m | 端からの距離を使い、境界も含みます。バス停の標示柱などは運行時間中が対象です。 |
| [駐車禁止](https://muratataturo.github.io/japan-law-as-code/#rule/nopark) | 車庫の出入口から3m、消火栓から5m | 一つの位置からの距離だけを比べます。別の禁止場所や規制も確認が必要です。 |
| [右側の余地](https://muratataturo.github.io/japan-law-as-code/#rule/clearance) | 3.5m | 駐車した後に車の右側に残る道路上の幅で比べます。標識の指定や例外がある場合は個別確認となります。 |

出典は[大阪府警の駐車の定義](https://www.police.pref.osaka.lg.jp/kotsu/tyusya/21011.html)と[警察庁「交通の方法に関する教則」第5章第8節](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=58)です。交差点内など、端からの距離によらず禁止される場所もあります。ほかの条件に抵触しないことや、場所全体の適法性は判定できません。

## 年齢が同じでも確認する基準が違う

- [普通・準中型の本免許の受験と取得](https://muratataturo.github.io/japan-law-as-code/#case/license-exam)では、17歳6か月で受験の年齢に達しても取得は18歳からです。[警視庁の改正案内](https://www.keishicho.metro.tokyo.lg.jp/menkyo/oshirase/exam_age.html)に沿って、2026年4月1日以後に限ります。
- [チャイルドシート](https://muratataturo.github.io/japan-law-as-code/#rule/childseat)は6歳未満が対象です。旅客として営業中のタクシーに乗る場合と、家族が送迎する場合を分けました。6歳以上でもシートベルトが体に合わない間は[警察庁の安全上の推奨](https://www.npa.go.jp/bureau/traffic/anzen/childseat.html)を確認してください。
- [飲酒](https://muratataturo.github.io/japan-law-as-code/#rule/alcohol)と[喫煙](https://muratataturo.github.io/japan-law-as-code/#rule/tobacco)の年齢基準は20歳です。[法務省の問4](https://www.moj.go.jp/MINJI/minji07_00238.html)も確認できます。[刑法41条](https://muratataturo.github.io/japan-law-as-code/#laws/article/penal.41.1)は14歳未満の行為について定めます。[年齢の比較例](https://muratataturo.github.io/japan-law-as-code/#results/compound/limits)から少年事件の具体的な処分は判断できません。

## 初回の道路交通・年齢ルールと法令版の照合

同じ基準日を指定して取得した[2回の索引](../data/catalog-followup.md)で、道路交通法の[前の版](https://laws.e-gov.go.jp/law/335AC0000000105/20260721_508AC0000000052)と[採用版](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)の改正IDが異なりました。今回採用した52条136項について、改正IDを指定して両方を取得し、[抽出後の本文、見出し、項番号とハッシュ](../data/selected-revisions.json)が同一であることを確認しました。対象を追加するときは再確認が必要です。オンラインの再実行は `npm run sources:verify`、保存版の照合は `npm run sources:check` です。

- [64の追加事例](../src/examples/road.ts)は公的資料から作成した仮定と独自の境界値・異常値です。[以前の286事例の再実行](../checks/versions-road-2026-12-20.json)で判定、数値、文言、適用範囲、基準日、引用の差は0件でした。版を含めたログ全体のハッシュは変わります。
- [Lean](../proofs/JapanLaw.lean)では今回12定理を追加し、[比較用の具体例](../proofs/Compare.lean)8,936行を増やしました。年齢・居場所などの事実を認定する工程や、自然文を読む工程は証明に含みません。
- [20の複合文](../checks/compound.ts)と[紛らわしい質問の検査](../test/road.test.ts)に、別人の年齢、違う場所の距離、制度改正前の相談などを含めました。これらは開発用です。[初見の質問の測定手順](external-evaluation.md)は別に定めています。
