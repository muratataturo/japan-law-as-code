import { choice, conditionalRule, integer, invalid, result, review, rule, type StepFn } from '../engine.ts'
import { roadSources } from './roadDuties.ts'
import { manoeuvreSources } from './manoeuvres.ts'

const area = '道路交通'
const other = 'これ以外・分からない'
const scope = '普通乗用車を運転する場合です。事故の責任や点数は対象外です。'
const caution = '別の禁止や標識を確認し、見通しや間隔などに不安があれば追い越さないでください。'
const definition = 'traffic.2.1',
  place = 'traffic.30.1',
  care = 'traffic.70.1',
  method = 'traffic.28.4',
  centre = 'traffic.17.5'
const marking = 'traffic.26_2.3',
  ordinary = 'traffic.20.1',
  specified = 'traffic.20.2',
  passing = 'traffic.20.3',
  wide = 'trafficOrder.9.1'
const prohibit = {
  ...manoeuvreSources.outside,
  title: '警察庁「交通の方法に関する教則」追越しをしてはいけない場合と場所（54ページ）',
}
const side = roadSources.overtake
const bicycle = {
  ...prohibit,
  title: '警察庁「交通の方法に関する教則」自転車などの保護（48ページ）',
  url: prohibit.url.replace('page=54', 'page=48'),
}
const bands = {
  ...prohibit,
  title: '警察庁「交通の方法に関する教則」車両通行帯の通り方（44ページ）',
  url: prohibit.url.replace('page=54', 'page=44'),
}
export const passingSources = { prohibit, side, bicycle, bands }

function safety(step: StepFn) {
  step(
    '周囲の交通と間隔',
    '対向車と後方の車、追い越す車の前にも注意し、前車の動きや道路の状況に応じてできる限り安全な速度と方法をとります。',
    method,
    care,
  )
}
const kind = rule({
  id: 'passkind',
  name: '追越しと追抜きの区別',
  question: '車を追い越すのと追い抜くのはどう違うの？',
  area,
  primary: definition,
  reading: [prohibit, side],
  scope: scope + '前を走る車両等に追い付いた後の動きで、法2条1項21号の「追越し」に当たるかを確認します。',
  fields: {
    passAction: choice(
      '前の車に追い付いた後の動き',
      {
        move: '進路を変えて横を通り、前に出る',
        along: '進路を変えず横を通り、前に出る',
        beside: '横に並ぶだけで、前には出ない',
        other,
      },
      '車線をまたがなくても進路が変わることはあります。止まっている車のそばを通る場合は別に確認します。',
    ),
  },
  inputRefs: () => [definition, place, 'traffic.38.3'],
  run({ passAction: a }, step) {
    step(
      '追い付いた後の動き',
      '進路を変えて側方を通過し、前方に出ることが法2条1項21号の追越しです。隣の車線に入ったかだけでは決めません。',
      definition,
    )
    if (a === 'other') return review('前の車が進行中か、進路を変えて横を通り前に出るのかを確認してください。')
    if (a === 'move') {
      step(
        '追越しを始める前',
        '追越し目的の進路変更だけでも場所によっては禁止されます。',
        place,
        'traffic.29.1',
        marking,
      )
      safety(step)
      return result(
        'calculated',
        '法律上の追越しに当たります',
        '始める場所、相手の動き、標識を確認します。' + caution,
        { kind: 'pass' },
      )
    }
    step(
      '前に出る動作への別の制限',
      '横断歩道などと手前30m以内では、進路を変えず走行中の普通車の前に出ることも原則禁止です。信号などの条件も確認してください。',
      'traffic.38.2',
      'traffic.38.3',
      place,
      care,
    )
    return a === 'along'
      ? result(
          'calculated',
          '進路を変えない場合は法2条の追越しに当たりません',
          '一般に「追抜き」と呼ばれる動きです。横断歩道等での追抜きや自転車等のそばの通行には別の規定があります。' +
            caution,
          { kind: 'along' },
        )
      : result(
          'calculated',
          '横に並んだだけでは追越しは完了していません',
          '追越しを目的とした進路変更・側方通過は、前に出る前でも禁止される場所があります。' + caution,
          { kind: 'beside' },
        )
  },
})

