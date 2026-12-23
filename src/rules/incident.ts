import { choice, conditionalRule, result, review, rule } from '../engine.ts'

export const incidentSources = {
  incident: {
    title: '大阪府警察　交通事故を起こしたら',
    url: 'https://www.police.pref.osaka.lg.jp/kotsu/14604.html',
  },
  point: {
    title: '兵庫県警察　交通事故の場合の措置・警察官への報告（2ページ）',
    url: 'https://www.police.pref.hyogo.lg.jp/traffic/pdf_files/kyugo_gimu.pdf#page=2',
  },
  cycling: {
    title: '兵庫県警察　自転車の交通事故の報告と救護（13ページ）',
    url: 'https://www.police.pref.hyogo.lg.jp/traffic/bicycle/data/tyugaku_s.pdf#page=13',
  },
  urgent: {
    title: '警視庁　こんなときこそ110番',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/jiken_jiko/110/110_110.html',
  },
  certificate: {
    title: '自動車安全運転センター　交通事故証明書の申請方法と申請できる人',
    url: 'https://www.jsdc.or.jp/certificate/tabid/113/Default.aspx',
  },
  online: {
    title: '自動車安全運転センター　よくある質問「交通事故証明書をインターネットで申請するための条件は？」',
    url: 'https://www.jsdc.or.jp/library/research/tabid/126/Default.aspx',
  },
  scene: {
    title: '兵庫県警察　立ち去りの事例と報告上の注意（1ページ）',
    url: 'https://www.police.pref.hyogo.lg.jp/traffic/pdf_files/kyugo_gimu.pdf#page=1',
  },
}
const g = incidentSources
const area = '道路交通'
const uncertain = 'ほかの事情・分からない'
const basic = 'traffic.67.2'
const duties = 'traffic.72.1'
const stay = 'traffic.72.2'
const direction = 'traffic.72.3'
const exception = 'traffic.72.4'
const passenger = 'traffic.73.1'
const proof = 'safetyCenter.29.1'
const documentFacts = 'safetyCenterRules.10.1'
const onRoad = [g.incident, g.point, g.cycling, g.urgent]
const evidence = [g.certificate, g.online]
const urgent = '現場では安全を確保し、けが人の救護と119番、二次事故の防止、警察への報告を優先します。'
const general =
  '国内の道路上の事故を扱います。特定自動運行、故意の犯罪、責任割合、罰則、賠償や保険の判断は対象外です。'
const doubt =
  '損傷やけがを見落としている場合があります。現場で当事者だけで結論を出さずに警察に連絡してください。'
export const firstActions = [
  ['停止と安全確保', '自転車も含め、関係する運転者は直ちに止まり、けが人を救護し、二次事故を防ぎます。'],
  ['救急は119番', 'けが人がいれば救急車を呼びます。'],
  ['警察は110番', '物損だけでも直ちに報告します。現場に警察官がいればその人に伝えてください。'],
] as const
export const reportContents = [
  ['日時と場所', '何時ごろ、どの道路のどの位置か。交差点名や目印も確認します。'],
  ['人の被害', '死傷者の数とけがの程度を、分かる範囲で伝えます。'],
  ['物の被害', '壊れた物と壊れ方。相手の車、ガードレールなども含めます。'],
  ['積載物', '事故に関係した車両等の積み荷を伝えます。'],
  ['とった措置', '救護や二次事故防止など、すでに行ったことを伝えます。'],
] as const

export const reportText = reportContents.map(([label, note]) => label + '　' + note).join('\n')
export const certificateLimits = { injury: 5, property: 3 } as const

