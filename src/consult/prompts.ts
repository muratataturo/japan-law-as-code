import { assess, type Facts, type Rule } from '../engine.ts'

import { offencePrompt } from './offences.ts'
const family = {
  spouse: '法律上の配偶者はいますか？',
  children: '相続するお子さんは何人ですか？',
  grandchildren: '先に亡くなったお子さんに代わって相続するお孫さんは何人ですか？',
  ancestors: '親等が最も近い、父母や祖父母は何人ですか？',
  full: '父母が両方とも同じ兄弟姉妹は何人ですか？',
  half: '父母の一方だけが同じ兄弟姉妹は何人ですか？',
  applicability: '相続人の範囲は確認できていますか？',
}
const lawsuit = {
  made: '処分があった日はいつですか？',
  learned: '処分があったことを知ったのはいつですか？',
  applicability: '手続きや例外について、どちらに当てはまりますか？',
}
const member = {
  seats: '議院の総議員数は何人ですか？',
  present: '出席した議員は何人ですか？',
}
const loan = {
  principal: '借り入れの元本はいくらですか？',
  rate: '契約で決めた年率は何％ですか？',
}
const pay = {
  requiredRate: '比較に使う最低賃金の時間額はいくらですか？',
  applicability: '対象の賃金や時間、比較する金額は確認できていますか？',
}