const nearPlaces = ['junction', 'rail', 'cross']
const marks = ['designated', 'through']
const zone = conditionalRule({
  id: 'passzone',
  name: '追越し禁止の場所と手前30m',
  question: '交差点の手前何メートルから追越し禁止ですか？',
  area,
  primary: place,
  reading: [prohibit, roadSources.cross, roadSources.intersection],
  scope:
    scope +
    '前を走る車両を追い越すための進路変更・側方通過について、選んだ場所での法30条の規制を確認します。複数の場所や規制が重なるときは一つずつ確認してください。',
  fields: {
    passPlace: choice(
      '追い越そうとしている場所',
      {
        junction: '交差点かその手前',
        rail: '踏切かその手前',
        cross: '横断歩道・自転車横断帯かその手前',
        tunnel: 'トンネルの中',
        sign: '追越し禁止の標識等がある区間',
        corner: '道路の曲がり角付近',
        crest: '上り坂の頂上付近',
        down: '勾配の急な下り坂',
        other,
      },
      '追越し禁止と、追越しのための右側部分へのはみ出し禁止は別の規制です。',
    ),
    passTarget: choice(
      '追い越そうとしている相手',
      { motor: '自動車・一般原動機付自転車', small: '自転車などの軽車両・特定小型原付', other },
      '自分の車種ではなく前の車を選びます。特定小型原付と一般原付では扱いが異なります。',
    ),
    passDistance: integer(
      '追越しのための動作をする位置から手前側の縁までの距離',
      'cm',
      0,
      100000,
      '交差点などの中なら0、手前30mちょうどなら3,000cmです。通過後の距離や車間距離は入力しません。',
    ),
    passPriority: choice(
      '交差点を通る自分の道路は優先道路ですか',
      {
        designated: '優先道路の標識等がある',
        through: '交差点内を中央線や車両通行帯が通っている',
        ordinary: '標識等も交差点内を通る中央線・車両通行帯もない',
        other,
      },
      '道幅が広い、対向側に一時停止がある、信号が青という情報だけでは優先道路と確定しません。',
    ),
    tunnelBands: choice(
      'トンネルの中に車両通行帯はありますか',
      { present: '車両通行帯がある', absent: '車両通行帯がない', other },
      '対向車線との境に中央線があるだけでは車両通行帯の有無は確定しません。',
    ),
  },
  inactive: ({ passPlace: p, passTarget: t, passDistance: d }) => {
    if (p === 'other') return ['passTarget', 'passDistance', 'passPriority', 'tunnelBands']
    if (t && t !== 'motor') return ['passDistance', 'passPriority', 'tunnelBands']
    if (!p) return []
    if (p === 'tunnel') return ['passDistance', 'passPriority']
    if (!nearPlaces.includes(p)) return ['passDistance', 'passPriority', 'tunnelBands']
    return p !== 'junction' || (d !== undefined && d > 3000)
      ? ['passPriority', 'tunnelBands']
      : ['tunnelBands']
  },
  inputRefs: () => [place, definition, 'traffic.18.1', 'traffic.36.2'],
  run({ passPlace: p, passTarget: t, passDistance: d, passPriority: r, tunnelBands: b }, step) {
    if (
      !p ||
      (p === 'other' && t) ||
      (t !== 'motor' && (d !== undefined || r || b)) ||
      (!nearPlaces.includes(p) && d !== undefined) ||
      (r && (p !== 'junction' || d! > 3000)) ||
      (p !== 'tunnel' && b)
    )
      return invalid('選んだ場所や相手と関係しない入力を外してください。', 'passPlace')
    step(
      '禁止される動作',
      '法30条は、追い越す目的での進路変更と、前車の横を通ることを規制します。右左折準備のための車線変更は別に調べます。',
      place,
      definition,
      marking,
    )
    if (p === 'other') return review('どこで進路を変え、どこで前車の横を通るかを確かめてください。')
    step(
      '前の車の種類',
      '特定小型原付と自転車などの軽車両は、法30条の「他の車両」から除かれています。',
      place,
      'traffic.18.1',
    )
    if (t === 'other') return review('自動車や一般原付を追い越すのか、自転車などを追い越すのかを確認します。')
    if (t === 'small') {
      step(
        'はみ出しと安全の規制',
        '黄色い中央線などで追越しのためのはみ出しが禁止されているときは、相手が自転車でも越えられません。',
        centre,
        'traffic.17.4',
        method,
        care,
      )
      return result(
        'calculated',
        'この相手は法30条の場所の禁止の対象外です',
        '追越し全体の許可ではありません。中央線の規制を守り、安全な間隔を取れないときは待ってください。',
        { zone: 'small' },
      )
    }
    const blocked = (reason: string, label: string) =>
      result(
        'unmet',
        'ここで追越しのために進路を変えたり横を通ったりしてはいけません',
        label + 'ほかの車の動きや、標識にも注意してください。',
        { zone: reason },
      )
    const limited = (reason: string, label: string) =>
      result('calculated', '選んだ場所の条件だけでは法30条の禁止に該当しません', label + caution, {
        zone: reason,
      })
    if (p === 'tunnel') {
      step(
        'トンネル内の車両通行帯',
        'トンネルでは、車両通行帯が設けられていない道路の部分が対象です。',
        place,
        definition,
        passing,
      )
      if (b === 'other') return review('トンネルに車両通行帯が設けられているか確認してください。')
      return b === 'present'
        ? limited('bands', '車両通行帯のある区間です。')
        : blocked('tunnel', '車両通行帯のないトンネルです。')
    }
    if (!nearPlaces.includes(p)) {
      const label =
        p === 'sign'
          ? '追越し禁止の標識等がある区間'
          : p === 'corner'
            ? '道路の曲がり角付近'
            : p === 'crest'
              ? '上り坂の頂上付近'
              : '勾配の急な下り坂'
      step(
        '禁止区間',
        label + 'は法30条で禁止される場所です。これらの場所に一律の手前30mという規定はありません。',
        place,
      )
      return blocked(p, label + 'です。')
    }
    step(
      '手前30m以内',
      '手前の側端から測り、30mちょうども含めます。入力は' +
        d +
        'cmで対象の場所の' +
        (d! <= 3000 ? '範囲内' : '範囲外') +
        'です。',
      place,
    )
    if (d! > 3000)
      return limited('far', '手前30mより遠い地点です。追越しの途中で禁止範囲に入らないようにしてください。')
    if (p === 'junction') {
      step(
        '優先道路の例外',
        '優先道路の指定か、その交差点内まで中央線や車両通行帯が続くことが必要です。道幅だけで優先道路と判断しません。',
        place,
        'traffic.36.2',
      )
      if (r === 'other') return review('通行しているのが法36条2項の優先道路か、標識等を確認してください。')
      if (marks.includes(r!))
        return limited(
          'priority',
          '優先道路上の交差点です。横断歩道や踏切が重なれば、そちらの禁止も確認します。',
        )
      return blocked('junction', '優先道路の例外がない交差点か、その手前30m以内です。')
    }
    if (p === 'cross')
      step(
        '追抜きとの違い',
        '法30条には歩行者等の信号による除外はありません。進路を変えずに前に出る場合は法38条も確認します。',
        place,
        'traffic.38.2',
        'traffic.38.3',
      )
    return p === 'rail'
      ? blocked('rail', '踏切かその手前30m以内です。')
      : blocked('cross', '横断歩道・自転車横断帯かその手前30m以内です。')
  },
})