const crashcase = conditionalRule({
  id: 'crashcase',
  area,
  name: '接触のない事故と物の損壊',
  primary: basic,
  inputRefs: () => [basic, 'traffic.2.1', duties],
  reading: onRoad,
  question: '接触がなくても、けがや物損があれば交通事故になる？',
  scope: general + '車両等の交通による死傷・物の損壊の有無を確認します。危険運転の違法性は判定しません。',
  fields: {
    traffic: choice('関係した交通', {
      vehicle: '自転車・自動車等の車両や路面電車の交通',
      walk: '歩行者同士だけで車両等は関係しない',
      unclear: uncertain,
    }),
    loss: choice('発生した被害', {
      injury: '人のけが・死亡のみ',
      property: '物の損壊のみ',
      both: '人と物の両方',
      none: '人の死傷も物損もないと確認済み',
      unclear: 'けがや破損の有無が不明',
    }),
    cause: choice('交通と被害の関係', {
      direct: '接触などで被害を生じた',
      indirect: '接触はないが回避時の転倒などで被害を生じた',
      disputed: '関係が分からない・争いがある',
    }),
  },
  inactive: ({ traffic, loss }) =>
    traffic === 'walk' || traffic === 'unclear' || loss === 'none' || loss === 'unclear' ? ['cause'] : [],
  run({ traffic, loss, cause }, step) {
    if (!traffic || !loss || traffic === 'unclear' || loss === 'unclear') return review(doubt)
    step(
      '事故の定義',
      '車両等の交通による人の死傷または物の損壊を確認します。自転車も車両に含まれます。',
      basic,
      'traffic.2.1',
    )
    if (traffic === 'walk' || loss === 'none')
      return result(
        'unmet',
        '入力では道路交通法の交通事故の要件がそろいません',
        doubt + '救護や民事責任の問題は別です。',
        { incident: 0 },
      )
    if (!cause || cause === 'disputed')
      return review('接触の有無だけで、交通と被害の関係を確定できません。' + doubt)
    step(
      '交通と被害の関係',
      cause === 'indirect'
        ? '車両等の交通が原因との前提です。直接の接触は必須条件ではありません。'
        : '車両等の交通で被害が生じたとの前提です。',
      basic,
    )
    step('事故後の措置', urgent, duties)
    return result(
      'met',
      loss === 'property' ? '物損だけでも交通事故に該当します' : '道路交通法の交通事故に該当します',
      urgent + '相手が大丈夫と言っただけでは報告を省けません。',
      { incident: 1 },
    )
  },
})

const crashaid = conditionalRule({
  id: 'crashaid',
  area,
  name: '交通事故での停止と救護',
  primary: duties,
  inputRefs: () => [duties, exception, passenger],
  reading: onRoad,
  question: '自転車と車の事故では、誰が止まり、けが人を救護する？',
  scope: general + '道路交通法上の交通事故が発生し、当該車両等に関係する人の72条1項前段の原則を確認します。',
  fields: {
    rider: choice(
      '事故車両での立場',
      {
        driver: '運転者・自転車の運転者',
        crew: '運転者以外の乗務員',
        passenger: '乗務員ではない同乗者',
        outside: '事故車両に乗っていない目撃者',
        unclear: uncertain,
      },
      '乗務員は運転以外の乗務を担当する人です。一般の同乗者と区別します。',
    ),
    setting: choice('車両や業務の状況', {
      standard: '通常の運転で72条4項の特例に該当しない',
      special: '救急・傷病者の運搬・乗合自動車などの業務中',
      unclear: uncertain,
    }),
    victim: choice('けが人の状況', {
      injury: 'けが人がいる',
      property: 'けが人がいないと確認済みの物件事故',
      unclear: 'けがの有無を確認できない',
    }),
  },
  inactive: ({ rider, setting }) =>
    rider === 'outside' || rider === 'passenger' || rider === 'unclear'
      ? ['setting', 'victim']
      : setting && setting !== 'standard'
        ? ['victim']
        : [],
  run({ rider, setting, victim }, step) {
    if (!rider || rider === 'unclear') return review(urgent + '運転者、乗務員、乗客の区別を確認します。')
    if (rider === 'outside' || rider === 'passenger') {
      step('対象となる立場', '72条1項前段の主体は関係車両等の運転者とその他の乗務員です。', duties)
      if (rider === 'passenger')
        step('同乗者の義務', '運転者等の応急措置と警察への報告を妨げてはいけません。', passenger)
      return result(
        'unmet',
        '72条1項前段の運転者等には当たりません',
        '安全な場所から救急や警察への通報に協力してください。' +
          (rider === 'passenger' ? '救護や報告の妨害は禁止です。' : ''),
        { act: 0 },
      )
    }
    if (setting !== 'standard' || !victim)
      return review(urgent + '業務上の特例があっても、対応を省略できるわけではありません。')
    step(
      '停止と危険防止',
      '事故に関係した運転者とその他の乗務員は、直ちに停止し、救護や危険防止等の必要な措置を講じます。',
      duties,
    )
    const known = victim === 'property'
    return result(
      'met',
      known ? '物損だけでも停止と危険防止が必要です' : '直ちに停止し、救護と危険防止を優先します',
      known ? 'けがや危険を再確認し、警察への報告も行います。' : urgent,
      { act: 1 },
    )
  },
})