// Wording only. The engine determines which fields are missing and whether to stop.
const prompts: Record<string, Record<string, string>> = {
  benefitqual: {
    scheme: 'どの休業の給付について調べますか？',
    insuredMonths: '休業開始前2年間のみなし被保険者期間は通算何か月ですか？',
    applicability: '対象の月数は原則の方法で確認できましたか？',
  },
  benefitend: {
    born: 'お子さんの生年月日を教えてください。',
    stage: 'どの年齢まで給付を受けるケースですか？',
    applicability: '給付の対象期間を確定できていますか？',
  },
  benefitdays: {
    fromDay: '支給単位期間の初日はいつですか？',
    throughDay: '同じ支給単位期間の末日はいつですか？',
    unitKind: 'この期間の後も休業が続きますか？',
    applicability: '育休か介護休業で、今回の支給単位期間は確定していますか？',
  },
  childwork: {
    workDays: 'その期間に働いたのは何日ですか？',
    workMinutes: 'その期間に働いた時間は合計何分ですか？',
    applicability: '通常の育休がまだ続く期間の、一時的な勤務ですか？',
  },
  birthwork: {
    birthDays: '給付対象になる産後パパ育休は合計何日ですか？',
    workDays: 'その期間に働いたのは何日ですか？',
    workMinutes: 'その期間に働いた時間は合計何分ですか？',
    applicability: '分割しない1回の産後パパ育休で、勤務の扱いを確認しましたか？',
  },
  carework: {
    calendarDays: '今回の支給単位は暦の上で何日間ですか？',
    workDays: 'その期間に働いたのは何日ですか？',
    applicability: '介護休業のこの期間中も雇用が続きましたか？',
  },
  leavepay: {
    wageDay: '休業開始時の賃金日額はいくらですか？',
    paidDays: '今回の給付は何日分ですか？',
    priorDays: '産後パパ育休も含め、前回までに給付の対象になったのは通算何日ですか？',
    unitPay: 'その休業期間に対応して支払われた賃金はいくらですか？',
    applicability: 'この期間に適用される基準と、通算180日の区切りを確認できていますか？',
  },
  birthpay: {
    wageDay: '休業開始時の賃金日額はいくらですか？',
    birthDays: '給付対象になる産後パパ育休は合計何日ですか？',
    unitPay: 'その休業期間に対応して支払われた賃金はいくらですか？',
    applicability: '2026年8月改定額が適用され、受給要件と賃金を確認済みですか？',
  },
  supportpay: {
    wageDay: '休業開始時の賃金日額はいくらですか？',
    supportDays: 'ご自身には対象期間内に何日分の育休給付が出ますか？',
    partner: '配偶者の育休か、例外の扱いはどれに当たりますか？',
    applicability: '今回の支援給付で使える対象日数と基準を確認しましたか？',
  },
  carepay: {
    wageDay: '休業開始時の賃金日額はいくらですか？',
    paidDays: '今回の給付は何日分ですか？',
    unitPay: 'その休業期間に対応して支払われた賃金はいくらですか？',
    applicability: '2026年8月改定額が適用され、受給要件と賃金を確認済みですか？',
  },
  shortpay: {
    baseMonth: '通知書に記載の育児時短就業開始時賃金月額はいくらですか？',
    shortWage: '時短勤務の対象月に支払われた賃金はいくらですか？',
    applicability: '2026年8月改定額が適用され、受給要件と賃金を確認済みですか？',
  },
  benefitfree: {
    kind: 'どの給付を受けましたか？',
    benefit: '対象の給付金をいくら受け取りましたか？',
    applicability: '会社の手当や給与を含まず、雇用保険からの給付だけですか？',
  },
  leavefile: {
    fromDay: '最初の支給単位期間が始まった日はいつですか？',
    applicability: '通常の育児休業給付金の初回の申請ですか？',
  },
  carefile: {
    endDay: '今回の介護休業が終わった日はいつですか？',
    applicability: '今回の介護休業の最終日以降も雇用が続きますか？',
  },
  leavepremium: {
    fromDay: '育休の初日はいつですか？',
    throughDay: '育休の最終日はいつですか？',
    applicability: '分割や就業がない1回の育休として、会社から保険料免除を申し出ますか？',
  },
  leavebonus: {
    fromDay: '育休の初日はいつですか？',
    throughDay: '育休の最終日はいつですか？',
    applicability: '分割や就業がない1回の育休として、会社から保険料免除を申し出ますか？',
    bonusDay: '賞与が支払われた日はいつですか？',
  },
  motherpremium: {
    fromDay: '対象の産前産後休業の初日はいつですか？',
    throughDay: '対象の産前産後休業の最終日はいつですか？',
    applicability: '会社員として産休を取り、事業主から免除を申し出ますか？',
  },
  carepension: {
    born: 'お子さんの生年月日を教えてください。',
    applied: '養育期間の特例を申し出たのはいつですか？',
    applicability: '出生から養育と厚生年金の加入が続き、ほかに特例の終了事由はありませんか？',
  },
  schoolstart: { born: 'お子さんはいつ生まれましたか？' },
  nurseage: { born: 'お子さんはいつ生まれましたか？' },
  nursecause: { cause: 'お休みを取りたい理由を教えてください。' },
  parententry: {
    contractEnd: '契約は更新後も含めて、お子さんが1歳半になるまでに終わることが明らかですか？',
    agreement: '有効な労使協定で育休の対象から外れていますか？',
    applicability: 'お子さんの年齢と雇用契約、労使協定は確認済みですか？',
  },
  parentparts: {
    parts: '1歳までは本人の通常の育休を計何回に分けますか？',
    applicability: '撤回や再取得の特別な事情はありますか？',
  },
  parentend: {
    born: 'お子さんはいつ生まれましたか？',
    stage: '通常の育休と延長のどちらの最終日を調べますか？',
    applicability: '通常の上限を調べますか？ 延長の場合は要件を確認済みですか？',
  },
  parentplus: {
    born: 'お子さんはいつ生まれましたか？',
    partner: '配偶者が最初に育休を取った日はいつですか？',
    planned: '本人はいつ育休を始める予定ですか？',
    usedDays: '本人の産前産後休業や育休で、出生日以降に使ったのは合計何日ですか？',
    applicability: '配偶者の取得実績や本人の取得日数、分割の条件を確認できていますか？',
  },
  parentnotice: {
    applied: '会社に育休を申し出た日はいつですか？',
    planned: '本人はいつ育休を始める予定ですか？',
    kind: 'どの種類の育休申出ですか？',
    applicability: '開始日変更や、延長の年齢到達日を過ぎた申出ですか？',
  },
  shortshift: {
    scheduledMinutes: '休憩を除いて、1日は何時間働く契約ですか？',
    applicability: '3歳未満のお子さんがいて、短時間勤務の対象ですか？',
  },
  flexwork: {
    measures: '会社が用意したのは5分類のうち何種類ですか？',
    applicability: '3歳から就学前の子向けに、条件を満たす制度を数えていますか？',
  },
  flexremote: {
    remoteDays: '在宅勤務などを1か月に何日使えますか？',
    applicability: '週5日勤務で時短せず、時間単位でも使える制度ですか？',
  },
  flexdays: {
    supportDays: '養育両立支援休暇を1年に何日使えますか？',
    applicability: '看護休暇などと別に、条件を満たす制度がありますか？',
  },
  familyexempt: {
    support: '育児と介護のどちらで請求しますか？',
    spanMonths: '1回で何か月分の制限を請求しますか？',
    applicability: '請求の時期や除外協定、ほかの制限との重なりを確認済みですか？',
  },
  familyhours: {
    support: '育児と介護のどちらで請求しますか？',
    window: '1か月と1年、どちらの上限を調べますか？',
    extended: 'その期間の法定時間外労働は何時間何分ですか？',
    applicability: '対象の労働者で、すでに有効な請求をしていますか？',
  },
  familynight: {
    support: '育児と介護のどちらで請求しますか？',
    spanMonths: '1回で何か月分の制限を請求しますか？',
    applicability: '夜間に世話ができる同居家族の有無など、請求の条件を確認済みですか？',
  },
  parentpublish: { employees: '会社全体で常時雇用している労働者は何人ですか？' },
  careoptions: {
    careMonths: '利用開始から連続して何か月、制度を使えますか？',
    uses: 'その間に何回利用できますか？',
    applicability: '介護のための短時間勤務や時差出勤などの制度ですか？',
  },
  careinfo: {
    workerBirth: '従業員の生年月日はいつですか？',
    yearStart: '会社の年度は何月から始まりますか？',
  },
  estateprice: {
    net: '基礎控除を引く前に、各人の課税価格を合計するといくらですか？',
    count: '放棄がなかったとして、養子の上限を反映した法定相続人は何人ですか？',
    applicability: '非課税や債務、贈与の加算と相続人の数え方は確認済みですか？',
  },
  lifeallowance: {
    count: '放棄がなかったとして、養子の上限を反映した法定相続人は何人ですか？',
    recipients: 'どの受取人の分を合計しましたか？',
    received: '選んだ方々の死亡保険金のうち、被相続人の保険料負担分は合計いくらですか？',
    applicability: '保険料の負担者・受取人と法定相続人の数は確認済みですか？',
  },
  deathpay: {
    count: '放棄がなかったとして、養子の上限を反映した法定相続人は何人ですか？',
    recipients: 'どの受取人の分を合計しましたか？',
    received: '選んだ方々の死亡退職金は合計いくらですか？',
    applicability: '死亡後3年以内に支給が確定し、受取人と人数も確認済みですか？',
  },
  minorcredit: {
    age: '相続や遺贈で財産を取得したとき、満何歳でしたか？',
    applicability: '法定相続人で、国内居住と未成年者控除の利用歴は確認済みですか？',
  },
  disabilitycredit: {
    age: '相続や遺贈で財産を取得したとき、満何歳でしたか？',
    kind: '取得した時点の障害区分はどちらですか？',
    applicability: '法定相続人で、国内居住と障害者控除の利用歴は確認済みですか？',
  },
  spousecap: {
    net: '基礎控除を引く前に、各人の課税価格を合計するといくらですか？',
    family: '相続放棄がなかったとすると、配偶者と一緒に相続する方は誰ですか？',
    acquired: 'そのうち、配偶者が実際に取得した分の課税価格はいくらですか？',
    applicability: '法律上の配偶者で、申告期限までに全ての分割が済んでいますか？',
  },
  surcharge: {
    relation: '亡くなった方から見て、財産を取得した方の続柄はどれですか？',
    applicability: '代襲や養子縁組の有無がはっきりし、相続時精算課税等はありませんか？',
  },
  funeral: {
    expense: '何のために支払った費用ですか？',
    applicability: '負担した方の資格と費用の内訳は確認済みですか？',
  },
  ritualasset: {
    use: '引き継いだ墓石や仏具などは、どんな用途で使っていましたか？',
    applicability: '相続前から所有していた物で、用途ははっきりしていますか？',
  },
  giftperiod: {
    opened: '贈与した方が亡くなった日はいつですか？',
    applicability: 'その人の財産を相続などでも取得し、特例のない暦年贈与を確認していますか？',
  },
  giftadd: {
    opened: '贈与した方が亡くなった日はいつですか？',
    recent: '相続開始前3年以内の対象贈与は、贈与時の価額でいくらですか？',
    earlier: '対象期間中で3年より前の贈与は合計いくらですか？ 該当がなければ0円です。',
    applicability: 'その人の財産を相続などでも取得し、特例のない暦年贈与を確認していますか？',
  },
  renounce: {
    known: 'ご自身に相続が始まったと知ったのはいつですか？',
    applicability: '財産の処分や期間の伸長など、特別な事情はありますか？',
  },
  legitime: {
    opened: '相続が始まったのはいつですか？',
    discovered: '相続の開始と、遺留分を侵害する贈与・遺贈の両方を知ったのはいつですか？',
    applicability: 'まだ権利を行使していない通常の場合ですか？',
  },
  lastreturn: {
    known: 'ご自身に相続が始まったと知ったのはいつですか？',
    applicability: '国内で申告が必要で、出国や災害による特別な期限はありませんか？',
  },
  estatefile: {
    known: 'ご自身に相続が始まったと知ったのはいつですか？',
    applicability: '国内で申告が必要で、出国や災害による特別な期限はありませんか？',
  },
  giftfile: {
    givenYear: '贈与を受けたのは何年ですか？',
    applicability: '国内で申告が必要で、出国や災害による特別な期限はありませんか？',
  },
  landheir: {
    known: 'ご自身に相続が始まったと知ったのはいつですか？',
    acquired: 'その不動産の所有権を取得したと知ったのはいつですか？',
    applicability: 'もう登記や申出をしましたか？',
  },
  landdivide: {
    divided: '遺産分割が成立したのはいつですか？',
    applicability: '分割前にした手続きと、今回の取得内容を教えてください。',
  },
  landname: {
    changed: '住所や氏名が変わったのはいつですか？',
    applicability: '不動産の名義と変更登記はどの状況ですか？',
  },
  movein: {
    occurred: '新しい市区町村に住み始めたのはいつですか？',
    applicability: '国内で市区町村が変わる通常の転入ですか？',
  },
  movewithin: {
    occurred: '新しい住所に住み始めたのはいつですか？',
    applicability: '同じ市区町村の中での引っ越しですか？',
  },
  resplace: {
    applicability: '国内で1回だけ転居し、住み始めた日と住民票の異動日は一致していますか？',
    fiscal: '何年度の住民税ですか？ 通知書に書かれた年度を選んでください。',
    moved: '新住所で暮らし始めた日はいつですか？',
  },
  resbill: {
    applicability: '通知書は普通徴収のみで、第1〜4期に分けて納める条件に当てはまりますか？',
    annual: '普通徴収の通知書にある年税額はいくらですか？ 4期分の合計です。',
  },
  respay: {
    applicability: '当初の通知どおり、給与から6月〜翌5月の12回で徴収されますか？',
    annual: '給与の特別徴収税額通知書にある年税額はいくらですか？',
  },
  respension: {
    applicability: '公的年金からの天引きは前年度から継続し、4・6・8月に仮徴収されましたか？',
    annual: '今年度の通知書で、年金から引く分の年税額はいくらですか？',
    provisional: '4・6・8月に年金から仮徴収された住民税等は、3回の合計でいくらですか？',
  },
  resexit: {
    applicability: '退職前は給与から徴収中で、転職先への引継ぎや未払いなどはありませんか？',
    timing: '退職した月はいつですか？ 6〜12月は一括徴収の申出の有無も確認します。',
    balance: '退職の翌月から5月までの住民税は、合計であといくら残っていますか？',
    payable: '同じ徴収期間の5月31日までに、旧勤務先が支払う給与・退職手当等はいくらですか？',
  },
  moveout: {
    leaving: '元の住所を離れるのはいつですか？',
    submitted: '転出届を出すのはいつですか？',
    applicability: '国内の別の市区町村に移りますか？',
  },
  household: {
    occurred: '世帯や世帯主が変わったのはいつですか？',
    applicability: '住所は変わらず、世帯変更届が必要なケースですか？',
  },
  standardpay: {
    remuneration: '算定した健康保険の報酬月額はいくらですか？',
    applicability: '健康保険の報酬月額として確認した金額ですか？',
  },
  sick: {
    absent: '今回、続けて何日間働けませんでしたか？',
    average: '支給開始月までの12か月の標準報酬月額の平均はいくらですか？',
    applicability: '健康保険の本人が初めて連続で休む場合ですか？',
  },
  maternity: {
    expectedBirth: '出産予定日はいつでしたか？',
    actualBirth: '実際に出産したのはいつですか？',
    average: '支給開始月までの12か月の標準報酬月額の平均はいくらですか？',
    applicability: '出産と休業の条件に当てはまるのはどれですか？',
  },
  baby: {
    infants: '今回、何人のお子さんを出産しましたか？',
    applicability: '協会けんぽの加入者や被扶養者で、どの区分ですか？',
  },
  benefitlimit: {
    trigger: '給付の対象日はいつですか？',
    applicability: 'どの健康保険給付の請求を確認しますか？',
  },
  voluntary: {
    retired: '退職日はいつですか？',
    continuous: '退職日まで継続して被保険者だったのは満何か月ですか？',
    applicability: '退職後の健康保険はどの条件ですか？',
  },
  nhi: {
    retired: '勤務先の退職日はいつですか？',
    applicability: '退職翌日から市区町村の国保に加入する場合ですか？',
  },
  copay: {
    born: '受診した方の生年月日はいつですか？',
    serviceDay: '診療を受けたのはいつですか？',
    applicability: '保険の種類と所得の区分はどれですか？',
  },
  seniorcover: {
    age: '確認する時点で満何歳ですか？',
    applicability: '広域連合の区域内の住所や障害認定の状況はどうですか？',
  },
  seniorrate: { applicability: '後期高齢者医療の所得区分はどれですか？' },
  carecover: {
    age: '確認する時点で満何歳ですか？',
    applicability: '市区町村内に住所があり、医療保険に加入していますか？',
  },
  childamount: {
    underThree: '支給対象のうち、3歳の誕生月までの区分は何人ですか？',
    older: '支給対象のうち、3歳の誕生月を過ぎた区分は何人ですか？',
    siblings: '多子加算で数える年長のきょうだいは何人ですか？',
    applicability: '支給対象と多子加算に含める人数は確認済みですか？',
  },
  childage: {
    born: '対象のお子さんの生年月日はいつですか？',
    applicability: 'お子さんの年齢の区切りを確認しますか？',
  },
  childrequest: {
    eventDay: '出生日または前住所地での転出予定日はいつですか？',
    applied: '認定請求が受理された日はいつですか？',
    applicability: '何をきっかけに児童手当を申請しましたか？',
  },
  childmonth: {
    coveredDay: '何月分の児童手当を確認しますか？',
    applicability: '受給中の通常の支払いですか？',
  },
  national: {
    age: '今、おいくつですか？',
    applicability: '国内の住所、厚生年金の加入、配偶者の扶養状況はどれに当たりますか？',
  },
  kosei: {
    age: '厚生年金の加入を確認する人は何歳ですか？',
    applicability: '適用事業所で通常の従業員として勤務していますか？',
  },
  pensionbase: {
    age: '老齢基礎年金を確認する人は現在何歳ですか？',
    qualified: '年金記録で確認した受給資格期間の合計は何年何か月ですか？',
    applicability: '納付や免除の記録があり、原則の65歳開始を確認しますか？',
  },
  pensionwork: {
    age: '老齢厚生年金を確認する人は現在何歳ですか？',
    qualified: '老齢年金の受給資格期間は合計で何年何か月ですか？',
    employeeMonths: '厚生年金の被保険者として記録された期間は何年何か月ですか？',
    applicability: '年金記録と原則の65歳からの受給を確認していますか？',
  },
  pensionstart: {
    born: '65歳になる人の生年月日はいつですか？',
    applicability: '65歳の時点で資格を満たし、原則どおりに受け取りますか？',
  },
  pensionpay: {
    coveredDay: '何年何月分の年金ですか？ その月の任意の日を選べます。',
    applicability: '受給中の年金で、通常の定期振込ですか？',
  },
  pensiondue: {
    coveredDay: '何年何月分の保険料ですか？ その月の任意の日を選べます。',
    applicability: '国民年金の毎月納付の期限を確認しますか？',
  },
  pensionfee: {
    fiscal: '何年度の保険料を確認しますか？ 4月から翌年3月までの区切りです。',
    applicability: '第1号としての納付の条件に当てはまるものはどれですか？',
  },
  jobcover: {
    weekly: '契約上の1週間の所定労働時間は何時間何分ですか？',
    prospect: '契約の更新予定を含め、何日続けて雇われる見込みですか？',
    applicability: '雇用保険の適用事業で、除外や特例のない働き方ですか？',
  },
  jobmonth: {
    paidDays: 'その1か月で、賃金の支払いの基礎になった日が何日ありますか？',
    paidMinutes: 'その1か月の賃金の基礎となった時間は、合計何時間何分ですか？',
    applicability: 'まず11日基準で数えますか？ 必要月数に不足した後の再計算ですか？',
  },
  jobqual: {
    recentTwo: '離職前の2年間で、被保険者期間は通算何か月ですか？',
    recentOne: 'そのうち離職の直前1年間に入るのは何か月ですか？',
    applicability: '65歳未満で働く意思と能力があり、離職理由の区分が確認できていますか？',
  },
  jobwait: { idle: '求職を申し込んだ日から数えて、失業していたのは通算何日ですか？' },
  pointcarry: {
    creditGoal: '一般的な条件を読みますか？ それとも自分の条件で確認しますか？',
    creditScope: '運転免許と違反について、どれが当てはまりますか？',
    creditAfter: '前回の後、無事故・無違反でどれだけの期間が過ぎましたか？',
    creditOld: '前回の違反1件は何点でしたか？',
    creditBefore: '前回の直前まで、有効な免許で2年以上無事故・無違反・無処分でしたか？',
    creditNew: '今回の違反1件は何点でしたか？',
  },
  pointdoc: { creditRecord: 'どの記録を確認したいですか？' },
  pointnotice: {
    creditNotice: '分かっている書面や、知りたい内容を選んでください。',
    creditHistory: '行政処分の前歴は何回ですか？',
    noticeTotal: '今回の違反を含めた累積点数は何点ですか？',
  },
  carlamp: {
    lightTime: '走るときは日没後ですか？昼間の場合、周囲は暗いですか？',
    lampTunnel: '夜に走る場所は照明のあるトンネルの中ですか？',
    lightRoad: 'どの種類の道路を走りますか？',
    darkRange: '昼間の暗い場所では、視界は何メートルですか？',
    lampAhead: 'トンネルの照明で前方何メートルまで明瞭に見えますか？',
    lampVehicle: '走行する車種と、けん引の有無を教えてください。',
  },
  parklamp: {
    lightTime: '駐停車した時間帯と周囲の暗さはどうでしたか？',
    parkType: 'どの車両を停めますか？',
    parkWidth: '道路の幅員は何センチですか？歩道などがあるときは車道幅を使います。',
    lightRoad: '車を停める道路はどの種類ですか？',
    darkRange: 'その暗い場所で、視界は何メートルですか？',
    parkEquip: 'ハザード、尾灯、駐車灯のいずれかをつけていますか？',
    parkPlace: '後方への照明や停止表示器材の条件に当たりますか？',
  },
  lowbeam: {
    lightTime: '対向車などがいる場面は、夜間ですか？昼間なら周囲は暗いですか？',
    lightRoad: 'どの種類の道路ですか？',
    darkRange: '視界は何メートルですか？',
    beamTraffic: 'ほかの車とどの位置関係にあり、相手の妨げになるおそれがありますか？',
    beamKit: '点灯している前照灯と車両の装備はどれですか？',
    beamCd: '点灯している前照灯の光度は何カンデラですか？',
  },
  mudsplash: {
    spraySurface: '水たまりやぬかるみを通る場面ですか？',
    sprayWhen: '通る前の準備と、すでに起きたことのどちらについて確認しますか？',
  },
  buslane: {
    busSign: '通る時間に有効な表示は「優先」「専用」のどちらですか？',
    busKind: 'バスレーンを通りたいのは、どの車ですか？',
    busReason: 'その車線を通らなければならない理由はありますか？',
    busFlow: '後ろからの接近や、別の車線に出られない混雑はありますか？',
  },
  arrowlane: {
    arrowSign: '交差点の手前で、標識や路面標示により車線ごとの進行方向が指定されていますか？',
    arrowVehicle: 'どの車両で、どう進みますか？',
    arrowTwo: 'ここは、一般原付が右折するとき二段階右折をする交差点ですか？',
    arrowWhy: '指定された車線を通れない事情がありますか？',
    arrowMatch: '今の車線は、進みたい方向に合っていますか？',
  },
  towlane: {
    towUnit: 'けん引する車とされる車の組み合わせは、どれですか？',
    trailerGross: 'けん引される側の車検証で、車両総重量は何kgですか？',
    towRoad: '車両通行帯のある本線車道で、道路の種類と指定はどれに当たりますか？',
    towCase: '左端や指定の通行帯から離れる理由はありますか？',
  },
  termnotice: {
    termScene: '誰が、いつ契約を終える場面ですか？',
    termPrior: '今回で更新しないと、あらかじめ明示されていましたか？',
    termCount: '最初の契約の後、何回更新しましたか？',
    termService: '今回の満了までに、同じ勤務先で1年を超えますか？',
    termMode: '予告について、どこまで確認しますか？',
    termEnd: '今回の契約の最終日はいつですか？',
    termTold: '会社の予告が伝わった日はいつですか？',
    termLead: '契約が満了する何日前に予告が伝わりましたか？',
  },
  termletter: {
    letterStage: '雇止めを告げられたのは、どの段階ですか？',
    termPrior: '今回で更新しないと、あらかじめ明示されていましたか？',
    termCount: '同じ勤務先でこれまでに何回更新しましたか？',
    termService: '雇入れから今回の満了まで、1年を超えますか？',
    letterAsked: '雇止めの理由の証明書を請求しましたか？',
  },
  termcap: { capKind: 'どの上限についての相談ですか？', capChange: '上限はいつ、どう変わりますか？' },
  termlong: {
    extendPlan: '会社は今回、契約を更新する予定ですか？',
    termCount: 'すでに何回更新しましたか？',
    termService: '同じ勤務先でこれまでに1年を超えて働いていますか？',
  },
  termrenew: {
    renewFocus: '雇止めの原則と、個別の条件のどちらを確認しますか？',
    renewOffer: '働き続けたいと、いつ会社に伝えましたか？',
    renewGround: '契約の実態や更新への期待は、どう評価されていますか？',
    renewRefusal: '会社の更新拒否は、どのように評価されていますか？',
  },
  licfine: {
    licenceCase: '国内での通常の1件ですか？',
    licenceIssue: 'どの区分を確認しますか？',
    licenceCar: '運転した車種はどれですか？',
  },
  phonefine: {
    mobileUse: '事故や他の違反がない通常の1件として表を見ますか？',
    mobileKind: '確認したい区分はどれですか？',
    mobileCar: 'どの車種での携帯電話使用等ですか？',
  },
  speedfine: {
    paceUse: '通常の1件として反則金と基礎点数の表を見ますか？',
    paceMode: '最高速度を超えた分が分かりますか？ 2つの速度からも計算できます。',
    paceOver: '最高速度を時速何キロ超えましたか？ 走行速度とは別です。',
    paceLimit: 'その車と区間に適用される最高速度は時速何キロですか？',
    paceActual: '実際の走行速度は時速何キロですか？',
    paceRoad: '一般道路と高速道路のどちらですか？ 両方を比較することもできます。',
    paceCar: 'どの車両での速度超過ですか？',
  },
  followgap: { gapPath: '前の車と同じ進路で、すぐ後ろを走っていますか？' },
  highgap: {
    gapSpeed: '高速道路で、自分の車は時速何キロで走る想定ですか？',
    gapSurface: '路面はどんな状態ですか？',
    gapTyres: '自分の車のタイヤはどんな状態ですか？',
  },
  tramstop: {
    tramStop: '路面電車はなぜ止まっていますか？',
    tramZone: '乗客のための安全地帯はありますか？',
    tramPeople: '今、乗り降りする人はいますか？',
    tramGap: '路面電車の左側に、どれだけ間隔を保てますか？',
  },
  busstart: {
    busPosition: '自分は、停留所で乗降のため止まっていた乗合自動車の後ろにいますか？',
    busSignal: 'バスは発進して進路を変えるため、どんな合図をしましたか？',
    busAbrupt: '発進を妨げないため、急に速度や方向を変える必要がありますか？',
  },
  passcut: {
    queueCause: '前の車や列の先頭が止まる理由は何ですか？',
    queueState: '横を通る車は、どんな状態ですか？',
    queueMove: 'その車の横を通った後、どこに進みますか？',
  },
  passgain: {
    rearMaximum: '追い付いた車の法定最高速度は、自分の車より高いですか？',
    rearSlower: '追い付いた車より遅い速度で、引き続き走りますか？',
  },
  yieldpass: {
    yieldBands: '走っている道路に車両通行帯はありますか？',
    yieldRoom: '自分と道路中央の間に、相手が通る余地は十分ありますか？ 一方通行では右側端までを考えます。',
    rearMaximum: '追い付いた車の法定最高速度は、自分の車より高いですか？',
    rearSlower: '追い付いた車より遅い速度で、引き続き走りますか？',
  },
  passkind: { passAction: '追い付いたあと、前の車の横をどう通りますか？' },
  passzone: {
    passPlace: '追越しのために進路を変えたり、前車の横を通ったりするのはどこですか？',
    passTarget: '追い越す相手はどの車両ですか？',
    passDistance:
      '追越しの動作をする位置から、手前の縁までの距離は？ 「30m」「2999cm」のように答えてください。',
    passPriority: 'あなたが走る道路は、どの表示で優先道路と確認できますか？',
    tunnelBands: 'トンネルに車両通行帯がありますか？',
  },
  passcentre: {
    centreMark: '自分の側に、追越しのためのはみ出しを禁止する標識・標示がありますか？',
    leftWidth: '道路の左側部分だけの幅は？ 「6m」「599cm」のように答えてください。',
    passView: '中央より右の部分を見通せますか？',
    passConflict: '反対方向の交通を妨げるおそれがありますか？',
  },
  passside: { frontPosition: '前車は今どの位置を走っていますか？' },
  passdouble: { doubleTarget: '前の車が追い越そうとしているのは何ですか？' },
  passkeep: {
    passBands: '自分の進行方向に、車両通行帯はいくつありますか？',
    bandAction: '追越しのために移るときですか、終えた後ですか？',
    slowBlock: '最高速度より著しく遅く、他の自動車の通行を妨げますか？',
  },
  sigturn: { indicatorTurn: 'どこで、どの方向へ曲がりますか？ 転回も選べます。' },
  siglane: { signalLane: '進路を変える向きはどちらですか？' },
  siground: { ringExit: '環状交差点に入ってから、どの出口で出ますか？' },
  siglamp: { signalTask: '手や灯火でどの動作を知らせたいですか？' },
  sigscale: { signalSpeed: 'どの速さで一定と仮定しますか？ 制限速度の質問とは分けて入力してください。' },
  lanechange: {
    lanePurpose: 'どのような理由で進路を変えますか？',
    laneDanger: '移ろうとする先の後続車などに、急な操作をさせるおそれがありますか？',
    laneLine: '進路を変えたい場所で、自分が走る側の標示はどれですか？',
    laneException: '進路変更禁止の線を越える事情はどれですか？',
  },
  turnpath: {
    turnPlace: '曲がる場所と向きはどれですか？',
    turnArrows: '交差点で、進む方向ごとに使う車線の指定がありますか？',
    turnStreet: '右折する手前の道路は一方通行ですか？',
  },
  laneassist: {
    followMove: '前の車は何のために進路を変えようとしていますか？',
    followSign: '前の車は手や方向指示器で合図しましたか？',
    followAbrupt: '譲るには後ろの車が急に速度や方向を変える必要がありますか？',
  },
  penrelief: {
    reliefClass: '調べたい月の国民年金の加入・納付状況はどれですか？',
    reliefAge: 'その月の末日時点では何歳でしたか？',
    reliefFamily: 'その月に配偶者はいましたか？ 世帯主はどなたですか？',
    reliefJob: '本人の失業について、確認できる書類はありますか？',
  },
  penwindow: {
    reliefScheme: '失業の特例を調べる制度はどちらですか？',
    reliefLeft: '離職票などに記載された離職日はいつですか？',
  },
  penyear: {
    reliefScheme: '対象の月に申請するのはどちらですか？',
    coveredDay: '何年何月分の保険料を確認しますか？',
  },
  penlimit: { coveredDay: '何年何月分の保険料ですか？ 2024年3月分～2025年2月分を照合できます。' },
  nhiloss: {
    lossPaper: '今回の離職について、手元にある書類はどれですか？',
    lossAge: '離職した日の時点で何歳でしたか？',
    lossCode: '受給資格者証か通知の「12. 離職理由」にある2桁は？',
    lossCover: '軽減を調べたい時点で、どの健康保険に入っていますか？',
  },
  nhispan: { lossDay: '雇用保険の受給資格に対応する離職日はいつですか？' },
  nhiincome: {
    lossBasis: '手元で確認できる金額はどれですか？',
    lossSalary: '対象者本人の前年の給与所得はいくらですか？',
    lossWage: '本人の2025年の給与収入はいくらですか？',
  },
  taitofee: {
    feePeriod: 'どこで、いつの国保料を調べますか？',
    feeUnit: '国保に入る世帯は何人ですか？',
    feeBasis: '2025年の金額はどちらで確認できますか？',
    feeHeadBand: '世帯主は年度を通してどの年齢区分ですか？',
    feeHeadPay: '世帯主の2025年の給与収入はいくらですか？',
    feeHeadNet: '世帯主の2025年の所得はいくらですか？',
    feeMateBand: 'もう1人の大人は年度を通してどの年齢区分ですか？',
    feeMatePay: 'もう1人の2025年の給与収入はいくらですか？',
    feeMateNet: 'もう1人の2025年の所得はいくらですか？',
    feeEarners: '給与収入が55万円を超えた人は何人ですか？',
    feeKids: '子どもは全部で何人ですか？',
    feeSmall: 'そのうち何人が未就学児ですか？',
  },
  taitopay: {
    payScope: '台東区の国保料を通常の10回で納めますか？',
    payMedical: '医療分の年額はいくらですか？',
    paySenior: '後期高齢者支援金分の年額はいくらですか？',
    payCare: '介護納付金分の年額はいくらですか？',
    payChild: '子ども・子育て支援金分の年額はいくらですか？',
  },
  nhimonths: {
    chargeTown: 'どこに納める国保料ですか？',
    chargeReason: '年度の途中で、ほかの健康保険に移りましたか？',
    chargeStart: 'その年度の何月から国保でしたか？',
    chargeStop: '新しい保険は何月からですか？',
  },
  nhibill: {
    noticeFor: 'どの時点の国保の通知ですか？',
    filedExit: '市区町村に国保の脱退届を出しましたか？',
    familyNhi: 'ほかに同じ世帯で国保に残る人はいますか？',
  },
  nhibalance: {
    balanceScope: '江東区の同じ世帯・年度の保険料で、まだ精算前ですか？',
    adjustedFee: '変更後の国保料は年額いくらですか？',
    receivedFee: 'その年度分はすでに合計いくら納めましたか？',
    oldDebt: 'そのほかに、納期限を過ぎた国保料の未納はいくらですか？',
  },
  swapstay: {
    swapPermit: '今お持ちの外国免許はどれですか？',
    swapClass: '日本で希望する免許の種類は？',
    stayBasis: '免許を取得した後、発給国に通算3か月以上滞在したことを証明できますか？',
    stayDays: '有効期間中の発給国での滞在は合計何日ですか？',
  },
  swapcheck: {
    swapIssuer: 'どこで免許の交付を受けましたか？',
    swapSpecial: '以前の日本の免許や、ほかの特例はありますか？',
  },
  swapmarks: {
    swapPart: 'どの結果を確認しますか？',
    swapCorrect: '知識確認で何問正解しましたか？',
    swapScore: '技能確認の結果は何点ですか？',
  },
  visitdocs: {
    visitorPaper: 'どの証書を日本で使いますか？',
    visitorForm: '国際運転免許証の発給元と様式を確認できましたか？',
    visitorState: '現地の免許を発給したのはどの国・地域ですか？',
    translator: '日本語訳を作成したのはどの機関ですか？',
  },
  visitperiod: {
    landingKind: '今回、日本へ上陸するまでの状況を教えてください。',
    continuousAway: '直前に日本を出てから、今回の上陸まで3か月以上ですか？',
    priorLanding: '以前の起算できる上陸日を確認できますか？',
    arrived: '今回、日本に上陸した日はいつですか？',
    lastEffective: '以前の起算できる上陸日はいつですか？',
    termPaper: 'どの証書の期限を確認しますか？',
    issuedAbroad: 'その国際運転免許証はいつ発給されましたか？',
    printedEnd: '発給国・地域が定めた免許の有効最終日はいつですか？',
  },
  visituse: {
    drivePurpose: '日本ではどのような目的で運転しますか？',
    markScope: 'この車両は証書の指定する範囲内ですか？',
    accessBan: '運転禁止など、日本での処分は確認できましたか？',
    visitCarry: '運転するとき、何を携帯しますか？',
  },
  idpissue: {
    domesticClass: '今お持ちの日本の免許はどれですか？',
    domesticState: '申請するとき、日本の免許は有効で、免許停止を受けていませんか？',
    alsoDrive: 'ほかに二輪または牽引の免許も持っていますか？',
  },
  idpreturn: {
    permitEvent: '発給済みの国外運転免許証について、どの状況ですか？',
    atEvent: 'その出来事があったとき、どこにいましたか？',
    backDuring: '免許の停止期間が終わる前に、日本に帰国しますか？',
  },
  idpphoto: {
    photoHeight: '写真の縦の長さは何mmですか？',
    photoWidth: '写真の横の長さは何mmですか？',
    photoPeriod: '申請前6か月以内に撮った写真ですか？',
    photoFace: '顔の向きや背景などは、どれに当てはまりますか？',
    photoBack: '裏に氏名と撮影年月日を書きましたか？',
  },
  jobdaily: {
    basis: '賃金はどの方法で確認できますか？',
    basicAge: '今の年齢ではなく、離職した日に満何歳でしたか？',
    statedWage: '受給資格者証の14欄などで確認した「賃金日額」はいくらですか？',
    monthlyWage: '離職前の対象6か月で、毎月同じ額の賃金はいくらでしたか？',
    sixWages: '離職前の対象6か月で、対象になる賃金の合計はいくらですか？',
    basisDays: '対象6か月で、賃金の支払いの基礎になった日数は合計何日ですか？',
    fixedWages: 'その合計に含まれる月給部分は6か月でいくらですか？',
  },
  rejob: {
    applicability: '2026年8月改定後、離職時65歳未満での再就職ですか？',
    benefitDays: '受給資格者証などの「所定給付日数」は何日ですか？',
    daysLeft: '就職の前日までの失業認定後、支給残日数は何日ですか？',
    jobDaily: '再就職前の「基本手当日額」はいくらですか？',
    lossAge: '基本手当の受給資格に係る離職時の満年齢は何歳ですか？',
  },
  jobdays: {
    separation: '離職した日の年齢は何歳ですか？',
    earnedYears: '確認済みの算定基礎期間は満何年ですか？ 1年未満は0年です。',
    applicability: '基本手当の受給資格と、給付日数を決める区分は確認できていますか？',
  },
  jobsenior: {
    seniorMonths: '算定基礎期間は何年何か月ですか？',
    daysLeft: '失業認定の日から受給期限まで、両端を含めて何日ありますか？',
    applicability: '65歳以上で離職し、高年齢求職者給付金の受給資格を確認していますか？',
  },
  regulations: {
    workers: '同じ事業場で、パート等も含めて常時何人を雇っていますか？',
    applicability: '通常の人数を事業場ごとに確認できていますか？',
  },
  protection: {
    reason: '対象の休業はどちらに当たりますか？',
    elapsed: 'その休業が終了してから何日目ですか？ 休業中は0日です。',
    applicability: '打切補償や事業の継続不能などの例外はありますか？',
  },
  hours: {
    longest: 'この週で最も長い日の実働は何時間何分ですか？',
    weekly: '同じ週の実働は合計何時間何分ですか？',
    applicability: '一般の1日8時間・週40時間制ですか？',
  },
  dayoff: { cycle: '休日をどう数える制度ですか？', daysOff: 'その期間に休日は何日ありますか？' },
  overtime: {
    regime: '協定に特別条項や労働時間制の特例がありますか？',
    window: '月と年、どちらの原則限度を確認しますか？',
    extended: '法定休日労働を除いた時間外労働は合計で何時間何分ですか？',
  },
  workload: {
    span: '単月の確認なら1、平均なら連続する何か月を確認しますか？',
    combined: 'その期間の時間外労働と法定休日労働の合計は何時間何分ですか？',
    applicability: '一般の上限規制が適用される勤務ですか？',
  },
  premium: { band: '割増率を知りたい時間はどの区分ですか？', night: 'その時間は深夜帯に当たりますか？' },
  suspension: {
    averagePay: '労基法上の平均賃金は1日いくらですか？',
    paid: 'その日の休業手当はいくらですか？',
    applicability: '使用者の責に帰すべき事由で丸1日休業しましたか？',
  },
  finalpay: {
    afterRequest: '権利者の請求から支払・返還まで何日ですか？',
    applicability: '請求した賃金・金品に争いはなく、期間の数え方も確認済みですか？',
  },
  prenatal: { pregnancy: '妊娠の区分を選んでください。' },
  feeding: {
    infantMonths: '育てているお子さんは満何か月ですか？',
    applicability: 'お子さんを養育する女性が1日4時間を超えて働く場合ですか？',
  },
  retirement: {
    retirementAge: '勤務先で定められた定年は何歳ですか？',
    applicability: '定年の定めがあり、省令で除かれた業務に該当しませんか？',
  },
  childcare: {
    childrenCount: '小学校3年生修了までのお子さんを何人養育していますか？',
    childUsed: '同じ年度に子の看護等休暇を何日使いましたか？',
    applicability: '対象者・取得事由を確認し、日単位だけで数えられますか？',
  },
  carebreak: {
    familyCount: '要介護状態にある対象家族は何人ですか？',
    careUsed: 'この年度の介護休暇は何日使いましたか？',
    applicability: '介護休暇の対象要件を確認し、日単位で数えられますか？',
  },
  careleave: {
    careDays: 'そのご家族1人について介護休業は予定を含めて計何日ですか？',
    careTimes: '同じご家族の介護休業を合計何回に分けますか？',
    applicability: '対象家族や契約・申出の条件を確認できていますか？',
  },
  papaleave: {
    birthDays: 'そのお子さんの産後パパ育休は合計何日ですか？',
    birthTimes: '産後パパ育休を合計何回に分けますか？',
    applicability: '対象期間や分割の申出を確認済みですか？',
  },
  legalcare: {
    divorce: '法律上、離婚が成立したのはいつですか？',
    arrangement: '養育費の取決めや確定した審判はありますか？',
    care: '主な監護を続け、支払の拒絶や免除などもない場合ですか？',
    minors: '離婚時から引き続き主に監護している未成年の子は何人ですか？',
  },
  carepriority: {
    arose: '確認したい月の養育費が生じた日はいつですか？',
    applicability: '決まった額を毎月払う約束で、1か月分の全額が未払いですか？',
    beneficiaries: 'その月の養育費で扶養される子は何人ですか？',
    due: 'その子全員について取り決めた1か月分の総額はいくらですか？',
  },
  assetlimit: {
    divorce: '法律上、離婚が成立したのはいつですか？',
    applicability: '財産分与の協議はまとまらないか、できない状況ですか？',
  },
  splitlimit: {
    divorce: '法律上、離婚が成立したのはいつですか？',
    applicability: '当事者の死亡や割合をめぐる裁判など、個別に確認する事情はありますか？',
  },
  jointcare: {
    authority: '現在、父母は双方とも親権者で、監護者の指定などはありませんか？',
    act: '決めたいことは、次のどれに当たりますか？',
  },
  walkedge: { route: '歩道や歩ける幅の路側帯と車道は分かれていますか？' },
  footcross: {
    place: '横断歩道の位置や、横断禁止の指定はどうなっていますか？',
    direction: 'どの向きに渡りますか？',
    position: '車や路面電車のすぐ前や後ろを渡りますか？',
  },
  bikestrip: {
    strip: '走りたい路側帯は進行方向のどちら側で、禁止の標示はありますか？',
    crowd: '歩行者が通るのを著しく妨げますか？',
  },
  bikefoot: { situation: '歩道に自転車の通行指定部分はありますか？ 歩行者を妨げますか？' },
  bikepass: { action: '進路を変えて自転車を追い越しますか？ 横の間隔は十分ですか？' },
  crossyield: { state: '信号・手信号のない横断歩道ですか？ 歩行者の状況を選んでください。' },
  crossblind: { signal: '停止車の脇を通るとき、信号などで歩行者等の横断は禁止されていますか？' },
  crosspass: {
    distance: '前車を抜く動作をするのは横断歩道などの手前何cmですか？',
    action: '走行中の前車をどのように抜きますか？',
  },
  unmarked: { scene: '横断歩道のないどの場所で、歩行者は渡り始めていますか？' },
  stopline: { sign: '交通整理や「止まれ」の指定、停止線はありますか？' },
  slowzone: { location: '徐行の指定や、道の形・見通しはどうなっていますか？' },
  railstop: {
    condition: '警報や遮断機、踏切の先の空きはどうですか？',
    signal: '踏切自体の通行を規制する信号はありますか？',
  },
  emergency: {
    place: '緊急自動車が近づいたのは交差点の近くですか？',
    way: '一方通行ですか？ 左に寄ると通行を妨げますか？',
  },
  horn: { use: 'どんな場所で、何のために警音器を鳴らしますか？' },
  jamblock: { scene: '前方の車のために、どこで止まりそうですか？' },
  payfile: {
    filingPay: 'すべての勤務先から受ける1年分の給与収入はいくらですか？',
    filingCase: '何か所から給与を受け、どの給与が源泉徴収の対象ですか？',
    filingOther: '給与と退職所得を除いた所得の合計はいくらですか？',
    secondPay: '年末調整されなかった従たる給与の収入はいくらですか？',
    filingCredits: '150万円の判定に加えられる所得控除の合計はいくらですか？',
  },
  pensionfile: {
    pensionKind: '公的年金等はすべて日本で源泉徴収の対象ですか？',
    filePension: '1年分の公的年金等の収入の合計はいくらですか？',
    pensionOther: '公的年金等に係る雑所得以外の所得の合計はいくらですか？',
  },
  townfile: {
    localReturn: '所得税の確定申告は済んでいますか？',
    localIncome: '所得の内訳と、自治体への支払報告の状況を教えてください。',
  },
  yearadjust: {
    adjustPay: '主な勤務先で年末調整する1年分の給与収入はいくらですか？',
    adjustSituation: '年末の時点の勤務状況を教えてください。',
    adjustForm: '主な勤務先へ扶養控除等申告書を提出しましたか？',
  },
  onestop: {
    filingRoute: '寄附した年の分について、確定申告か住民税の申告をしますか？',
    recipients: '同じ自治体を1つにまとめると、寄附先は全部で何団体ですか？',
    noticeState: '各寄附先への申請と、住所などの変更手続は済みましたか？',
  },
  sideprofit: {
    sideKind: '副業による所得の区分を選んでください。',
    sideSales: '公的年金等を除いた雑所得の総収入はいくらですか？',
    sideCosts: 'この収入から差し引ける必要経費の合計はいくらですか？',
  },
  fileday: { returnKind: 'どの申告について調べますか？', incomeYear: '何年分の所得を申告しますか？' },
  acccover: {
    workerCase: 'けがをしたときの勤務先と働き方について教えてください。',
    injuryCause: 'けがの原因と業務や事業場の設備との関係はどれに当たりますか？',
  },
  commuteway: {
    journey: 'どこからどこへ、何のために移動していましたか？',
    stop: '事故が起きたとき、寄り道や経路を外れた理由はありましたか？',
  },
  accmed: {
    incident: '業務災害と通勤災害のどちらとして治療費を確認しますか？',
    careSite: '最初に受診した病院は労災指定ですか？ すでに健康保険を使った場合も選べます。',
  },
  accdays: {
    incident: '業務災害と通勤災害のどちらとして休業分を確認しますか？',
    absence: 'すべての日で、療養のため一日中働けず、賃金の支払いもありませんでしたか？',
    lostDays: '同じ災害で、初日から通算して何日休みましたか？',
    payment: '支給対象の日数に加えて金額も試算しますか？',
    dailyBasis: '各日に共通する休業給付基礎日額はいくらですか？',
  },
  accpay: {
    benefitDay: 'どの日の給付を確認しますか？',
    dailyBasis: '算定された休業給付基礎日額はいくらですか？',
  },
  avgspan: {
    event: '休業の初日や解雇の通告日はいつですか？',
    closing: '給与はいつ締めますか？',
    cutDay: '毎月何日締めですか？',
    history: '算定する3か月の間に、除く期間や入社日はありますか？',
  },
  wageitem: { item: 'どの賃金や期間について確認しますか？' },
  avgwage: {
    payKind: 'どんな単位で給与が決まりますか？',
    check: '賃金台帳などで対象期間と除外する項目を確認しましたか？',
    spanDays: '除外期間を引いたあとの暦日数は何日ですか？',
    fixedPay: '算定期間の固定部分は合計いくらですか？',
    earnedPay: '日給・時給・出来高部分は期間中の合計でいくらですか？',
    workDays: 'この期間中に実際に働いたのは何日ですか？',
  },
  offamount: {
    offScope: '休業になった事情と、その日の勤務状況を教えてください。',
    offDays: '所定労働日を丸1日休業したのは、合計何日ですか？',
    payKind: '1日分の平均賃金は分かりますか？ 未計算なら給与の種類を選んでください。',
    check: '賃金台帳などで対象期間と除外する項目を確認しましたか？',
    spanDays: '除外期間を引いたあとの暦日数は何日ですか？',
    fixedPay: '算定期間の固定部分は合計いくらですか？',
    earnedPay: '日給・時給・出来高部分は期間中の合計でいくらですか？',
    workDays: 'この期間中に実際に働いたのは何日ですか？',
    dailyYen: '確定した平均賃金は1日何円ですか？ まず円の部分を入力してください。',
    dailySen: '同じ金額の銭の部分はいくらですか？',
  },
  fireamount: {
    applicability: '今回の解雇に制限や例外はありますか？',
    notice: '解雇を何日前に予告されましたか？',
    payKind: '1日分の平均賃金は分かりますか？ 未計算なら給与の種類を選んでください。',
    check: '賃金台帳などで対象期間と除外する項目を確認しましたか？',
    spanDays: '除外期間を引いたあとの暦日数は何日ですか？',
    fixedPay: '算定期間の固定部分は合計いくらですか？',
    earnedPay: '日給・時給・出来高部分は期間中の合計でいくらですか？',
    workDays: 'この期間中に実際に働いたのは何日ですか？',
    dailyYen: '確定した平均賃金は1日何円ですか？ まず円の部分を入力してください。',
    dailySen: '同じ金額の銭の部分はいくらですか？',
  },
  advancepay: {
    wages: 'すでに働いた分の未払賃金を請求しますか？',
    purpose: '給料日前に必要な費用は何のためですか？',
    person: 'その事情があるのはどなたですか？',
    returnDays: 'やむを得ない理由で何日間帰郷しますか？',
  },
  fundcase: {
    employment: 'その事業を労働者として退職しましたか？',
    business: '事業主は労災保険の適用事業を1年以上続けていましたか？',
    failure: '裁判所や労働基準監督署でどの手続が済んでいますか？',
  },
  fundsize: {
    industry: '会社の主な業種はどれですか？',
    organization: '事業主は法人ですか？',
    staff: '常に雇っていた労働者は何人ですか？',
    capital: '資本金か出資の総額はいくらですか？',
  },
  fundend: {
    origin: 'どの手続の開始時点が分かりますか？',
    petition: '最初の申立日など、選んだ手続の基準日はいつですか？',
    left: 'その事業を退職した日はいつですか？',
  },
  fundwhen: { filing: 'どの手続の期限を確かめますか？', trigger: '選んだ手続の基準日はいつですか？' },
  funditem: {
    wageType: '立替払いに含めたい項目は何ですか？',
    left: 'この未払賃金に対応する基準退職日はいつですか？',
    demand: '機構に立替払を請求する日はいつですか？',
    due: 'この賃金の支払期日はいつですか？',
  },
  fundsum: {
    ageAtExit: '退職した時点で満何歳でしたか？',
    accounting: '未払額を合計と内訳のどちらで入力しますか？',
    arrears: '立替払の対象になる未払額は合計いくらですか？',
    wageOwed: '定期賃金の未払いはいくらですか？',
    exitOwed: '退職手当の未払いはいくらですか？',
    verified: '対象期間と差し引く額を確認しましたか？',
  },
  paylate: {
    kind: '支払いが遅れているのはどの金銭ですか？',
    exception: '適用除外にあたる事情や途中の支払いはありますか？',
    left: '退職日はいつですか？',
    due: '給与の支払期日はいつですか？',
    paid: 'いつまでの利息を試算しますか？',
    principal: 'その間の未払賃金はいくらですか？',
  },
  fundtax: {
    payment: 'どこから何を受け取りますか？',
    declaration: '退職所得の受給に関する申告書は提出しましたか？',
    paymentYen: '税金を引く前の支給額はいくらですか？',
  },
  resmatch: {
    applicability: '同じ人・自治体・年度の最新の通知で比べられますか？',
    billed: '通知にある住民税等の年税額はいくらですか？',
    payrollTax: '給与から天引きする年額は合計いくらですか？',
    pensionTax: '公的年金から天引きする年額はいくらですか？',
    directTax: '普通徴収で自分で納める年額はいくらですか？',
  },
  resstart: {
    applicability: '年金天引きを始める年度で、前半は2期・後半は3回ですか？',
    startAnnual: '開始年度の公的年金分の年税額はいくらですか？',
  },
  resprior: {
    applicability: '前年度の最後に本徴収があり、4月・6月・8月に仮徴収が続きますか？',
    priorAnnual: '前年度の公的年金分の年税額はいくらですか？',
  },
  resqual: {
    ageApril: '4月1日時点で満何歳ですか？',
    receiving: '前年と4月1日時点の公的年金の受給状況はどれですか？',
    benefitYear: '対象となる老齢年金などの年額はいくらですか？',
    careTarget: 'その市区町村で介護保険料の特別徴収の対象ですか？',
    conditions: '4月1日も同じ市区町村に住み、年金分の課税があり、通常どおり支給されますか？',
  },
  resmove: {
    applicability: '1月1日は旧住所で、仮徴収の通知後に年内1回だけ転出したケースですか？',
    residenceApril: '4月1日の住所はどちらの市区町村ですか？',
  },
  resadjust: {
    applicability: '2026年度の当初通知後の変更で、市区町村に適用日を確認できていますか？',
    revisedOn: '市区町村が扱う本徴収税額の変更日はいつですか？',
    oldOct: '当初の10月分はいくらですか？',
    oldDec: '当初の12月分はいくらですか？',
    oldFeb: '当初の翌年2月分はいくらですか？',
    newAutumn: '変更後の10月・12月・翌年2月分の合計はいくらですか？',
  },
  careturn: {
    applicability: '同じ市区町村で65歳を迎え、通常の月割りで年度末まで加入しますか？',
    born: '65歳を迎える方の生年月日はいつですか？',
  },
  nhistart: {
    applicability: '午前0時に前の保険の資格がなくなり、その日から市町村国保に入る条件ですか？',
    lostOn: '資格喪失証明書などに書かれた資格喪失日か扶養削除日はいつですか？',
  },
  nhiexit: {
    applicability: '勤務先の健康保険に切り替わり、加入日からその給付を受けられますか？',
    joinedOn: '職場の健康保険の資格取得日はいつですか？',
  },
  volend: {
    applicability: '任意継続を終える理由はどれですか？',
    volFrom: '任意継続の資格を取得したのはいつですか？',
    acceptedOn: '保険者が終了の申出を受理した日はいつですか？',
    joinedOn: '再就職先の健康保険の資格取得日はいつですか？',
  },
  childmore: {
    applicability: '児童手当をすでに受給し、出生で市区町村に通常の増額請求をする場合ですか？',
    born: '今回生まれたお子さんの出生日はいつですか？',
    applied: '市区町村が児童手当の額改定請求を受理した日はいつですか？',
  },
  childrank: {
    applicability: '国内の通常の個人受給で、その月の途中に世話や生活費の負担の変化はありませんか？',
    born: '順位に含めたい上のお子さんの生年月日はいつですか？',
    coveredDay: '何月分の多子加算を調べますか？',
    dailyCare: '受給者が日常の世話と必要な保護をしていますか？',
    livingCosts: '受給者の収入がないと、お子さんは今の生活水準を保てませんか？',
  },
  childdrop: {
    applicability: '上の子の自立などで実際に減額となり、理由が生じた日も確認済みですか？',
    changedOn: '支給元に確認した、減額の理由が発生した日はいつですか？',
  },
  weekextra: {
    applicability: '通常の1日8時間・週40時間制で、同じ1週間の実働ですか？',
    holiday: 'この週の法定休日に働きましたか？',
    mon: '月曜日の実働は何時間ですか？',
    tue: '火曜日の実働は何時間ですか？',
    wed: '水曜日の実働は何時間ですか？',
    thu: '木曜日の実働は何時間ですか？',
    fri: '金曜日の実働は何時間ですか？',
    sat: '土曜日の実働は何時間ですか？',
    sun: '日曜日の実働は何時間ですか？',
  },
  paymonth: {
    basis: '割増の基礎になる月給と、所定時間の数え方を確認できますか？',
    work: 'どの時間の賃金を月給に加えますか？',
    basePay: '割増の基礎に入る月給はいくらですか？',
    monthMinutes: '毎月の所定労働時間は何時間ですか？',
    yearMinutes: '年間の所定労働時間は何時間ですか？',
    overtimeMinutes: 'その月の法定時間外労働は合計何時間ですか？',
    holidayMinutes: 'その月の法定休日に何時間働きましたか？',
    nightMinutes: '今回の対象のうち、深夜に働いたのは何時間ですか？',
  },
  medcost: {
    applicability: '対象年・支払者と補てんを確認しましたか？',
    netMedical: '補てん後の対象医療費は年間いくらですか？',
    incomeTotal: '総所得金額等はいくらですか？',
  },
  mednet: {
    applicability: '給付の対象費用と金額は確認できましたか？',
    coveredCost: '給付の対象の医療費はいくらですか？',
    benefit: 'その費用を補う給付はいくらですか？',
    unrelated: 'それ以外の対象医療費は補てん後でいくらですか？',
  },
  medotc: {
    action: '申告する本人が対象の取組をしましたか？',
    applicability: '特例の年・支払者・対象商品は確認済みですか？',
    otcPaid: '対象の薬の購入費は補てん後で年間いくらですか？',
  },
  medfile: { filing: '紙の申告に医療費通知を添付しますか？' },
  medvisit: {
    mode: '通院に何を使いましたか？',
    necessity: '受診のために必要な移動でしたか？',
    alternative: '電車やバスを利用できましたか？',
  },
  meditem: { item: 'どの支出を確認しますか？', basis: 'どのような目的・支払先ですか？' },
  mednotice: {
    applicability: '支払った年と重複の有無を確認しましたか？',
    listed: '医療費通知の自己負担額の合計はいくらですか？',
    actual: 'そのうち2026年中に実際に支払った対象額は？',
    outsideNotice: '通知のほかに実際に支払った対象額は？',
  },
  wardencard: {
    age: '資格者証の交付時点で満何歳ですか？',
    training: '講習の修了か同等以上の認定がありますか？',
    bar: '法定の欠格事由の有無を確認しましたか？',
    prior: '不正取得等で資格者証の返納を命じられたことはありますか？',
  },
  wardencareer: {
    route: 'どの経歴について確認しますか？',
    fullYears: 'この仕事をした期間は通算で満何年ですか？',
  },
  wardendoc: { paper: 'どの書類の手続ですか？', event: '紛失や記載変更など、何がありましたか？' },
  wardenwork: {
    qualified: '有効な駐車監視員資格者証の交付を受けていますか？',
    appointed: '受託機関から選任されていますか？',
    display: '駐車監視員であることをどう表示しますか？',
    badge: '定められた記章を着用していますか？',
    carry: '確認を行う際に資格者証を持っていますか？',
  },
  wardencorp: {
    entity: '確認事務の登録を申請するのは法人ですか？',
    previous: '過去に道交法51条の10により登録を取り消されたことはありますか？',
    executives: '役員の欠格事由を確認しましたか？',
    equipment: '所定の機材をすべて使って行いますか？',
    team: '誰が車両の確認と標章の取付けをしますか？',
    office: '申請先の都道府県内に事務所がありますか？',
  },
  wardencourse: {
    info: '受講申込書に必要な事項を記載しましたか？',
    image: '申込書に貼った写真は条件を満たしますか？',
  },
  ticketdays: {
    paper: 'どの書面を、どう受け取りましたか？',
    correction: '元の種別の反則者ではない旨の通知を受けましたか？',
    hardship: '通常の期間を確認しますか？ やむを得ない理由の特例に当たりますか？',
    toldOn: '青切符の告知を受けた日はいつですか？',
    stated: '書面に印字された「通告の日」はいつですか？',
    received: '実際に通告書を受け取ったのはいつですか？',
    ended: '認められた事情がやんだ日はいつですか？',
  },
  ticketslip: {
    stage: '手元にあったのは、どの納付書ですか？',
    loss: '新しい納付書が必要になった理由を選んでください。',
    timing: '納付書に記載された期限内ですか？',
  },
  ticketpay: { kind: 'どの段階の支払ですか？', plan: 'どのように納めたいですか？' },
  ticketcase: {
    basis: '反則者の要件や手続の有効性に疑問はありますか？',
    progress: 'この反則行為について、手続はどこまで進みましたか？',
    failure: '告知や通告ができなかった理由に当てはまるものはありますか？',
  },
  ticketperson: {
    age: '違反行為のとき、運転した人は何歳でしたか？',
    vehicle: '運転していた車両はどれですか？',
    permit: 'その車両を運転できる免許などの条件を確認できましたか？',
    condition: '運転したときにどの状態に当たりましたか？',
    cause: 'その行為によって交通事故を起こしましたか？',
    basis: '運転者のその行為は、反則行為の種別に当たりますか？',
  },
  ticketnotice: {
    identity: '居所と氏名は明らかですか？ 具体的な氏名や住所は入力しないでください。',
    risk: '逃亡のおそれがあると認められる場合ですか？',
  },
  ticketsend: {
    origin: '元の告知の後、どの書面が出ましたか？',
    appearance: '指定の出頭、または仮納付をしましたか？',
  },
  ticketcredit: {
    after: '仮納付後の書面や公示はどの内容ですか？ 手続の効力に疑問があれば、その項目を選んでください。',
  },
  parkamount: {
    violation: '通知にはどの違反区分が記載されていますか？',
    vehicle: '通知の対象車両はどれですか？',
  },
  parkday: {
    applicability: '日付は放置車両確認標章が取り付けられた日ですか？',
    markedOn: '放置車両確認標章の取付日はいつですか？',
  },
  parkuse: {
    applicability: '今回の納付命令があり、同じ車と使用者の過去の命令を、除外分も確認して集計できますか？',
    history: '今回の標章の前1年以内、同じ使用の本拠での車両使用制限の前歴は何回ですか？',
    orders: '今回を含めず、標章取付日の前6か月以内の対象納付命令は何回ですか？',
    vehicle: '通知の対象車両はどれですか？',
  },
  parkcredit: {
    stage: '放置違反金について、車の使用者の手続はどの段階ですか？',
    driverEvent: '同じ違反で運転者の手続はどこまで確認できていますか？',
  },
  garagefit: {
    applicability: 'どの車の保管場所を確認しますか？',
    metres: '使用の本拠から車庫まで、直線で何メートルですか？',
    offroad: '保管場所は道路以外の場所にありますか？',
    access: 'その車が通行できる道路から支障なく出入りできますか？',
    whole: '車全体が保管場所に収まりますか？',
    right: 'その場所を車庫として使う権原がありますか？',
  },
  garageproof: {
    applicability: '自家用の登録自動車ですか？',
    event: '登録の手続や車庫の変更はどれに当たりますか？',
    zone: '手続後の使用の本拠は、登録車の証明の適用地域内ですか？',
  },
  garagekei: {
    applicability: '自家用の四輪の軽自動車ですか？',
    event: '使い始める車ですか、車庫や本拠の変更ですか？',
    zone: '手続後の使用の本拠は、軽自動車の届出の適用地域内ですか？',
  },
  garagearea: { district: '2000年6月1日当時はどの区域でしたか？' },
  roadtime: {
    applicability: '道路上に置く自動車についての相談ですか？',
    zone: '実際に車を置く場所は、保管場所法11条の適用地域内ですか？',
    exception: '特別な用務や災害など、政令に定める例外はありますか？',
    substitute: '道路上を車庫代わりに使いますか？',
    minutes: '同じ場所で連続してどれだけ駐車しますか？',
    night: 'そのうち日没から日出までに連続して駐車する時間は？',
  },
  loadlength: {
    vehicle: 'どの車両に積みますか？',
    mode: '上限を調べますか？実際の荷物と比べますか？',
    base: '車体または装置の長さはどれだけですか？',
    extent: '積んだ荷物全体の長さはどれだけですか？',
    first: '前側にはどれだけ出ていますか？',
    second: '後側にはどれだけ出ていますか？',
  },
  loadwidth: {
    vehicle: 'どの車両に積みますか？',
    mode: '上限を調べますか？実際の荷物と比べますか？',
    base: '車体または装置の幅はどれだけですか？',
    extent: '積んだ荷物全体の幅はどれだけですか？',
    first: '左側にはどれだけ出ていますか？',
    second: '右側にはどれだけ出ていますか？',
  },
  loadheight: {
    vehicle: 'どの車両・高さの区分ですか？',
    designated: 'この車両と道路について確認した指定の高さは？',
    mode: '上限を調べますか？実際の荷物と比べますか？',
    bed: '地面から荷物を置く面までの高さは？',
    height: '荷物自体の高さは？',
  },
  loadmass: {
    vehicle: 'どの車両の積載重量ですか？',
    capacity: '車検証などに記載された最大積載重量は？',
    mode: '上限を調べますか？実際の荷物と比べますか？',
    weight: '今回載せる荷物の重さは合計でどれだけですか？',
  },
  copyrequest: {
    record: 'どの記録の写しが必要ですか？',
    caller: 'どなたが請求しますか？',
    purpose: 'どのような理由で必要ですか？',
  },
  copyentry: { channel: '住民票か除票の写しを、どう請求しますか？', mark: '写しに何を載せたいですか？' },
  copywide: {
    paper: '住所地以外でどの証明を取りますか？',
    who: '窓口に行くのはどなたですか？',
    photo: '必要な本人確認書類を提示できますか？',
  },
  familywide: {
    paper: '本籍地以外でどの証明を取りますか？',
    who: '窓口で請求する人の資格は？',
    photo: '顔写真付きの本人確認書類を提示できますか？',
  },
  jobenter: {
    basis: '雇用保険の資格を取得した日を確認しましたか？',
    eventDay: '雇用保険の資格取得日はいつですか？',
  },
  jobexit: {
    basis: 'どちらの日付から雇用保険の期限を調べますか？',
    eventDay: '選んだ退職日または雇用保険の資格喪失日はいつですか？',
  },
  jobshift: { basis: '同じ雇用主の別の適用事業所へ移りましたか？', eventDay: '転勤した日はいつですか？' },
  jobletter: { request: '本人の希望や手続の段階はどれですか？', age: '離職した日の年齢は何歳ですか？' },
  hirein: {
    basis: '健康保険や厚生年金の資格取得日を確認しましたか？',
    eventDay: '対象の資格取得日はいつですか？',
  },
  hireout: {
    basis: 'どちらの日付から社会保険の期間を調べますか？',
    eventDay: '選んだ退職日または社会保険の資格喪失日はいつですか？',
  },
  examtime: { exam: 'どの健診の実施時期を知りたいですか？' },
  examentry: { prior: '雇入れ前に受けた健診と証明書面について教えてください。' },
  exampart: {
    job: 'どの業務に就いていますか？',
    term: '契約・更新予定・これまでの継続期間で一番長いのはどれですか？',
    weekly: 'あなたの週の労働時間は？',
    usual: '同じ事業場で同種の仕事をする通常の労働者の週所定時間は？',
  },
  examreport: {
    kind: 'どの健康診断についての報告ですか？',
    workers: 'その事業場で常時使う労働者は何人ですか？',
  },
  examrecord: { route: 'どの経路で健診を受けましたか？' },
  restspace: { place: 'どんな作業場で休憩を取りますか？' },
  liespace: {
    place: '勤務場所はどちらですか？',
    workers: 'この事業場で常時使う人は全員で何人ですか？',
    women: 'そのうち常時使う女性は何人ですか？',
  },
  napspace: { place: '勤務場所はどちらですか？', chance: '夜間の睡眠や就業中の仮眠の機会はありますか？' },
  standseat: {
    place: '勤務場所はどちらですか？',
    standing: '立ち仕事の間にしばしば座れる機会はありますか？',
  },
  lessonready: {
    group: '更新のお知らせにある講習区分はどれですか？',
    timing: '今は更新期間内で、窓口の手続を始める前ですか？',
    record: 'マイナ免許証とマイナポータルの連携は済みましたか？',
    login: '利用者証明用の電子証明書は有効ですか？',
  },
  lessontime: { group: '更新の通知で指定された講習はどれですか？' },
  lessonafter: {
    progress: 'オンライン講習の受講結果はどう表示されていますか？',
    moved: '講習を終えた後、別の都道府県に引っ越しましたか？',
  },
  lessonskip: {
    prior: '更新時講習の代わりになる講習や教育を受けましたか？',
    seniorTerm: '受けたのは、通常の更新期間が満了する日の前6か月以内ですか？',
    applicantTerm: '終了したのは、更新を申請する日の前6か月以内ですか？',
  },
  lessonfee: {
    place: '東京都で通常の免許更新をしますか？',
    group: '通知書の講習区分はどれですか？',
    method: 'どの受講方法の料金を確認しますか？',
    holding: '更新後の免許証の持ち方を選んでください。講習料だけでも確認できます。',
  },
  liccarry: { vehicle: '何を運転しますか？', carried: '運転する時に、手元にあるものはどれですか？' },
  licshow: {
    vehicle: '何を運転していましたか？',
    demand: 'だれから、どのような理由で提示を求められましたか？',
    need: '警察官はその場で提示の必要があると認めていますか？',
  },
  licreissue: {
    form: 'なくす前や破損する前などの、免許証の持ち方を教えてください。',
    reason: '従来の免許証を再交付したい理由は何ですか？',
  },
  licfound: { situation: '手元にある従来の免許証はどれに当たりますか？' },
  licaddress: {
    change: '今回、何が変わりましたか？ 複数ある場合は一つずつ確認できます。',
    form: 'どの免許証を持っていますか？',
    link: '今回の変更について、どの手続が済んでいますか？',
  },
  licquit: {
    state: '現在の運転免許の状態はどれですか？',
    bar: '自主返納の対象外になる事情を確認しましたか？',
  },
  licpartial: {
    former: '今回、どの免許を取り消したいですか？',
    ask: 'その代わりに、どの免許を希望しますか？',
  },
  licproof: {
    endType: '運転免許を持たなくなった経緯を教えてください。',
    span: '返納による取消しや失効から、証明書を申請する日までの期間は？',
    current: '現在、ほかの種類を含めて運転免許を受けていますか？',
    bar: '失効の前日に、取消し・停止の基準などに当たっていましたか？',
  },
  licagain: {
    gap: '失効した日から再取得の試験を受ける日まで、どれだけ経ちましたか？',
    cause: '失効後6か月以内に受験できなかった事情と、解消した時期は？',
    bar: '失効前の違反や処分などによる試験免除の対象外の条件を確認しましたか？',
    training: '必要な講習や、該当する人の認知機能検査・運転技能検査などは済んでいますか？',
  },
  lictemp: {
    gap: '失効した日から仮免許の試験を受ける日まで、どれだけ経ちましたか？',
    class: '失効した免許の種類はどれですか？',
    bar: '失効前の違反や処分などによる試験免除の対象外の条件を確認しましたか？',
  },
  licerasure: {
    event: 'マイナ免許証について、どの出来事がありましたか？',
    kept: 'マイナンバーカード自体を道路交通法106条の4第1項ただし書に従って返納しましたか？',
  },
  renewwindow: {
    channel: '住所地で更新しますか？ 他の都道府県を経由しますか？',
    anniversary: '今回の期限直前の誕生日は何年何月何日ですか？ 生まれた年は入力不要です。',
  },
  renewterm: {
    category: '今回の通知に記載された運転者区分はどれですか？',
    renewal: '通常の更新期間内に手続しますか？',
    renewAge: '有効期限直前の誕生日で何歳になりますか？',
  },
  renewsenior: {
    deadlineAge: '今回の更新期間の満了日に何歳ですか？',
    equivalent: '認定講習などの法定の例外に該当しますか？',
  },
  renewmind: {
    deadlineAge: '今回の更新期間の満了日に何歳ですか？',
    exempt: '認知機能検査の免除を確認しましたか？',
  },
  renewskill: {
    deadlineAge: '今回の更新期間の満了日に何歳ですか？',
    vehicleClass: '普通自動車を運転できる免許を持っていますか？',
    trigger: '運転技能検査の対象となる違反歴について確認しましたか？',
  },
  renewaway: {
    notice: '今回の更新通知にある運転者区分はどれですか？',
    limit: '経由申請を制限する条件や前回の免許の失効・再取得はありますか？',
    operation: '更新と同時に、ほかの手続や持ち方の変更もしますか？',
  },
  renewearly: {
    reason: '更新期間より前に手続したい理由は何ですか？',
    difficult: 'その理由で、更新期間中に適性検査を受けるのが難しいですか？',
  },
  renewpair: {
    requested: '現在2枚持ちですか？ どちらの免許証を更新しますか？',
    timing: '両方の更新を同時に申請しますか？',
  },
  renewexpire: {
    held: '免許の期限直前にはどの免許証を持っていましたか？',
    completed: '期限までに更新を受けたのはどれですか？',
  },
  crashcase: {
    traffic: '道路でどんな交通が関係しましたか？',
    loss: 'けがや物の破損はありますか？',
    cause: '走行と被害の関係を確認できていますか？',
  },
  crashaid: {
    rider: '事故に関係した車両でどんな立場でしたか？',
    setting: '通常の車両ですか、業務継続の特例を確認する車両ですか？',
    victim: 'けが人はいますか？ 不明なら救護・通報を優先してください。',
  },
  crashreport: { operator: '運転者が警察に報告できる状態ですか？', police: '現場に警察官はいますか？' },
  crashwait: {
    order: '警察官は何のために、どこで指示や命令を出しますか？',
    party: 'その指示や命令を受けるのは誰ですか？',
  },
  crashresume: {
    duty: '事故に関係した車両と業務を教えてください。',
    engaged: 'その業務のために引き続き運転する必要がありますか？',
    substitute: '他の乗務員はどの対応を引き受けましたか？',
  },
  crashride: {
    onboard: '事故車両の乗客ですか、乗務員ですか？',
    obstruct: '運転者等のどの行動を妨げますか？',
  },
  crashcert: {
    applicant: '事故証明の交付を受ける本人は、どの立場ですか？',
    delegate: '誰が申請の手続をしますか？',
    filed: '事故を警察に届け出ましたか？',
  },
  crashyears: {
    accidentType: '事故は人身・物件のどちらで扱われていますか？',
    elapsed: '事故の発生からどのくらい経ちましたか？',
  },
  crashnet: {
    requester: '誰がネットで申請しますか？',
    filed: '事故を警察に届け出ましたか？',
    delivery: '警察に届け出た事故当時の住所に今も住んでいますか？',
  },
  svcqual: {
    service: 'サービスの種類を選んでください。内容が対象に含まれるか不明なら「その他」を選べます。',
    period: 'サービスを利用できる契約期間はどれですか？',
    contractPrice: '入会金・教材費・必要な関連商品を含めた契約総額はいくらですか？',
    usage: '誰が、何のために契約しましたか？',
  },
  svcquit: {
    subject: 'サービスを受ける契約ですか？　受ける権利の購入ですか？',
    window: '契約書面の受領からどれくらい経ち、契約はまだ続いていますか？',
    applicability: 'この取引に適用される条件は確認できていますか？',
  },
  svcfee: {
    service: 'どのサービスの中途解約ですか？',
    phase: '解約は実際にサービスを受け始める前ですか？　受け始めた後ですか？',
    servicePrice: '商品の代金を除いた、サービス自体の対価の総額はいくらですか？',
    supplied: 'すでに提供されたサービスの対価はいくらですか？',
    monthFee: 'この契約でのサービス1か月分の対価はいくらですか？',
    applicability: '役務提供契約の中途解約で、計算する条件と対価の内訳を確認できましたか？',
  },
  svcgoods: {
    withdrawal: '本体のサービスはどのように解約しましたか？',
    tie: 'サービスに必要な指定商品と、業者の販売への関与を確認しましたか？',
    use: '指定の消耗品に該当するか、誰が使わせたかを教えてください。',
  },
  visitkind: {
    place: '申込みや購入の契約をした場所はどこですか？',
    undertaking: 'その場で申込みや契約をしましたか？',
    invitation: '店舗に来た経緯はどれに当たりますか？',
  },
  cashsale: {
    saleKind: '契約を結んだ経緯はどれに当たりますか？',
    exchange: '契約をしたとき、引渡しなどと現金の全額払いは両方済みましたか？',
    salePrice: '契約した代金や対価は総額いくらですか？',
  },
  coolnotice: {
    saleKind: 'どの取引で通知の方法を確認しますか？',
    channel: 'どの方法で撤回や解除を知らせましたか？',
    applicability: '通知の相手や期間、適用範囲は確認できていますか？',
  },
  coolcost: {
    saleKind: '費用の負担を確認したい取引はどれですか？',
    object: 'どの費用の負担を確認しますか？',
    applicability: 'その対象について解除の効力が発生したことは確認できていますか？',
  },
  unordered: {
    request: '届いた商品について、注文や契約に心当たりはありますか？',
    purpose: 'その商品は生活用ですか？　営業用ですか？',
    dispatch: '誰宛てにどのような経緯で商品が届きましたか？',
  },
  accbase: {
    wageCase: '勤務先の数、賃金の締日、事故の時期は次のどれに当たりますか？',
    injuryMonth: '2026年の何月に事故が起きましたか？',
    priorWages: '事故月の前月末までの3か月分の対象賃金は合計いくらですか？',
  },
  acccharge: {
    firstPayment: '同じ通勤災害で、療養給付と初回の休業給付を受けますか？',
    workerHealth: '健康保険法上の日雇特例被保険者ですか？',
    careTotal: 'この療養に実際にかかった費用の総額はいくらですか？',
  },
  accclaim: { claimType: 'どの労災給付の請求時効を確認しますか？' },
  accassist: { difficulty: '労災の請求手続を進める上で、何に困っていますか？' },
  injuryreport: {
    reportCase: '事業者が報告する労働災害等の状況を教えてください。',
    awayDays: '死傷病報告で数える休業日数は何日ですか？',
    occurredMonth: 'その労働災害等は何月に起きましたか？',
  },
  visitweeks: {
    visitAdvice: '妊娠中か出産後か、個別の指示があるかを確認します。',
    gestation: 'いま妊娠何週ですか？',
  },
  pregend: {
    maternityStage: '解雇されたのは妊娠・出産のどの時点ですか？',
    otherProof: '妊娠・出産等が解雇理由でないと事業主が証明しましたか？',
  },
  sexbias: { jobPhase: 'どんな場面の扱いに差がありますか？', jobGround: 'その違いは性別によるものですか？' },
  powercheck: {
    powerRelation: '相手に抵抗したり、要求を断ったりしにくい関係が背景にありますか？',
    powerRange: '業務上必要かつ相当な範囲を超えた言動でしたか？',
    powerImpact: '働く環境に支障が出ていますか？',
  },
  customercheck: {
    clientRelation: '相手は顧客・取引先など、職場の事業に関係する人ですか？',
    clientRange: '業務の内容などから、社会通念上許される範囲を超えた言動でしたか？',
    clientImpact: '働く環境に支障が出ていますか？',
  },
  reportharm: {
    reportTopic: 'どのような相談をした、または相談への対応を手伝ったのですか？',
    reportAction: '不利益を受けた方の関わり方を教えてください。',
    reportConsequence: 'その行動が理由で不利益に扱われましたか？',
  },
  equalpart: {
    shortKind: '雇用契約上はどの区分の方ですか？',
    sameDuties: '通常の労働者と比べて、業務内容と責任の程度は同じですか？',
    sameRange: '雇用が終わるまでの職務・配置の変更範囲も同じ見込みですか？',
  },
  explainpart: {
    shortKind: '雇用契約上はどの区分の方ですか？',
    explainWhen: '待遇の説明に関して、どの場面を確認したいですか？',
  },
  unionharm: {
    unionActivity: '労働組合に関わるどんな行動をとりましたか？',
    unionHarm: 'その行動を理由に不利益を受けましたか？',
  },
  bargain: {
    bargainingParty: '交渉を申し入れたのは誰ですか？',
    bargainingReason: '会社は交渉にどう対応しましたか？',
  },
  strikevote: {
    voteMethod: '規約の要件と投票方法はどれに当てはまりますか？',
    voteMembers: '投票に参加した全員で何人ですか？',
    voteYes: 'そのうち、賛成したのは何人ですか？',
  },
  wagecut: {
    cutScope: '今回の減給は、就業規則に定めた制裁ですか？',
    avgDaily: '労働基準法上の平均賃金は、1日いくらですか？',
    grossPeriod: '今回の支払期の、減給前の賃金総額はいくらですか？',
    largestCut: '最も大きい1件の減給はいくらですか？',
    allCuts: 'その1件を含め、同じ支払期の減給は合計いくらですか？',
  },
  workpenalty: {
    breach: 'どんな契約に関する負担ですか？',
    damageTerm: '支払う額はいつ、どう決まりましたか？',
  },
  paydeduct: {
    deductKind: '給与からどんな形で引かれますか？',
    deductBasis: '今回の費目を差し引ける根拠はどれですか？',
  },
  paycycle: {
    payNature: 'いつ支払うか確認したい賃金の種類は？',
    payPattern: 'いつ支払うと決まっていますか？',
  },
  exitproof: {
    exitField: '退職証明書のどの項目について知りたいですか？',
    itemRequest: 'その項目を含めて、本人が証明を請求しましたか？',
  },
  dismissproof: {
    proofTiming: '解雇の理由を書面で求めたのはいつですか？',
    proofExit: '現在はどの状況ですか？',
  },
  assistlimit: {
    assistSpeed: 'どの時速での上限を調べますか？',
    assistKind: 'どの種類の自転車で走っていますか？',
  },
  assistcheck: {
    assistSpeed: '補助力を測ったときの時速は？',
    assistKind: 'どの種類の自転車で走っていますか？',
    assistPercent: '人の力を100%とすると、モーターの補助力は何%ですか？',
  },
  smallmotor: {
    motorLength: '車体の長さは？',
    motorWidth: '車体の幅は？',
    motorWatts: 'モーターの定格出力は？',
    motorTop: '最も速い設定で、構造上の最高速度は？',
    motorGear: '切替・クラッチ・表示灯の仕様は？',
  },
  smallage: { smallClass: '車両の区分は確認できていますか？', riderAge: '運転する方の満年齢は？' },
  smallwalk: {
    slowMode: '歩道を走る設定で、表示灯と速度制限はどうなりますか？',
    safeBody: '車体とけん引の条件は満たしていますか？',
    walkPermit: '歩道の標識や警察官等の指示は？',
  },
  pedaluse: { pedalClass: '車両の区分はどれですか？', pedalMotion: '道路でどう使いますか？' },
  cyclefit: {
    longCm: '車体の長さは何cmですか？',
    wideCm: '車体の幅は何cmですか？',
    structure: '車体の構造とほかの車両のけん引について、どれに当たりますか？',
  },
  cyclebrake: {
    braking: 'ブレーキが効くのはどの車輪ですか？',
    performance: '規定の条件で、ブレーキの性能は確認できていますか？',
  },
  cyclelamp: {
    phase: '自転車で走るのは日中ですか、夜間ですか？',
    sight: '一般道路のどんな場所を走りますか？',
  },
  cyclerear: {
    rearUse: '走る時間帯と尾灯の点灯状況を教えてください。',
    reflector: '後方の反射器材は、どの条件に当たりますか？',
  },
  cyclepath: {
    way: '普通自転車と道路の区分について、どれに当たりますか？',
    reason: '自転車道を通らない事情はありますか？',
  },
  cyclecross: {
    band: '横断する場所やその付近に、自転車横断帯はありますか？',
    interference: '乗って渡ると、歩行者や他の車の通行を妨げるおそれはありますか？',
  },
  cycleturn: {
    direction: '自転車で車道からどちらへ曲がりますか？',
    corner: '交差点の信号と、付近の自転車横断帯はどうなっていますか？',
  },
  lightphase: {
    traveler: '誰が、どの方向に進みますか？',
    lamp: 'その人や車に対する信号は、どの表示ですか？',
  },
  speedlimit: {
    zone: '普通乗用車で走る道路には、どんな区分や設備がありますか？',
    posted: 'その場所・時間・車に適用される最高速度の指定はありますか？',
  },
  seatbelt: {
    seat: '誰のシートベルトですか？',
    beltCase: '運転や着用に関して、どのような事情がありますか？',
  },
  drivephone: {
    moving: '何に乗っていて、動いていますか？',
    phoneUse: '通話や画面の見方はどれに当たりますか？',
  },
  drivealcohol: { scene: '確認したい人の行為と、酒気の状況を選んでください。' },
  hardbrake: {
    decel: 'どのように減速しましたか？',
    necessity: '危険を防ぐため、ほかに安全な方法がない状況でしたか？',
  },
  sidebyside: {
    formation: '何台で並んで走りますか？ 種類も確認してください。',
    permission: 'その道路に並進できる標識・標示がありますか？',
  },
  schoolbus: { bus: 'どんなバスが、どのように停車していますか？' },
  junction: {
    road: 'どちらかが優先道路ですか？ 道幅には明らかな違いがありますか？',
    side: '交差する車はどちらから来ますか？',
  },
  childseat: { age: '車に乗せるお子さんは何歳ですか？', ride: 'どんな車に、どのような事情で乗りますか？' },
  sidewalk: {
    age: '自転車を運転する方は何歳ですか？',
    bicycle: '普通自転車ですか？ 警察官などから禁止の指示はありましたか？',
    ground: '通行可の標識や、ほかに当てはまる事情がありますか？',
  },
  helmet: { role: '誰のヘルメットについて確認しますか？' },
  blueticket: { age: '自転車を運転した時点で何歳ですか？' },
  license: {
    age: '受験や取得を考えている日の満年齢は何歳ですか？',
    months: 'その日は、直近の誕生日から何か月たっていますか？',
  },
  stoptype: { purpose: '車を止めた理由と状況を教えてください。', driver: '運転者は車を離れましたか？' },
  nostop: {
    place: 'どの場所からの距離を測りますか？',
    distance: 'その位置からの距離はどのくらいですか？',
    applicability: '運行時間、標識や緊急停止などの事情はありますか？',
  },
  nopark: {
    place: 'どこからの距離を測りますか？',
    distance: 'その位置からの距離はどのくらいですか？',
    applicability: '駐車の扱いや許可などで、確認が必要なことはありますか？',
  },
  clearance: {
    width: '車の右側に残る道路の幅はどれだけですか？',
    applicability: '標識による指定や積み下ろしなどの事情はありますか？',
  },
  alcohol: { age: '飲酒する時点の満年齢は何歳ですか？' },
  tobacco: { age: '喫煙する時点の満年齢は何歳ですか？' },
  criminalage: { age: '行為があったときの満年齢は何歳ですか？' },
  salary: {
    profile: 'どの条件で試算しますか？',
    gross: '2026年の給与年収はいくらですか？',
    insurance: '年間の社会保険料控除はいくらですか？',
    locality: '翌年度の住民税と森林環境税も含めますか？',
  },
  break: {
    work: '休憩を除いて、何時間働きましたか？',
    rest: '勤務の途中で、自由に休めた時間はどれくらいですか？',
    applicability: '休憩の取り方や働き方に、特別な事情はありますか？',
  },
  leave: {
    months: '今回の基準日まで、何か月続けて勤務しましたか？',
    total: '対象の期間に、働くことになっていた日は全部で何日ですか？',
    attended: 'そのうち、出勤として扱う日は何日ですか？',
    minutes: '契約で決まっている週の労働時間はどれくらいですか？',
    period: '勤務日数は週単位で決まっていますか？',
    days: '契約で決まっている労働日数は何日ですか？',
    applicability: '基準日と出勤扱いの日数は確認できていますか？',
  },
  designation: {
    grant: '今回、新たに付与された法定の年休は何日ですか？',
    credited: '自分で請求した年休と計画年休で、何日取得しましたか？',
    applicability: '付与や取得の方法について、どちらに当てはまりますか？',
  },
  notice: {
    notice: '解雇を何日前に予告されましたか？',
    applicability: '解雇の制限や適用除外に関係する事情はありますか？',
  },
  conversion: {
    contracts: 'これまでに始まった有期契約は、合わせて何件ですか？',
    months: '今の契約が終わるまでを含めて、契約期間は合計何か月ですか？',
    applicability: '同じ勤務先で契約は続いていますか？',
  },
  postpartum: {
    day: '出産の翌日から数えて何日目ですか？',
    request: '本人から仕事を再開したいという申し出はありますか？',
    doctor: '医師が、その仕事をしても支障がないと認めましたか？',
  },
  wage: {
    prefecture: '勤務先はどの都道府県ですか？',
    day: '実際に働いた日はいつですか？',
    hourly: '比較の対象になる時給はいくらですか？',
    applicability: '対象となる賃金と適用する地域は確認できていますか？',
  },
  'wage-conversion': {
    daily: '対象となる日給はいくらですか？',
    monthly: '月給部分の合計はいくらですか？',
    excluded: '月給のうち、比較から除く額はいくらですか？',
    annualDays: '年間の所定労働日数は何日ですか？',
    minutes: '1日の所定労働時間はどれくらいですか？',
    ...pay,
  },
  'wage-commission': {
    fixed: '比較に含める固定月給はいくらですか？',
    variable: 'その月に比較に含める歩合給はいくらですか？',
    scheduled: '1か月あたりの平均所定労働時間はどれくらいですか？',
    actual: 'その月に実際に働いた時間は合計どれくらいですか？',
    ...pay,
  },
  holiday: { day: '休日かどうかを調べたいのはいつですか？' },
  adult: { born: '生年月日はいつですか？', on: 'いつの時点での年齢を確認しますか？' },
  election: {
    born: '生年月日はいつですか？',
    on: '選挙期日はいつですか？',
    post: 'どの年齢要件を確認しますか？',
  },
  period: {
    event: '期間が始まった日はいつですか？',
    start: 'その日の何時から始まりましたか？',
    unit: '期間はどの単位で決まっていますか？',
    amount: '期間の長さを数字で教えてください。',
    custom: '休日に取引をしない慣習はありますか？',
  },
  registry: {
    event: 'どちらの届出について確認しますか？',
    location: '出生または死亡の場所はどちらですか？',
    on: '出生の日か、死亡を知った日を教えてください。',
  },
  appeal: lawsuit,
  suit: lawsuit,
  'court-day': {
    end: '休日を考慮する前の期限はいつですか？',
    applicability: '確認したいのは、どちらの期間ですか？',
  },
  inheritance: family,
  allowance: {
    others: '人数制限の対象となる普通養子を除くと、相続人は何人ですか？',
    adopted: '人数制限を受ける普通養子は何人ですか？',
    natural: '実子、または実子として扱う人はいますか？',
    applicability: '相続人の数え方は確認できていますか？',
  },
  estate: { taxable: '基礎控除を引いた後の課税遺産総額はいくらですか？', ...family },
  income: {
    taxable: '所得控除を引いた後の金額はいくらですか？',
    applicability: '所得の種類や特例について、どちらに当てはまりますか？',
  },
  gift: {
    general: '一般贈与財産の合計はいくらですか？',
    preferred: '特例贈与財産の合計はいくらですか？',
    applicability: '贈与の区分や控除について、どちらに当てはまりますか？',
  },
  interest: {
    ...loan,
    kind: '今回の借り入れはどの形に当てはまりますか？',
    balance: '同じ貸主からの、ほかの対象元本はいくらですか？',
  },
  damages: { ...loan, kind: '貸主は業として貸し付けていますか？' },
  cancellation: {
    fee: '違約金と予定された損害賠償額の合計はいくらですか？',
    average: '確認できた平均的な損害はいくらですか？',
    applicability: '比較の前提は確認できていますか？',
  },
  'consumer-delay': {
    rate: '支払いが遅れたときの年率は何％ですか？',
    applicability: 'どのような契約ですか？',
  },
  cooling: {
    method: 'どのような取引をしましたか？',
    start: '期間を数え始める日はいつですか？',
    sent: '通知を出した日はいつですか？',
    applicability: '取引の条件や数え始める日は確認できていますか？',
  },
  'mail-return': {
    received: '商品を受け取った日はいつですか？',
    terms: '返品についての特約が表示されていましたか？',
  },
  minor: { action: 'どのような行為について確認しますか？' },
  land: {
    stage: '新しい契約ですか、それとも更新ですか？',
    years: '契約で決めた期間は何年ですか？',
    applicability: 'どの種類の借地ですか？',
  },
  building: { months: '契約で決めた期間は何か月ですか？', kind: '建物の賃貸借契約の種類はどれですか？' },
  marriage: { first: '1人目の方は満何歳ですか？', second: 'もう1人の方は満何歳ですか？' },
  quorum: member,
  repass: { ...member, yes: '再議決に賛成したのは何人ですか？' },
  amendment: {
    lower: '衆議院の総議員数は何人ですか？',
    lowerYes: '衆議院で賛成したのは何人ですか？',
    upper: '参議院の総議員数は何人ですか？',
    upperYes: '参議院で賛成したのは何人ですか？',
  },
  stock: {
    kind: '確認したい決議の種類はどちらですか？',
    total: '行使できる議決権は全部で何個ですか？',
    attending: '出席した株主の議決権は何個ですか？',
    votes: '賛成の議決権は何個ですか？',
    applicability: '定款や議案に特別な決まりはありますか？',
  },
}