const central = conditionalRule({
  id: 'passcentre',
  area,
  name: '追越しで中央線を越える条件',
  question: '黄色の中央線をはみ出して自転車を追い越せますか？',
  primary: centre,
  reading: [prohibit, bicycle],
  scope:
    scope +
    '対面通行の道路で、追越しのために中央から右側部分へはみ出す場合の法17条5項4号だけを調べます。一方通行、工事、駐車車両の回避、同方向の境界線は別です。',
  fields: {
    centreMark: choice(
      '自分側に追越しのためのはみ出し禁止がありますか',
      {
        forbid: '黄色の中央線などで禁止されている',
        free: 'その規制は自分側にないと確認した',
        other,
      },
      '黄色と白の線が並ぶときは自分側にどの規制があるかを確認します。白い線だけで他の標識の有無は決められません。',
    ),
    leftWidth: integer(
      '道路の左側部分の幅員',
      'cm',
      1,
      10000,
      '道路の中央から左側の部分を確認します。道路全体の幅や自分の車線だけの幅ではありません。6mなら600cmです。',
    ),
    passView: choice('道路の右側部分の見通し', {
      visible: '右側部分を見通せる',
      hidden: '見通せない',
      other,
    }),
    passConflict: choice('反対方向の交通を妨げるおそれ', {
      clear: 'おそれがないことを確認した',
      risk: '妨げるおそれがある',
      other,
    }),
  },
  inactive: ({ centreMark: m, leftWidth: w, passView: v }) => {
    if (m && m !== 'free') return ['leftWidth', 'passView', 'passConflict']
    if (w !== undefined && w >= 600) return ['passView', 'passConflict']
    if (v && v !== 'visible') return ['passConflict']
    return []
  },
  inputRefs: () => ['traffic.17.4', centre, place],
  run({ centreMark: m, leftWidth: w, passView: v, passConflict: o }, step) {
    if (
      (m !== 'free' && (w !== undefined || v || o)) ||
      (w !== undefined && w >= 600 && (v || o)) ||
      (v !== 'visible' && o)
    )
      return invalid('規制や幅員の条件が変わったため、不要な見通しなどの回答を外してください。', 'centreMark')
    const no = (reason: string, why: string) =>
      result(
        'unmet',
        '追越しのために右側部分にはみ出せません',
        why + 'ほかの理由による例外をこの判定では扱いません。',
        { centre: reason },
      )
    step(
      '道路の中央と規制',
      '道路の中央から左側を通るのが原則です。追越しのためのはみ出し禁止が自分側にあると、相手が自転車でもこの例外は使えません。',
      'traffic.17.4',
      centre,
      'traffic.2.1',
    )
    if (m === 'other')
      return review('対向車線との中央線か、自分側に追越しのためのはみ出し禁止があるかを確認してください。')
    if (m === 'forbid')
      return no(
        'mark',
        'はみ出し禁止の規制があります。幅が狭くても、対向車がいなくても、この規制を守ります。',
      )
    step('左側部分の幅員', w + 'cmです。6m未満であることが必要で、ちょうど600cmは含みません。', centre)
    if (w! >= 600) return no('width', '左側部分の幅員が6m以上です。')
    step(
      '右側部分の見通し',
      '右側部分が見通せることと、反対方向の交通を妨げるおそれがないことの両方が必要です。',
      centre,
      method,
    )
    if (v === 'other')
      return review('右側部分の見通しが確認できません。安全が確認できないときは追い越さず待ってください。')
    if (v === 'hidden') return no('view', '右側部分を見通せません。')
    if (o === 'other')
      return review('対向してくる交通を妨げるおそれを確認できません。判断できないときは待ってください。')
    if (o === 'risk') return no('risk', '対向車などを妨げるおそれがあります。')
    step(
      '例外の範囲',
      '該当してもはみ出しはできるだけ少なくし、場所や標示による別の禁止も確認します。',
      centre,
      place,
      marking,
    )
    safety(step)
    return result(
      'calculated',
      '法17条5項4号の条件に該当します',
      'はみ出しはできるだけ少なくします。' + caution,
      { centre: 'narrow' },
    )
  },
})

