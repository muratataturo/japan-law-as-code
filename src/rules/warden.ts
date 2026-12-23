import { choice, integer, result, review, rule, conditionalRule } from '../engine.ts'

export const wardenSources = {
  identify: {
    title: '警視庁　駐車監視員資格者証の交付・欠格事由',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/tetsuzuki/kotsu/chusha_kanshiin/shikaku.html',
  },
  gpark: {
    title: '群馬県警　駐車監視員資格者講習、年齢と紛失時の案内（Q1〜10）',
    url: 'https://www.police.pref.gunma.jp/28638.html',
  },
  renewal: {
    title: '大阪府警　駐車監視員資格者証の再交付申請',
    url: 'https://www.police.pref.osaka.lg.jp/tetsuduki/hochisharyo/shikakushasho/12944.html',
  },
  evidence: {
    title: '群馬県警　資格者証の交付と提出書類',
    url: 'https://www.police.pref.gunma.jp/28641.html',
  },
  career: {
    title: '大阪府警　資格者講習・認定審査と資格者証の申請',
    url: 'https://www.police.pref.osaka.lg.jp/kotsu/tyusya/4/6046.html',
  },
  procedure: {
    title: '大阪府警　駐車監視員資格者証の書換え交付申請',
    url: 'https://www.police.pref.osaka.lg.jp/tetsuduki/hochisharyo/shikakushasho/12945.html',
  },
  company: {
    title: '群馬県警　放置車両の確認等に関する事務の法人登録',
    url: 'https://www.police.pref.gunma.jp/site/police/28639.html',
  },
  field: {
    title: '警視庁　放置車両の確認・標章取付けと駐車監視員の活動',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/kotsu/torishimari/ihan/hochi.html',
  },
  years: {
    title: '警視庁　駐車監視員資格者の認定',
    url: 'https://www.keishicho.metro.tokyo.lg.jp/tetsuzuki/kotsu/chusha_kanshiin/nintei.html',
  },
}
const area = '道路交通'
const card = 'traffic.51_13.1',
  order = 'traffic.51_13.2',
  barred = 'traffic.51_8.3',
  hire = 'traffic.51_12.3',
  show = 'traffic.51_12.4',
  carry = 'traffic.51_12.5',
  authority = 'traffic.51_8.1',
  criteria = 'traffic.51_8.4',
  renew = 'traffic.51_8.6',
  again = 'traffic.51_8.7',
  years = 'trafficOrder.17_6.1'
const papers = 'enforcement.2.2',
  course = 'enforcement.8.1',
  completed = 'enforcement.9.1',
  copy = 'enforcement.9.2',
  experience = 'enforcement.10.1',
  recognition = 'enforcement.10.4',
  substitute = 'enforcement.10.5',
  apply = 'enforcement.11.1',
  attached = 'enforcement.11.2',
  rewrite = 'enforcement.13.1',
  lost = 'enforcement.13.2',
  photo = 'enforcement.13.3'
const yes = { covers: 1 }
const incomplete =
  '未確認の点を交付先の公安委員会に確認してください。個人情報をここに入力する必要はありません。'
const checklist =
  '復権前の破産、一定の刑や命令等とその後の期間、一定の違法行為のおそれ、法定の中毒・業務に関する要件です。条文のイ〜ヘと規則を確認し、判断できない場合は未確認を選んでください。病名からは推定しません。'
const exclusion = (label: string) =>
  choice(
    label,
    { clear: '全項目を確認し該当なし', hit: '該当することを確認済み', check: '未確認・判断が難しい' },
    checklist,
  )