const crashreport = rule({
  id: 'crashreport',
  area,
  name: '交通事故の報告者と報告先',
  primary: duties,
  reading: onRoad,
  inputRefs: () => [duties, exception, basic],
  question: '物損だけでも警察に報告する？　運転者が負傷したら誰がどこへ伝える？',
  scope:
    general +
    '交通事故が発生した場合の警察への報告です。保険会社や勤務先への連絡、消防への通報は別に必要になり得ます。',
  fields: {
    operator: choice('運転者が報告できるか', {
      able: '運転者が報告できる',
      unable: '運転者の死亡・負傷のためやむを得ず他の乗務員がいる',
      unknown: '他の乗務員がいない・誰ができるか不明',
      special: '業務を続ける車両の特例を検討中',
    }),
    police: choice('警察官の所在', {
      there: '事故現場に警察官がいる',
      absent: '現場に警察官はいない',
      uncertain: '確認できない',
    }),
  },
  run({ operator, police }, step) {
    step(
      '報告の要否',
      '物損だけの事故、軽いけが、相手の了承や立ち去りだけでは、警察への報告を省略できません。',
      duties,
      basic,
    )
    if (operator === 'special' || operator === 'unknown' || police === 'uncertain')
      return review(
        '運転者の状態・乗務員や警察官の所在を確認してください。現場で未報告なら直ちに110番へ。' + urgent,
      )
    const who = operator === 'able' ? '運転者' : 'その他の乗務員'
    const where = police === 'there' ? '現場の警察官' : '最寄りの警察署等の警察官'
    step(
      '報告する人',
      operator === 'able'
        ? '報告の主体は原則として運転者です。'
        : '死亡・負傷で運転者による報告がやむを得ずできない場合です。一般の同乗者を乗務員とは扱いません。',
      duties,
    )
    step('報告する事項', reportText, duties)
    return result(
      'calculated',
      who + 'が' + where + 'に報告します',
      (police === 'there'
        ? '現場の警察官に状況を伝え、指示に従ってください。'
        : '直ちに110番で警察に連絡してください。警察署等には派出所・駐在所を含みます。') +
        '相手方や保険会社に伝えただけでは足りません。',
      { crew: +(operator === 'unable'), scene: +(police === 'there') },
    )
  },
})

const crashwait = conditionalRule({
  id: 'crashwait',
  area,
  name: '事故現場の待機命令と警察官の指示',
  primary: stay,
  reading: onRoad,
  inputRefs: () => [duties, stay, direction],
  question: '事故の報告後、警察官は現場から離れないように命令できる？',
  scope: general + '警察官の権限についての確認です。必要な措置が終わったか、帰ってよいかは自動判定しません。',
  fields: {
    order: choice('警察官の対応', {
      remain: '報告を受けた最寄りの警察署等の警察官が救護・危険防止のため必要と判断',
      direct: '現場の警察官が救護・危険防止・交通の安全や円滑のため必要と判断',
      none: '警察官の判断や指示はまだ聞いていない',
      unclear: uncertain,
    }),
    party: choice('指示等を受ける人', {
      report: '警察へ報告した運転者（やむを得ない代わりの乗務員を含む）',
      crew: 'ほかの乗務員',
      passenger: '乗客・一般の同乗者',
      unclear: uncertain,
    }),
  },
  inactive: ({ order }) => (order === 'none' || order === 'unclear' ? ['party'] : []),
  run({ order, party }, step) {
    if (!order || order === 'none' || order === 'unclear' || !party || party === 'unclear')
      return review(urgent + '警察官の判断と指示に従ってください。現場を離れてよいかは判断できません。')
    const wait = order === 'remain'
    const applicable = party === 'report' || (!wait && party === 'crew')
    step(
      wait ? '到着までの待機命令' : '現場での指示',
      wait
        ? '報告を受けた警察官は必要な場合に報告者に待機を命じられます。'
        : '現場の警察官は運転者その他の乗務員に必要な指示ができます。',
      wait ? stay : direction,
      duties,
    )
    return result(
      applicable ? 'met' : 'unmet',
      !applicable
        ? 'この項の対象者には当たりません'
        : wait
          ? '警察官が到着するまで現場にとどまる命令が可能です'
          : '現場の警察官が必要な指示を出せます',
      'この確認だけで現場を離れられるとはいえません。安全を確保し、警察官に確認してください。',
      { authority: +applicable },
    )
  },
})