const direction = rule({
  id: 'passside',
  area,
  name: '追越しで通る側と前車の位置',
  question: '右折する前の車はどちらから追い越すの？',
  primary: 'traffic.28.1',
  reading: [side, prohibit],
  scope:
    scope +
    '追越し自体が禁止されていない場合の通行側を確認します。停車中の車、乗客が乗降するため停車中の路面電車は別に確認します。',
  fields: {
    frontPosition: choice(
      '進行中の前車の位置',
      {
        ordinary: '右折のために中央や右側端に寄った車ではない',
        positioned: '右折のため法定の位置（中央・右側端）にすでに寄っている',
        moving: '右折などのため右へ進路を変えようとしている',
        tram: '走行中の路面電車。軌道が左側端に寄っていない',
        edge: '走行中の路面電車。軌道が左側端に寄っている',
        other,
      },
      '右のウインカーだけでは、法定の位置に寄り終えたか判断できません。',
    ),
  },
  inputRefs: () => ['traffic.28.1', 'traffic.28.2', 'traffic.28.3', method],
  run({ frontPosition: p }, step) {
    step(
      '前車が動いているか',
      '通常は前車の右側を通ります。右に進路を変えようとしている時と、右折のためすでに中央などに寄った後は区別します。',
      'traffic.28.1',
      'traffic.28.2',
      'traffic.34.6',
      care,
    )
    if (p === 'other')
      return review('停車中か、進行中の車がどの位置にいるか、路面電車の軌道はどこかを確認してください。')
    if (p === 'moving') {
      step(
        '前車が進路を変えようとしているとき',
        '警察庁の教則は、このとき危険なので追い越してはいけないとしています。前車の進路変更も妨げないようにします。',
        'traffic.25.3',
        'traffic.34.6',
        method,
        care,
      )
      return review('前車が右側に進路を変えようとしているときは追い越さず、動きと安全を確かめてください。')
    }
    if (p === 'positioned')
      step(
        '右折のために寄った車',
        '道路外への右折、交差点での右折で法定の位置に寄り通行している前車は、左側を通ります。',
        'traffic.28.2',
        'traffic.25.2',
        'traffic.34.2',
        'traffic.34.4',
      )
    if (p === 'tram' || p === 'edge')
      step(
        '軌道の位置',
        '走行中の路面電車の左側を通ります。軌道が道路の左側端に寄って設けられた場合は、この左側通行の規定から除かれます。',
        'traffic.28.3',
        'traffic.31.1',
      )
    safety(step)
    if (p === 'edge')
      return result(
        'calculated',
        '左側端の軌道は法28条3項の例外です',
        'この条件だけで反対側を通れるとは決まりません。' + caution,
        { side: 'exception' },
      )
    const left = p === 'positioned' || p === 'tram'
    return result(
      'calculated',
      (p === 'tram' ? '走行中の路面電車' : '前車') + 'の' + (left ? '左' : '右') + '側を通ります',
      '追越し自体が禁止されていないときの通行側です。' + caution,
      { side: left ? 'left' : 'right' },
    )
  },
})