const eligibility = rule({
  id: 'wardencard',
  area,
  name: '駐車監視員資格者証の交付条件',
  question: '駐車監視員資格者証を取得する条件は？',
  scope:
    '道路交通法51条の13第1項の資格要件です。講習の申込み、実際の交付、就職や選任は別に確認します。年齢は交付時の満年齢です。',
  primary: card,
  reading: [wardenSources.identify, wardenSources.evidence, wardenSources.gpark],
  fields: {
    age: integer('交付時の年齢', '歳', 0, 125, '受講時の年齢とは区別します。'),
    training: choice(
      '講習修了か、同等以上との認定',
      {
        finished: '資格者講習の課程を修了',
        certified: '公安委員会の認定を受けた',
        neither: 'どちらもない・受講中',
        check: '確認が必要',
      },
      '職歴だけでは認定済みになりません。',
    ),
    bar: exclusion('道交法51条の8第3項2号イ〜ヘの欠格事由'),
    prior: choice(
      '不正取得等による返納命令と返納後の期間',
      {
        clear: '対象の命令なし・返納から2年経過',
        recent: '対象の命令があり返納から2年未満',
        check: '未返納・命令の種類や期間が不明',
      },
      '51条の13第2項2号か3号による命令に限ります。起算点は実際の返納日。第1号による命令だけなら現在の欠格事由を確認します。',
    ),
  },
  excludeCoverage(f) {
    if (f.age !== undefined && f.age < 18)
      return {
        headline: '資格者証の交付は18歳からです',
        detail: '受講できる年齢や委託先の採用条件とは別です。',
        refs: [card],
      }
    if (f.training === 'neither')
      return {
        headline: '講習の修了か公安委員会の認定が必要です',
        detail: '受講中や、認定審査に進める経歴があるだけでは交付条件に届きません。',
        refs: [card, completed, experience, recognition],
      }
    if (f.bar === 'hit')
      return {
        headline: '法定の欠格事由に該当します',
        detail: '確認済みの該当事由がある間は資格者証の交付を受けられません。',
        refs: [card, barred, 'enforcement.3.1', 'enforcement.4.1'],
      }
    if (f.prior === 'recent')
      return {
        headline: '対象の返納から2年を経過していません',
        detail: '第2項2号・3号の返納命令について、返納の日から2年を経過する必要があります。',
        refs: [card, order],
      }
  },
  incompleteReview(f) {
    if ([f.training, f.bar, f.prior].includes('check'))
      return {
        reason: '修了・認定、欠格事由又は返納状況が未確認です。',
        detail: incomplete,
        refs: [card, barred, order],
      }
  },
  run(f, step) {
    step(
      '年齢と資格',
      `${f.age}歳。${f.training === 'finished' ? '講習修了' : f.training === 'certified' ? '公安委員会の認定' : '修了又は認定を要確認'}。`,
      card,
      completed,
      recognition,
    )
    step(
      '欠格と返納',
      '法定の各事由と、第2項2号・3号の命令による返納日からの2年を別々に確認します。',
      card,
      barred,
      order,
      'enforcement.3.1',
      'enforcement.4.1',
    )
    if (f.training === 'check' || f.bar === 'check' || f.prior === 'check') return review(incomplete)
    step(
      '交付申請',
      '申請書、修了証明書か認定書、所定の住民票の写し、診断書、誓約書、資格者証用写真2枚を用意します。',
      apply,
      attached,
      papers,
    )
    return result(
      'met',
      '資格者証の交付条件を満たします',
      '公安委員会に交付申請をします。現場での確認等には、交付を受けた上で受託機関による選任などが必要です。',
      yes,
    )
  },
})

const career = conditionalRule({
  id: 'wardencareer',
  area,
  name: '駐車監視員の認定審査と経歴',
  question: '駐車監視員資格者講習に代わる認定を、実務経験で申請できる？',
  scope:
    '選んだ経歴ひとつについての年数要件です。異なる職種の期間は合算しません。同等の経歴は別に審査されます。',
  primary: experience,
  reading: [wardenSources.years, wardenSources.career],
  fields: {
    route: choice(
      'どの経歴で申請するか',
      {
        control: '道路交通関係法令違反の取締り事務',
        supervise: '確認事務の管理的・監督的地位',
        similar: '同等の経歴・職務内容を確認したい',
      },
      '一般的な警備や駐車場管理が当たるとは限りません。',
    ),
    fullYears: integer('その経歴での通算年数', '年', 0, 100, '従事期間を通算した後、満年数を入力します。'),
  },
  inactive: (f) => (f.route === 'similar' ? ['fullYears'] : []),
  run(f, step) {
    step(
      '経歴の区分',
      '道路交通関係法令違反の取締り事務は通算3年以上。確認事務の管理・監督は通算5年以上。いずれか又は同等の経歴が必要です。',
      experience,
    )
    if (f.route === 'similar' || f.fullYears === undefined)
      return review(
        '職務と期間を証明する資料を基に、同等の経歴として扱えるかを公安委員会に相談してください。',
      )
    const threshold = f.route === 'control' ? 3 : 5
    step(
      '年数の比較',
      `通算${f.fullYears}年を、選んだ経歴の${threshold}年以上という条件と照合しました。`,
      experience,
    )
    if (f.fullYears < threshold)
      return result(
        'unmet',
        'この経歴の通算年数が足りません',
        '他の経歴、同等性の審査や資格者講習の経路は別途確認できます。',
        { threshold },
      )
    step(
      '認定まで',
      '申請書と経歴を証する書面を提出し、技能・知識の審査を受けます。認定された場合は認定書が交付されます。',
      'enforcement.10.2',
      'enforcement.10.3',
      recognition,
      card,
    )
    return result(
      'met',
      '選んだ経歴の年数要件を満たします',
      '次は公安委員会の審査です。年数だけで認定や資格者証の交付が決まるわけではありません。',
      { threshold },
    )
  },
})