const crashresume = conditionalRule({
  id: 'crashresume',
  area,
  name: '業務中の事故と他の乗務員への対応の引継ぎ',
  primary: exception,
  reading: onRoad,
  inputRefs: () => [exception, duties],
  question: '業務中のバスや救急車で、事故後の対応を別の乗務員に任せられる条件は？',
  scope: general + '72条4項の条件の確認に限定します。運転者が現に運転を再開してよいかは判定しません。',
  fields: {
    duty: choice('車両と業務', {
      rescue: '緊急自動車',
      patient: '傷病者を運搬中の車両',
      bus: '業務中の乗合自動車',
      rail: '業務中のトロリーバス・路面電車',
      other: '上記以外の車両・自家用車など',
      unclear: uncertain,
    }),
    engaged: choice('その業務のために運転継続が必要か', {
      necessary: 'その業務のため、引き続き運転する必要がある',
      waiting: '運転を続ける必要がない',
      unclear: uncertain,
    }),
    substitute: choice(
      '他の乗務員にさせること',
      {
        aid: '別の乗務員が必要な救護・危険防止等の措置を行う',
        call: '別の乗務員が警察への報告を行う',
        no: '別の乗務員に任せていない・いない',
        passenger: '一般の乗客だけに任せた',
        unclear: uncertain,
      },
      '救護などの措置と報告の両方が必要です。分担と実施をそれぞれ確認します。',
    ),
  },
  inactive: ({ duty, engaged }) =>
    duty === 'other' || duty === 'unclear'
      ? ['engaged', 'substitute']
      : engaged === 'waiting' || engaged === 'unclear'
        ? ['substitute']
        : [],
  run({ duty, engaged, substitute }, step) {
    if (!duty || duty === 'unclear') return review(urgent + '特例の対象となる車両・業務かを確認します。')
    step(
      '車両と業務',
      '対象車両であっても、その業務のため引き続き運転する必要がある場合に限ります。',
      exception,
    )
    if (duty === 'other' || engaged === 'waiting')
      return result('unmet', 'この車両・業務では特例の条件を満たしません', urgent, { handover: 0 })
    if (engaged !== 'necessary' || !substitute || substitute === 'unclear')
      return review(urgent + '業務の必要性と他の乗務員への分担を確認してください。')
    const ok = substitute === 'aid' || substitute === 'call'
    step(
      '誰に何を任せたか',
      '他の乗務員に必要な措置を講じさせ、又は報告させる必要があります。一般の乗客だけでは足りません。',
      exception,
      duties,
    )
    return result(
      ok ? 'met' : 'unmet',
      ok ? '72条4項の業務継続の条件に当たります' : '他の乗務員への引継ぎの条件を満たしません',
      '救護・危険防止と報告を省略できません。この結果は運転再開の許可ではありません。警察官の指示を確認してください。',
      { handover: +ok },
    )
  },
})

const crashride = rule({
  id: 'crashride',
  area,
  name: '事故の同乗者による妨害の禁止',
  primary: passenger,
  reading: onRoad,
  inputRefs: () => [passenger, duties],
  question: '同乗していた人が救護や警察への報告を妨げてもいい？',
  scope: general + '当該車両等の運転者等以外の乗車者について、73条の禁止の範囲を確認します。',
  fields: {
    onboard: choice('事故車両との関係', {
      passenger: '事故車両の一般の同乗者・乗客',
      crew: '運転者その他の乗務員',
      outside: '事故車両に乗っていなかった',
      unclear: uncertain,
    }),
    obstruct: choice('妨げる行為', {
      aid: '運転者等による救護・危険防止等を妨げる',
      call: '運転者等による警察への報告を妨げる',
      none: '妨げる行為がない',
      unclear: '言動が妨害に当たるか不明',
    }),
  },
  run({ onboard, obstruct }, step) {
    if (onboard === 'unclear' || obstruct === 'unclear')
      return review('乗車の有無、乗務員の立場、行為の内容を確認します。' + urgent)
    const ban = onboard === 'passenger' && obstruct !== 'none'
    step(
      '乗務員ではない乗車者',
      '当該車両等の運転者等以外の乗車者が、運転者等の措置や報告を妨げる行為を禁止します。',
      passenger,
      duties,
    )
    return result(
      ban ? 'met' : 'unmet',
      ban ? '同乗者がその行為を妨げることは禁止されています' : 'この入力は73条の妨害の条件に当たりません',
      '他の行為が許されるかは判断しません。救護や通報に協力してください。',
      { barred: +ban },
    )
  },
})