const doubled = rule({
  id: 'passdouble',
  area,
  name: '二重追越しを始めてはいけない場合',
  question: '前の車も追い越し中です。二重追越しはいつ禁止されますか？',
  primary: 'traffic.29.1',
  reading: [prohibit, side],
  scope:
    scope +
    '前車をさらに追い越す場面で、法29条の開始禁止を確認します。追越しに当たるか、場所・標示・安全は別に確認します。',
  fields: {
    doubleTarget: choice(
      '前の車が今、追い越そうとしている相手',
      {
        car: '自動車（普通車や自動二輪車など）',
        trolley: 'トロリーバス',
        cycle: '自転車などの軽車両',
        moped: '原動機付自転車',
        none: '前車は追越しをしようとしていない',
        other,
      },
      '自分が追い越したい車のさらに先を確認します。前車のウインカーだけでは何をしようとしているか確定しません。',
    ),
  },
  inputRefs: () => ['traffic.29.1', definition, method],
  run({ doubleTarget: t }, step) {
    step(
      '前車が追い越す相手',
      '前の車が別の自動車やトロリーバスを追い越そうとしている時は、その前車を追い越し始めてはいけません。',
      'traffic.29.1',
      definition,
      'traffic.28.1',
    )
    if (t === 'other') return review('どの車が何を追い越そうとしているか、車種と動きを確認してください。')
    if (t === 'car' || t === 'trolley')
      return result(
        'unmet',
        '前車の追越し中に二重追越しを始めてはいけません',
        '前車がほかの自動車またはトロリーバスを追い越そうとしている場合です。',
        { double: 'blocked' },
      )
    safety(step)
    return result(
      'calculated',
      'この条件では法29条の開始禁止に該当しません',
      (t === 'none'
        ? '前車は追越しをしようとしていません。'
        : '前車が追い越そうとする相手が自動車・トロリーバスではありません。') + caution,
      { double: t === 'none' ? 'none' : 'type' },
    )
  },
})