const note =
  '資格者証用の写真は申請前6か月以内の無帽・正面・上三分身・無背景、縦3.0×横2.4cm、裏面に氏名と撮影年月日。'
const conflict =
  '群馬県警Q&AのQ7・Q8にある「1枚」と規則13条3項の「2枚」に差があります。規則に従い2枚を用意し、申請先にもご確認ください。'
const contents = '申請書に住所・氏名・生年月日、番号・交付年月日、申請理由を記載します。'
const docs = rule({
  id: 'wardendoc',
  area,
  name: '駐車監視員の資格者証・修了証明書・認定書の手続',
  question: '駐車監視員資格者証をなくしたら、どこへ申請する？',
  scope:
    '交付済みの書類について、亡失・滅失と記載事項の変更を区別します。費用や受付時間、本人確認資料は交付した都道府県で確認してください。',
  primary: lost,
  reading: [wardenSources.gpark, wardenSources.evidence, wardenSources.renewal, wardenSources.procedure],
  fields: {
    paper: choice('交付を受けた書類', {
      card: '駐車監視員資格者証',
      completion: '講習修了証明書',
      recognition: '認定書',
      check: '名称が不明・別の書類',
    }),
    event: choice(
      '必要になった理由',
      {
        loss: 'なくした・盗まれた・滅失',
        change: '氏名など記載事項が変わった',
        same: '住所などが変わったが記載事項は同じ',
        check: '破損・複数の事情・不明',
      },
      '実物の記載事項と照合してください。紛失・盗難はまず警察署などに届け出てください。',
    ),
  },
  inputRefs: (f) =>
    f.paper === 'completion'
      ? [copy]
      : f.paper === 'recognition'
        ? [substitute, copy]
        : [rewrite, lost, photo, copy, substitute],
  run({ paper, event }, step) {
    if (paper === 'check')
      return review(
        '交付された書類の名称を交付元に伝えてください。交付申請に使う証明書と、現場で携帯する資格者証は別です。',
      )
    if (paper !== 'card') {
      const which = paper === 'completion' ? '講習修了証明書' : '認定書'
      step(
        '書類の区別',
        `${which}を交付した公安委員会が申請先です。資格者証の写真枚数を転用しません。`,
        copy,
        ...(paper === 'recognition' ? [substitute] : []),
      )
      if (event !== 'loss')
        return review('亡失・滅失の再交付以外は、この規定だけでは判断できません。交付元に確認してください。')
      step('再交付申請', contents, copy, ...(paper === 'recognition' ? [substitute] : []))
      return result(
        'met',
        which + 'の再交付を申請できます',
        'その書類を交付した公安委員会に申請書を提出します。' + contents,
        { reissue: 1, rewrite: 0 },
      )
    }
    if (event === 'check')
      return review('破損の程度や記載変更との重なりは、交付した公安委員会に相談してください。')
    if (event === 'same') {
      step(
        '変更の有無',
        '書換えの対象は資格者証の記載事項です。群馬県警Q8は本籍・住所だけの変更と氏名の変更を区別しています。',
        rewrite,
      )
      return result(
        'unmet',
        '資格者証の記載事項に変更はありません',
        'この規定の書換えを要する条件には当たりません。他の身分証や勤務先の手続は別です。',
        { reissue: 0, rewrite: 0 },
      )
    }
    const issue = event === 'loss'
    step(
      issue ? '亡失・滅失' : '記載事項の変更',
      contents +
        (issue
          ? '紛失・盗難は警察に届けて受理番号等を控えてください。'
          : '現在の資格者証も提出します。変更の事実を示す資料を求められる場合があります。'),
      issue ? lost : rewrite,
    )
    step('写真は2枚', note, photo, attached)
    step('案内と規則の違い', conflict, photo, attached)
    return result(
      'met',
      issue ? '資格者証の再交付を申請できます' : '資格者証の書換え申請が必要です',
      (issue ? '紛失・盗難を警察に届け出た上で、' : '現物を添え、') +
        '交付した公安委員会へ。写真は規則上2枚です。群馬県警Q&Aとの相違は下の根拠で確認できます。',
      { reissue: +issue, rewrite: +!issue, photos: 2 },
    )
  },
})

