import type { Guidance } from './guides.ts'
import { passingRequests, passingScope } from '../router/passing.ts'

export const passingGuides = {
  'pass-speed': {
    title: '追越し中も、普通乗用車の最高速度は変わりません',
    answer:
      '追越しのためだけに最高速度を超えることはできません。適用される標識・標示があればその指定速度、指定がない場合は道路や車種に応じた法定速度が上限です。',
    limit:
      '上限内でも対向車や前後の状況に応じて安全に進行する義務があります。制限内で安全に完了できない追越しは始めないでください。緊急自動車などの例外や違反処分の判定は含みません。',
    refs: ['traffic.22.1', 'traffic.28.4', 'traffic.70.1'],
    sources: ['driversPass'],
  },
  'pass-markers': {
    title: '「追越し禁止」と「追越しのためのはみ出し禁止」は規制する動作が違います',
    answer:
      '普通車などの追越しが禁止された区間では、追い越すための進路変更や前車の側方通過が禁止されます。自分側にはみ出し禁止の規制があるときは、追越し目的で道路の右側部分にはみ出せません。',
    limit:
      'はみ出さずに通れる場合でも、別の場所の規制や追越し自体の禁止があるかを確認します。自転車を追い越すときもはみ出し禁止を守ります。同方向の車線の間の線は進路変更禁止の標示かを確認します。',
    refs: ['traffic.17.4', 'traffic.17.5', 'traffic.26_2.3', 'traffic.30.1', 'traffic.70.1'],
    sources: ['driversOut', 'driversCentre'],
  },
  'pass-along': {
    title: '進路を変えずに前に出る場合、横断歩道等の有無も確認します',
    answer:
      '他の車に追いついても、進路を変えずその横を通って前に出る動きは法2条の追越しに当たりません。交差点や踏切の手前というだけで、この動きを法30条の追越しと同じには扱いません。',
    limit:
      '横断歩道・自転車横断帯と手前30m以内には、追抜きを制限する別の規定があります。通行区分や標識、停止義務、横断者と交差する交通の安全も確認します。車線を移らなくても進路を変えれば追越しに当たり得ます。',
    refs: ['traffic.2.1', 'traffic.30.1', 'traffic.38.2', 'traffic.38.3', 'traffic.70.1'],
    sources: ['driversOut', 'driversPass', 'driversCross'],
  },
  'pass-threshold': {
    title: '一番右を走れる距離に、一律の「何キロまで」という基準はありません',
    answer:
      '車両通行帯がある道路では、法20条は通行帯を使う場面と指定で区別しています。普通乗用車が追越しのため一番右を使ったら、追越しを終え、安全を確かめて速やかにほかの通行帯に戻ります。',
    limit:
      '一定の距離まで一番右を走ってよいという規定はありません。追越しの継続の有無や通行区分の指定、右折の準備などで事情が変わります。個別の取締りの判断は扱いません。',
    refs: [
      'traffic.20.1',
      'traffic.20.2',
      'traffic.20.3',
      'trafficOrder.9.1',
      'traffic.26_2.2',
      'traffic.70.1',
    ],
    sources: ['driversBands', 'driversPass'],
  },
  'pass-definition': {
    title: '「追越し」は追いついた後に進路を変えて前に出る動きです',
    answer:
      '他の車などに追いつき、進路を変えてその横を通り、前に出ると法律上の追越しです。進路を変えず横を通って前に出る動きは、一般に追抜きと呼ばれます。車線をまたいだかだけでは区別できません。',
    limit:
      '横断歩道や自転車横断帯とその手前30m以内では、走行する普通車を進路を変えずに抜くことも原則禁止です。横断側の信号等の例外は、法30条の追越しには及びません。',
    refs: ['traffic.2.1', 'traffic.30.1', 'traffic.38.2', 'traffic.38.3'],
    sources: ['driversOut', 'driversPass'],
  },
  'pass-range': {
    title: '交差点・踏切・横断歩道・自転車横断帯は手前30mを含みます',
    answer:
      '自動車や一般原付を追い越すための進路変更・側方通過は、これらの場所と手前の側端から30m以内では禁止です。自分が優先道路を走るときは、その交差点だけ例外があります。曲がり角付近、上り坂の頂上付近、急な下り坂、車両通行帯のないトンネル、標識等による禁止区間も確認します。',
    limit:
      'トンネルなどに一律の手前30mの規定はありません。自転車などの軽車両と特定小型原付は法30条の相手から除かれますが、中央線の規制や安全な方法での通行などの義務は残ります。',
    refs: ['traffic.30.1', 'traffic.36.2', 'traffic.18.1', 'traffic.17.5', 'traffic.28.4'],
    sources: ['driversOut', 'driversCentre'],
  },
  'pass-priority': {
    title: '道幅だけでは、交差点の追越し禁止の例外にできません',
    answer:
      '自分の道路が標識等で優先道路と指定されているか、交差点の中にもその道路の中央線や車両通行帯が設けられているかを確認します。交差する道より明らかに広いという条件は、法36条2項にある別の条件です。',
    limit:
      '自分が優先道路を通行していても、重なる横断歩道や自転車横断帯、踏切とそれぞれの手前30m以内の禁止は残ります。距離はそれぞれの手前の縁まで測ります。',
    refs: ['traffic.30.1', 'traffic.36.2', 'traffic.38.3'],
    sources: ['driversOut', 'driversPriority'],
  },
  'pass-lane-rule': {
    title: '追越しを終えたら一番右から速やかに戻ります',
    answer:
      '普通乗用車の通常走行では、同じ方向の車両通行帯が2つなら一番左、3つ以上なら速度に応じて一番右以外です。追越しで通行帯を変えるときは、今いる通行帯のすぐ右を使います。',
    limit:
      '3つ以上でも最高速度より著しく遅く他の自動車を妨げるときは一番左です。通行区分の指定や右折の準備などは別です。戻るときも合図をして安全を確かめ、無理な割込みはしないでください。',
    refs: [
      'traffic.20.1',
      'traffic.20.2',
      'traffic.20.3',
      'trafficOrder.9.1',
      'traffic.26_2.2',
      'traffic.53.1',
    ],
    sources: ['driversBands', 'driversPass'],
  },
  'pass-bicycle': {
    title: '自転車を追い越すときも、はみ出し禁止を守ります',
    answer:
      '自転車は法30条の禁止場所の規定で追い越される相手から除かれます。一方、自分側で追越しのための右側部分へのはみ出しが禁止されていれば、自転車を追い越すためにもはみ出せません。安全に通れるまで待ってください。',
    limit:
      '進路を変えて追い越す場合の安全な速度・方法と、同じ方向の自転車の右側を進路を変えず通過する場合の間隔に応じた速度は、適用する条文が異なります。',
    refs: ['traffic.17.5', 'traffic.18.1', 'traffic.18.3', 'traffic.28.4', 'traffic.30.1', 'traffic.70.1'],
    sources: ['driversCentre', 'driversPass', 'bikeHelp'],
  },
  'pass-left': {
    title: '他の車の右側を通るのが原則です',
    answer:
      '前車が右折のため、法令に従いすでに道路の中央や右側端に寄って通行しているときは左側を通ります。走行中の路面電車は左側が原則で、軌道が道路の左側端に寄っている場合は例外です。',
    limit:
      '追越し自体が禁止されていない場合の通行側です。前車が今まさに右に進路を変えようとしている場合は追い越さず、安全を確認します。停止中や乗降中は別に確認します。',
    refs: ['traffic.28.1', 'traffic.28.2', 'traffic.28.3', 'traffic.28.4', 'traffic.30.1'],
    sources: ['driversOut', 'driversPass'],
  },
  'pass-wait': {
    title: '右折待ちの車の左を、そのまま通れるとは限りません',
    answer:
      '前車が右折のため道路の中央や右側端に寄って通行しているときと、右に寄ろうとしている途中、完全に停止しているときで確認することが違います。動いている前車の位置と、追越しが禁止される場所かを分けて確認します。',
    limit:
      '右折合図だけでは判断できません。停止車であれば、横断歩道等やその直前に停止している車の横を通って前に出る前の一時停止、歩行者や二輪車の安全、標識や標示にも注意してください。',
    refs: ['traffic.28.2', 'traffic.28.4', 'traffic.30.1', 'traffic.38.2', 'traffic.70.1'],
    sources: ['driversOut', 'driversPass', 'driversCross'],
  },
  'pass-double': {
    title: '前車が自動車などを追い越そうとしていたら、追越しを始められません',
    answer:
      '前車がさらにその前の自動車やトロリーバスを追い越そうとしているときは、後ろの車は追越しを始めてはいけません。前車の車種だけでなく、その前車が何を追い越そうとしているかを確認します。',
    limit:
      '前車が追い越そうとしているのが自転車や原付のときは、法29条の対象から外れます。場所や進路変更、はみ出し禁止、前後や対向の交通など、ほかの条件は残ります。',
    refs: ['traffic.29.1', 'traffic.28.4', 'traffic.30.1', 'traffic.70.1'],
    sources: ['driversOut', 'driversPass'],
  },
} satisfies Record<string, Guidance>