const filed = choice(
  '事故の警察への届出',
  { yes: '警察に届出済み', no: '警察に届け出ていない', unclear: uncertain },
  '勤務先や保険会社への連絡とは区別します。',
)
const cited = '交付機関の案内に基づく確認です。警察の資料の有無などで結果は変わります。'
const late =
  '警察への届出がない事故は証明書を発行できません。現場では救護・危険防止と警察への報告を優先し、後から気づいたときは事故地を管轄する警察署へ至急相談してください。'
const crashcert = conditionalRule({
  id: 'crashcert',
  area,
  name: '交通事故証明書を申請できる人',
  primary: proof,
  inputRefs: () => [proof, documentFacts, 'safetyCenter.2.1'],
  reading: evidence,
  question: '事故証明を申請できるのは誰？　親族や代理人でも取れる？',
  scope:
    '自動車安全運転センターの交通事故証明書です。交付対象者、任意の代理申請の委任状、警察への届出だけを確認します。期間・本人確認・必要資料・過失割合や保険の給付決定は別です。',
  fields: {
    applicant: choice(
      '証明書の交付を受ける人',
      {
        driver: '事故の加害者',
        victim: '事故の被害者',
        interest: 'ほかに正当な利益を有すると認められる人',
        no: '当事者でも正当な利益を有する人でもない',
        unclear: '親族・保険関係者などで、利益の有無が不明',
      },
      '代理人が手続する場合も、交付を受ける本人の立場を選びます。親族である事実だけで正当な利益を確定しません。',
    ),
    delegate: choice('手続する人', {
      own: '本人が申請',
      letter: '本人の委任状を持つ代理人',
      no: '任意の代理人だが委任状なし',
      unclear: '法定代理人・不明・その他',
    }),
    filed,
  },
  inactive: ({ applicant, delegate }) =>
    applicant === 'no' || applicant === 'unclear'
      ? ['delegate', 'filed']
      : delegate === 'no' || delegate === 'unclear'
        ? ['filed']
        : [],
  run({ applicant, delegate, filed }, step) {
    step(
      '交付対象者',
      '加害者、被害者、その他書面の交付について正当な利益を有すると認められる人の請求が対象です。',
      proof,
      documentFacts,
    )
    if (!applicant || applicant === 'unclear')
      return review('損害賠償請求権や保険金の受取など、正当な利益を示せるかセンターに確認します。')
    if (applicant === 'no')
      return result(
        'unmet',
        '交付を請求できる人の要件を満たしません',
        '本人の依頼を受けて手続する場合は、交付を受ける本人について判定します。',
        { request: 0 },
      )
    if (!delegate || delegate === 'unclear') return review('代理権や必要書類をセンターに確認してください。')
    step(
      'センターの申請案内',
      '代理人の場合は本人の委任状が必要です。インターネットは交通事故の当事者本人に限られます。',
      proof,
    )
    if (delegate === 'no') return result('unmet', '代理申請には本人の委任状が必要です', cited, { request: 0 })
    if (!filed || filed === 'unclear') return review('警察への届出を確認してください。')
    step(
      '証明する事実',
      '事故の発生日時・場所、当事者の住所・氏名、事故類型などを証明します。警察への届出のない事故は交付対象になりません。',
      proof,
      documentFacts,
    )
    return result(
      filed === 'yes' ? 'met' : 'unmet',
      filed === 'yes' ? '申請者・委任状・届出の条件を満たします' : '警察への届出を確認してください',
      filed === 'yes' ? cited + '交付を保証するものではありません。' : late,
      { request: +(filed === 'yes') },
    )
  },
})