// Put the explicit "unknown" option first only when it leads to the same
// outcome as every possible response. A skipped value is never inferred.
export function mayLeaveUnconfirmed(rule: Rule, key: string, facts: Facts) {
  if (
    !(
      (rule.id === 'paycycle' && key === 'payPattern') ||
      ['assistlimit', 'assistcheck', 'smallwalk', 'smallmotor'].includes(rule.id) ||
      (rule.id === 'cyclefit' && key === 'structure') ||
      (rule.id === 'cyclebrake' && key === 'performance') ||
      (rule.id === 'cyclerear' && key === 'reflector') ||
      (rule.id === 'cyclepath' && key === 'reason') ||
      (rule.id === 'railstop' && (key === 'condition' || key === 'signal')) ||
      (rule.id === 'sidebyside' && key === 'permission') ||
      (rule.id === 'hardbrake' && key === 'necessity') ||
      (rule.id === 'bikestrip' && key === 'crowd')
    )
  )
    return false
  const field = rule.fields[key]
  if (field.type !== 'choice' || !Object.hasOwn(field.choices, 'review')) return false
  const unknown = assess(rule, { ...facts, [key]: 'review' })
  if (unknown.status !== 'calculated') return false
  return Object.keys(field.choices).every((value) => {
    const d = assess(rule, { ...facts, [key]: value })
    return (
      d.status === 'calculated' &&
      d.headline === unknown.headline &&
      JSON.stringify(d.values) === JSON.stringify(unknown.values)
    )
  })
}