export function passingInformation(q: string) {
  const keys = new Set<keyof typeof passingGuides>()
  const rules = passingRequests(q)
  const scope = passingScope(q)
  if (
    scope &&
    /追い?[越こ]/.test(q) &&
    /(?:法定速度|制限速度|速度制限|最高速度)(?:だけ|を|より|は|が|の)?(?:一時的に|少し|多少|時速)?(?:超|越|オーバー|こえ|上回|緩和|変わ)|(?:速度超過|スピード違反|速度オーバー)(?:して|は|に|で|も)/.test(
      q,
    ) &&
    !/緊急(?:車両|自動車)|救急車|警察|取り?締まり?/.test(q)
  )
    keys.add('pass-speed')
  if (
    rules.has('passcentre') &&
    /追い?越し?禁止/.test(q) &&
    /はみ(?:出|だ)|黄(?:色)?(?:い|の)?(?:中央線|センターライン)/.test(q) &&
    /意味|違い|違う|同じ|どちら|両方|別|区別/.test(q)
  )
    keys.add('pass-markers')
  if (
    scope &&
    /交差点|踏切|踏み切り/.test(q) &&
    /追い?[抜ぬ]き|進路(?:を|は)変えず.{0,9}(?:抜|前に出)/.test(q) &&
    !/追い?[越こ]|横断歩道|自転車横断帯|停車|停止|自転車を|原付を/.test(q)
  )
    keys.add('pass-along')
  if (
    rules.has('passkeep') &&
    /(?:何|[0-9一二三四五六七八九]+)(?:キロ|km|m|メートル)(?!毎時|\/h|毎秒)|何分|距離|どれ(?:く|ぐ)らい/.test(
      q,
    ) &&
    !/時速|最高速度|速度制限|制限速度|合図|ウ[イィ]ンカ|何m手前|車間距離/.test(q)
  )
    keys.add('pass-threshold')
  if (rules.has('passkind') && /違い|ちがい|違う|定義|とは|意味|区別|って何|異な/.test(q))
    keys.add('pass-definition')
  if (rules.has('passzone')) {
    if (
      /(?:優先道路|道幅|道路幅|幅員|道(?:が|は)広|道路(?:が|は)広|交差点内の中央線)/.test(q) &&
      /交差点|十字路/.test(q)
    )
      keys.add('pass-priority')
    else if (/範囲|規制|禁止|場所|どこ|何(?:m|メートル)|何センチ|決まり|条件|ルール|原則|いつ/.test(q))
      keys.add('pass-range')
  }
  if (
    rules.has('passkeep') &&
    !keys.has('pass-threshold') &&
    /ずっと走|ずっと右|走り続け|走っていい|戻|キープレフト|決まり|ルール|どの車線|どこを走/.test(q)
  )
    keys.add('pass-lane-rule')
  if ((rules.has('passcentre') || rules.has('passzone')) && /(?<!原動機付)自転車(?!横断帯)/.test(q))
    keys.add('pass-bicycle')
  if (rules.has('passside')) {
    if (/右折待ち|右折.{0,12}(?:停止|止まって|停まって)/.test(q)) keys.add('pass-wait')
    else if (/方法|ど(?:ちら|っち)|[左右]から|何側|原則/.test(q)) keys.add('pass-left')
  }
  if (rules.has('passdouble') && /二重|2重|二段/.test(q)) keys.add('pass-double')
  return keys
}