const lanes = conditionalRule({
  id: 'passkeep',
  area,
  name: '追越し車線に出るときと戻る車線',
  question: '高速道路の追越車線を走り続けてもよいですか？',
  primary: ordinary,
  reading: [bands, side],
  scope:
    scope +
    '車両通行帯がある道路の法20条の原則を確認します。専用通行帯、進行方向別の指定、右左折の準備、緊急時などの事情がない場合です。',
  fields: {
    passBands: choice(
      '自分の進行方向の車両通行帯',
      { two: '2つある', many: '3つ以上ある', special: '標識等で異なる通行区分が指定されている', other },
      '対向車線を合計しません。道路標示等で示された車両通行帯がある道路を対象とします。',
    ),
    bandAction: choice(
      '右側の通行帯を走る場面',
      {
        start: '通常の追越しのため通行帯を変える',
        finish: '一番右で追越しを終えた',
        cruise: '追越しをせず通常走行を続ける',
        other,
      },
      '右折する車のそばを通る場合、危険の回避、やむを得ない事情などは「これ以外」を選んでください。',
    ),
    slowBlock: choice(
      '遅い速度による他の自動車への影響',
      { yes: '最高速度より著しく遅く他の自動車を妨げる', no: 'その両方には当たらない', other },
      'この道路で定められた最高速度との比較です。遅いという印象だけでは確定しません。',
    ),
  },
  inactive: ({ passBands: b, bandAction: a }) => {
    if (b === 'special' || b === 'other') return ['bandAction', 'slowBlock']
    if (b === 'two' || a === 'start' || a === 'other') return ['slowBlock']
    return []
  },
  inputRefs: () => [ordinary, specified, passing, wide],
  run({ passBands: b, bandAction: a, slowBlock: s }, step) {
    if (
      ((b === 'other' || b === 'special') && (a || s)) ||
      (s && (b !== 'many' || a === 'other' || a === 'start'))
    )
      return invalid('通行帯の数や動作に当てはまらない回答を外してください。', 'passBands')
    step(
      '指定された区分',
      '車両通行帯がある道路は一番左が原則です。標識等で別の通行区分が指定されているときはその指定を確認します。',
      ordinary,
      specified,
      definition,
    )
    if (b === 'special' || b === 'other')
      return review(
        '標識等による指定や車両通行帯の有無を確認してください。単に道幅が広いだけでは判定しません。',
      )
    step(
      '追越しのために移るとき',
      '追越しに使うのは走っている通行帯のすぐ右です。追越しを終えたら、周囲の安全を確認して速やかに通常の通行帯に戻ります。',
      passing,
      marking,
      'traffic.26_2.2',
      method,
    )
    if (a === 'other')
      return review('追越しの途中か、専用通行帯や右左折など別の事情があるかを確認してください。')
    if (a === 'start')
      return result(
        'calculated',
        '走行中の通行帯のすぐ右側を使います',
        '追越しのための車線変更が可能なときの原則です。一番右まで移るとは限りません。' + caution,
        { band: 'next' },
      )
    const intro =
      a === 'finish'
        ? '周囲の安全を確認し、速やかに通常の通行帯に戻ります。'
        : '追越し等の理由なしに一番右を走り続けることはできません。'
    if (b === 'two') return result('calculated', '通常の走行は一番左の通行帯です', intro, { band: 'left' })
    step(
      '3つ以上の通行帯',
      '普通乗用車は、著しく遅い速度で他の自動車の通行を妨げる場合を除き、一番右以外の通行帯を速度に応じて使えます。',
      ordinary,
      wide,
    )
    if (s === 'other') return review(intro + '一番左の通行帯が必要かは速度とほかの車への影響を確認します。')
    if (s === 'yes')
      return result(
        'calculated',
        '一番左の通行帯を走ります',
        intro + '著しく遅い速度で他車の通行を妨げる場合です。',
        { band: 'slow' },
      )
    return result(
      'calculated',
      '速度に応じて一番右以外の通行帯を使えます',
      intro + '一番右を除く通行帯が対象です。',
      { band: 'except' },
    )
  },
})

export const passingRules = [kind, zone, central, direction, doubled, lanes]