export function promptFor(rule: Rule, key: string, facts: Facts) {
  const offence = offencePrompt(rule.id, key)
  if (offence) return offence
  if (rule.id === 'jobdaily' && key === 'basis') {
    if (typeof facts.monthlyWage === 'number')
      return '月給' + facts.monthlyWage.toLocaleString('ja-JP') + '円は、対象の6か月とも同じでしたか？'
    if (typeof facts.sixWages === 'number')
      return (
        '6か月で' + facts.sixWages.toLocaleString('ja-JP') + '円ですね。賃金の支払い方を確認してください。'
      )
  }
  if (
    key === 'eventDay' &&
    (rule.id === 'jobexit' || rule.id === 'hireout') &&
    (facts.basis === 'leaving' || facts.basis === 'lost')
  )
    return facts.basis === 'leaving' ? '通常の退職日はいつですか？' : '確認した資格喪失日はいつですか？'
  if (
    rule.id === 'railstop' &&
    key === 'signal' &&
    (facts.condition === 'alarm' || facts.condition === 'jam')
  )
    return '今は進入禁止です。記録に加える踏切の信号は分かりますか？'
  if (rule.id === 'railstop' && key === 'condition' && facts.signal === 'red')
    return '停止信号のため進めません。踏切と前方の状況も分かりますか？'
  if (rule.id === 'bikestrip' && key === 'crowd' && (facts.strip === 'right' || facts.strip === 'closed'))
    return 'この路側帯は走れません。歩行者への影響も分かりますか？'
  if (rule.id === 'leave' && key === 'days' && facts.period)
    return (facts.period === 'annual' ? '年間' : '週') + 'の所定労働日数は何日ですか？'
  if (rule.id === 'period' && key === 'amount' && facts.unit) {
    const unit = rule.fields.unit
    if (unit.type === 'choice' && Object.hasOwn(unit.choices, facts.unit))
      return '何' + unit.choices[facts.unit] + 'の期間ですか？'
  }
  if (rule.id === 'registry' && key === 'on' && facts.event)
    return facts.event === 'death' ? '死亡の事実を知った日はいつですか？' : '生まれた日はいつですか？'
  return prompts[rule.id]?.[key] ?? rule.fields[key].label + 'を教えてください。'
}