const crashyears = rule({
  id: 'crashyears',
  area,
  name: '交通事故証明書を申請できる期間',
  primary: proof,
  reading: evidence,
  inputRefs: () => [proof, documentFacts],
  question: '交通事故証明書は事故から何年たつと原則交付できなくなる？',
  scope:
    '自動車安全運転センターが公表する原則の経過期間です。法律に年数の定めがあるという意味ではありません。保険請求や損害賠償請求の時効は扱いません。',
  fields: {
    accidentType: choice('警察の事故の取扱い', {
      injury: '人身事故',
      property: '物件事故（物損事故）',
      unclear: '切替え中・扱いが不明',
    }),
    elapsed: choice(
      '事故の発生から経過した期間',
      {
        under3: '3年未満',
        mid: '3年以上5年未満',
        expired: '5年以上',
        boundary: '境目の日で経過が不確か',
        unclear: uncertain,
      },
      '証明書の申請日や通院開始日から数えません。境目の正確な時点が不明ならセンターへ確認してください。',
    ),
  },
  run({ accidentType, elapsed }, step) {
    step(
      '交付機関の案内',
      '自動車安全運転センターは人身事故で5年、物件事故で3年の経過後は原則交付できないと案内しています。期間は交付機関の運用です。',
      proof,
      documentFacts,
    )
    if (accidentType === 'unclear' || elapsed === 'unclear' || elapsed === 'boundary')
      return review('事故地のセンター事務所等で事故の取扱区分と経過期間を確認してください。')
    const within = elapsed === 'under3' || (accidentType === 'injury' && elapsed === 'mid')
    const years = certificateLimits[accidentType]
    step(
      '発生からの期間',
      years + '年を' + (within ? 'まだ経過していません。' : 'すでに経過しています。'),
      proof,
    )
    return result(
      within ? 'met' : 'unmet',
      within
        ? '原則の' + years + '年を経過していません'
        : '原則の' + years + '年を経過しており通常は交付できません',
      within
        ? '申請者の条件と警察への届出を別に確認します。' + cited
        : '例外や具体的な取扱いは事故地のセンター事務所等に確認してください。保険や賠償の期限とは異なります。',
      { within: +within, years },
    )
  },
})

const crashnet = conditionalRule({
  id: 'crashnet',
  area,
  name: '交通事故証明書のネット申請',
  primary: proof,
  reading: evidence,
  inputRefs: () => [proof, documentFacts],
  question: '事故証明をネットで取れる？　代理人や引っ越した後でも申請できる？',
  scope:
    '自動車安全運転センターのインターネット申請に必要な本人・届出・住所の3条件のみ。交付の可否や代理人の窓口申請は別です。住所や氏名は入力しません。',
  fields: {
    requester: choice('インターネットで申請する人', {
      party: '交通事故の当事者本人',
      proxy: '代理人（委任状がある場合も含む）',
      other: '当事者本人以外の人',
      unclear: uncertain,
    }),
    filed,
    delivery: choice('届出住所と今の住まい', {
      same: '事故発生時に警察へ届け出た住所に今も住んでいる',
      changed: '転居などで届出住所には住んでいない',
      unclear: uncertain,
    }),
  },
  inactive: ({ requester, filed }) =>
    requester && requester !== 'party' ? ['filed', 'delivery'] : filed && filed !== 'yes' ? ['delivery'] : [],
  run({ requester, filed, delivery }, step) {
    step(
      '申請方法を区別',
      '交付対象者のうち、ネット申請は当事者本人だけが利用できます。これはセンターの申請方法の条件です。',
      proof,
    )
    if (!requester || requester === 'unclear') return review('交通事故の当事者本人による申請かを確認します。')
    if (requester !== 'party')
      return result(
        'unmet',
        'ネット申請は事故の当事者本人に限られます',
        '代理申請などは、委任状などの必要書類をセンターの窓口で確認してください。',
        { web: 0 },
      )
    if (!filed || filed === 'unclear') return review('事故の警察への届出を確認してください。')
    if (filed === 'no') return result('unmet', '届出のない事故はネット申請できません', late, { web: 0 })
    step(
      '届出時の住所',
      'センターでは証明書に記載の住所に限って郵送するため、届出住所に今も住んでいるかを確認します。',
      documentFacts,
      proof,
    )
    if (!delivery || delivery === 'unclear')
      return review('事故時に警察へ届け出た住所と現在の住まいを手元で確認してください。')
    return result(
      delivery === 'same' ? 'met' : 'unmet',
      delivery === 'same'
        ? '本人・届出・住所の3条件を満たします'
        : '現在の住所ではネット申請の条件を満たしません',
      delivery === 'same'
        ? cited + '経過期間も確認してください。'
        : '窓口または郵便振替などの別の手段をセンターで確認してください。',
      { web: +(delivery === 'same') },
    )
  },
})
export const incidentRules = [
  crashcase,
  crashaid,
  crashreport,
  crashwait,
  crashresume,
  crashride,
  crashcert,
  crashyears,
  crashnet,
]