const qualify = choice('資格者証の交付', {
  yes: '交付を受け、有効な資格者証を持つ',
  no: '交付を受けていない・返納した',
  check: '有効性を確認中',
})
const check = (label: string, ok: string, ng: string) => choice(label, { yes: ok, no: ng, check: '未確認' })
const work = rule({
  id: 'wardenwork',
  area,
  name: '駐車監視員の選任・表示と携帯義務',
  question: '放置車両の確認標章を取り付ける駐車監視員の現場での条件は？',
  scope:
    '警察署長の委託を受けた放置車両確認機関が行わせる確認・標章の取付けに関する人的条件です。個別の標章の効力や雇用の可否は判断しません。',
  primary: hire,
  inputRefs: () => [hire, show, carry],
  reading: [wardenSources.field, wardenSources.gpark],
  fields: {
    qualified: qualify,
    appointed: check('受託機関による選任', '放置車両確認機関が選任した', '選任されていない'),
    display: choice('駐車監視員であることの表示', {
      uniform: '制服を着用',
      other: '制服以外の方法で表示',
      no: 'どちらの表示もない',
      check: '表示の適否が不明',
    }),
    badge: check('規則で定めた記章', '着用している', '着用していない'),
    carry: check('確認時の資格者証の携帯', '携帯している', '携帯していない'),
  },
  excludeCoverage(f) {
    if (f.qualified === 'no' || f.appointed === 'no')
      return {
        headline: '資格者証の交付と受託機関の選任が必要です',
        detail: '修了証明書だけ、又は資格者証を持っているだけでは確認等を行わせられません。',
        refs: [hire, card],
      }
    if (f.display === 'no' || f.badge === 'no')
      return {
        headline: '監視員の表示と規定の記章が必要です',
        detail: '制服か他の方法で監視員であることを表示し、併せて所定の記章を着用します。',
        refs: [show, 'enforcement.5.1'],
      }
    if (f.carry === 'no')
      return {
        headline: '現場での携帯義務を満たしません',
        detail: '放置車両の確認等の際には資格者証を携帯し、警察官等に求められたら提示します。',
        refs: [carry],
      }
  },
  run(f, step) {
    step('担当者', '資格者証の交付を受けた人の中から受託機関が選任します。', hire, card)
    step('外観', '制服その他の方法による表示と、所定の記章の両方が必要です。', show, 'enforcement.5.1')
    step('携帯と提示', '資格者証を携帯し、警察官等から提示を求められたときは提示します。', carry)
    if (Object.values(f).includes('check'))
      return review('未確認の点を放置車両確認機関に確認してください。表示の適否は具体的な状況によります。')
    return result(
      'met',
      '選任・表示・携帯の条件を満たします',
      '警察官等から求められたときは資格者証を提示します。個別の取締りの適法性までは判定していません。',
      yes,
    )
  },
})

const corp = rule({
  id: 'wardencorp',
  area,
  name: '放置車両の確認事務を受託する法人の登録',
  question: '放置車両の確認事務の法人登録には何が必要？',
  scope:
    '申請法人の登録・更新の実体要件を確認します。個人の資格や各都道府県の入札条件、契約の成立は対象外です。',
  primary: criteria,
  inputRefs: () => [authority, barred, criteria, renew, years],
  reading: [wardenSources.company],
  fields: {
    entity: check('申請者の法人格', '法人である', '法人ではない'),
    previous: choice('道交法51条の10による登録の取消し', {
      clear: '取消しなし・取消日から2年経過',
      recent: '取消日から2年未満',
      check: '未確認',
    }),
    executives: exclusion('役員の欠格事由（同等以上の支配力を持つ人を含む）'),
    equipment: check(
      '車両・携帯用無線通話装置・地図・写真機・電子計算機',
      'すべてを用いて行う',
      '使わないものがある',
    ),
    team: check('放置車両の確認等を行う人', '法定の駐車監視員が行う', 'それ以外の人が行う'),
    office: check('申請先の都道府県内の事務所', 'その都道府県内にある', 'その都道府県内にない'),
  },
  excludeCoverage(f) {
    if (f.entity === 'no')
      return {
        headline: '登録申請の対象は法人です',
        detail: '個人が資格者証の交付を受ける手続とは異なります。',
        refs: [authority, 'traffic.51_8.2'],
      }
    if (f.previous === 'recent')
      return {
        headline: '取消日から2年を経過していません',
        detail: '道交法51条の10による登録取消しの期間要件に該当します。',
        refs: [barred, 'traffic.51_10.1'],
      }
    if (f.executives === 'hit')
      return {
        headline: '役員に法定の欠格事由があります',
        detail: '実質的な支配力を含む役員のうち、該当者がいる法人は登録を受けられません。',
        refs: [barred, 'enforcement.3.1', 'enforcement.4.1'],
      }
    if (f.equipment === 'no' || f.team === 'no' || f.office === 'no')
      return {
        headline: '登録に必要な条件がそろっていません',
        detail:
          '所定の機材を使うこと、法定の駐車監視員が確認等を行うこと、申請先の都道府県内の事務所のすべてが必要です。',
        refs: [criteria, hire, again],
      }
  },
  run(f, step) {
    step('法人と欠格事由', '法人であること、取消し後の期間、役員の欠格事由を確認します。', authority, barred)
    step(
      '業務の方法と拠点',
      '所定の機材を使用し、駐車監視員が確認等を行い、申請先の都道府県内に事務所を置きます。',
      criteria,
      hire,
      papers,
    )
    if (Object.values(f).includes('check'))
      return review('未確認の点を申請先の公安委員会に確認してください。登録と業務の受託は別です。')
    step(
      '登録と受託',
      '登録は3年ごとに更新が必要です。登録を受けても受託が決まるわけではありません。',
      renew,
      years,
      again,
      authority,
    )
    return result(
      'met',
      '法人登録の実体要件を満たします',
      '登録後に別途、警察署長から委託を受ける必要があります。登録は3年ごとに更新します。',
      { covers: 1, cycle: 3 },
    )
  },
})

const courseForm = rule({
  id: 'wardencourse',
  area,
  name: '駐車監視員資格者講習の受講申込書と写真',
  question: '駐車監視員資格者講習の申込書と写真はそろっている？',
  scope:
    '規則7条の申込書の記載と写真です。開催予定、申込期間、定員、地域ごとの追加手続、受講料は実施地の公示で確認してください。実際の氏名や住所は入力しません。',
  primary: 'enforcement.7.1',
  inputRefs: () => ['enforcement.7.1', 'enforcement.7.2'],
  reading: [wardenSources.gpark, wardenSources.career],
  fields: {
    info: check('住所・氏名・生年月日と受講希望年月日', 'すべて記載した', '記載に不足がある'),
    image: choice(
      '申込書に貼り付けた写真',
      {
        valid: '申込前6か月以内、無帽・正面・上三分身・無背景',
        no: '写真なし・条件がそろわない',
        check: '撮影日などが不明',
      },
      '資格者証の交付用写真とは用途が違います。',
    ),
  },
  excludeCoverage(f) {
    if (f.info === 'no')
      return {
        headline: '申込書の記載を補ってください',
        detail: '住所、氏名、生年月日と受講を希望する年月日を記載します。',
        refs: ['enforcement.7.1'],
      }
    if (f.image === 'no')
      return {
        headline: '受講申込書に所定の写真が必要です',
        detail: '申込み前6か月以内に撮影した無帽、正面、上三分身、無背景の写真を貼り付けます。',
        refs: ['enforcement.7.2'],
      }
  },
  run(f, step) {
    step(
      '申込書と写真',
      '住所・氏名・生年月日、受講希望年月日と、申込前6か月以内の所定の写真を確認します。',
      'enforcement.7.1',
      'enforcement.7.2',
    )
    if (f.image === 'check' || f.info === 'check')
      return review('写真の条件と記載事項を、実施地の公安委員会の公示に照らして確認してください。')
    step(
      '公示と受講',
      '公安委員会は講習期日の30日前までに公示します。講習は15時間で、筆記による修了考査があります。',
      'enforcement.6.1',
      course,
      completed,
    )
    return result(
      'met',
      '申込書の記載と写真の条件を満たします',
      '実施地の公示で申込期間と提出方法を確認してください。30日前は公示の期限で、申込期限とは異なります。',
      yes,
    )
  },
})
export const wardenRules = [eligibility, career, docs, work, corp, courseForm]
