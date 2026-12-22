import type { Guidance } from './guides.ts'

import {
  infrastructureAnswers,
  roadInfrastructure,
  managementRefs,
  officeNote,
  roadOffices,
} from './road-infrastructure.ts'

export const roadServices = {
  ...roadInfrastructure,
  'road-office': {
    title: '修繕や設備の要望は、道路の種類から相談先を確認',
    answer: officeNote + roadOffices.map((r) => r.detail).join(''),
    limit:
      '案内標識、カーブミラー、騒音・振動、街路樹や街路灯の相談も道路管理者へ。規制標識や信号機の要望は警察が窓口です。',
    refs: managementRefs,
    sources: ['roadConsult', 'roadNoise', 'roadSign', 'roadMirror', 'roadRules'],
  },
  'road-maintenance': {
    title: '草刈りや落下物の処理は、道路管理者が担当します',
    answer:
      '道路の維持作業はその道路の管理者が行います。依頼するときは、路線名や目印を伝えてください。国が管理する国道は国道事務所、市町村道は市町村が窓口です。',
    limit:
      '走行中に危険な落下物を見つけた場合は自分で拾いに行かず、安全な場所から道路緊急ダイヤル #9910 へ。事故の通報先は110番です。',
    refs: ['roadlaw.42.1'],
    sources: ['roadCare', 'roadReport', 'roadConsult'],
  },
  'road-signal': {
    title: '信号機や規制標識の要望は警察へ',
    answer:
      '青信号の時間や信号機の見え方は警察庁の「信号機BOX」、規制標識・標示や交通規制への意見は「標識BOX」で相談先を確認できます。',
    limit: '行き先や距離を示す案内標識の設置要望は道路管理者へ。意見箱は緊急通報の窓口ではありません。',
    refs: ['traffic.4.1'],
    sources: ['roadSignal', 'roadSignRules', 'roadRules', 'roadSign'],
  },
  'road-construction': {
    title: '車の出入口を造るときは、工事前に道路管理者へ',
    answer:
      '乗り入れのため公道の歩道を切り下げたりガードレールを撤去したりする場合、原則として道路管理者に申請し、工事の承認を受けます。費用は承認を受けた側が負担します。',
    limit:
      '道路法24条・57条の工事の案内です。施工条件は現地の管理者に、道路上で行う工事の道路使用許可は所轄警察署にも確認してください。',
    refs: ['roadlaw.24.1', 'roadlaw.57.1', 'traffic.77.1'],
    sources: ['roadWorks', 'roadEvent'],
  },
  'road-occupation': {
    title: '道路に物件を設けて継続して使う場合は占用許可を確認',
    answer:
      '道路法上の占用にあたる場合、事前に道路管理者の許可を受けます。占用の目的・期間・場所、物件の構造、工事方法などを申請書に記し、位置や構造の分かる図面などを添えます。',
    limit:
      '許可対象は法令で定められた物件に限られます。設置できるかは個別の審査によります。警察の道路使用許可も必要なことがあります。',
    refs: ['roadlaw.32.1', 'roadlaw.32.2'],
    sources: ['roadUse', 'roadOccupy', 'roadEvent'],
  },
  'road-use': {
    title: '道路での作業や出店は、所轄警察署に使用許可を確認',
    answer:
      '道路での工事や作業、広告板などの設置、場所を移さずに出す露店・屋台などは、道路交通法77条に基づく所轄警察署長の許可の対象です。',
    limit:
      '祭礼や撮影などは都道府県の定めと交通への影響を確認してください。資料中の例は東京都のものです。道路管理者の占用許可が別に必要な場合があります。',
    refs: ['traffic.77.1', 'roadlaw.32.1'],
    sources: ['roadEvent', 'roadUse'],
  },
  'road-info': {
    title: '渋滞や通行規制の最新情報は JARTIC で確認できます',
    answer:
      '日本道路交通情報センター（JARTIC）が、道路の渋滞や通行規制の情報をウェブと電話で提供しています。下の国土交通省の案内から確認できます。',
    limit:
      'この画面は現在の規制や開通状況を取得していません。移動前に地域と更新時刻を確かめてください。個別の横断歩道や工事による規制は、現場の標示や所轄警察署、道路管理者にも確認してください。',
    refs: [],
    sources: ['roadInfo'],
  },
} satisfies Record<string, Guidance>

type Service = keyof typeof roadServices | 'road-damage'
const roadway =
  /道路|路面|車道|高速道|国道|県道|市道|都道(?:\d|府県道|の|に|を)|府道|町道|村道|路肩|歩道|路上|公道|街路樹/
const surface =
  /(?:道路|路面|車道|歩道|路肩|舗装|国道|県道|市道)(?:の|に|が)?穴|穴ぼこ|穴ボコ|穴が[開空]|段差|陥没|路肩の崩|舗装の剥|路面の亀裂/
const barrier = /ガードレール|防護柵|欄干|マンホール|側溝のふた/
const repair = /直して|修繕|補修|修理|管理者|担当課|土木事務所|役所|担当部署|自治体/
const contact = /窓口|どこ(?:に|へ|が|で)|どちら(?:に|へ)|誰に|だれに|連絡先|問[い]?合|相談先|依頼先/
const request =
  /要望|希望|相談|窓口|連絡|担当|依頼|どこ|意見|問[い]?合|頼み|頼む|お願い|てほしい|て欲しい|てもら|見づら|見えにく|ほし[いく]|故障|(?:街路灯|道路照明).{0,5}(?:切れ|きれ|点か|つか)/
const broken = /陥没|崩落|壊れ|崩れ|破損|折れ|倒れ|外れ|異状|異常|損傷/
const hazard =
  /(?:道路|路面|車道|歩道|路肩|国道|県道|市道|舗装|アスファルト|ガードレール|マンホール|防護柵|橋の欄干)(?:上|脇)?(?:が|の|に|は|で|を)?(?:大きな|大きく|一部|ひどく|深い|危険な|大きい)?(?:穴|穴ぼこ|段差|陥没|崩落|壊れ|崩れ|破損|折れ|倒れ|外れ|異状|亀裂|損傷)/
const exception =
  /修理(?:代|費)|私道|自分の敷地|賠償|弁償|損害|裁判|保険金|補償|原因|なぜ|対策工事|私有地|駐車場内|敷地内/
const filing =
  /申請|許可|承認|相談|手続|窓口|設置|必要|届出|出す|出し(?:たい|て)|開[きく]|行[いう]|したい|でき[まる]|可能|いいですか|費用/
export function roadServiceAnswers(q: string, add: (id: Service) => unknown) {
  if (
    /(?:道路|通学路|公道|歩道)[^。!?;]{0,9}(?:危険|危な)[^。!?;]{0,10}[。!?;](?:どう|改善|安全)[^。!?;]{0,10}(?:相談|窓口|要望)/.test(
      q,
    )
  )
    add('road-office')
  const pieces = q.replace(/ところで|別件で/g, '。。').split(/[。!?;]/)
  for (const [i, part] of pieces.entries()) {
    if (!part) continue
    infrastructureAnswers(part, add)
    const road = roadway.test(part)
    const ask = request.test(part)
    const care =
      road &&
      /草刈|除草|落下物(?:の)?(?:処理|清掃|回収|撤去)/.test(part) &&
      (/誰|だれ|管理者|どこが|担当|行って|している|業務/.test(part) || ask)
    if (care) add('road-maintenance')
    const alert = /#9910|道路緊急ダイ[ヤア]ル/.test(part)
    const finding = /見つけ|見かけ|発見|落ちて|通報|知らせ|連絡先/.test(part)
    const equipment = barrier.test(part)
    const roadSurface = surface.test(part)
    const reports =
      hazard.test(part.replace(/(?:自転車道|車道|歩道|道路)を外れ/g, '')) ||
      (equipment && broken.test(part) && (road || roadSurface || finding || repair.test(part))) ||
      (road && /落下物|障害物|倒木|穴ぼこ|陥没|崩落/.test(part)) ||
      (/穴ぼこ|ガードレール|マンホール/.test(part) && finding && broken.test(part)) ||
      (road && /タイヤ|荷物|荷台の荷|鉄板|大きな石/.test(part) && /落ちて|転がって/.test(part))
    const damages =
      exception.test(part) ||
      (!/通報|連絡|どこへ/.test(part) && /賠償|弁償|損害|補償|修理代|修理費/.test(pieces[i + 1] ?? ''))
    const next = pieces[i + 1] ?? ''
    // A short follow-up may refer to the fault just described. Don't carry
    // the road context into a new subject, a claim for damages or car repair.
    const followup =
      (/(?:^|と|や|、|とあわせて)(?:道路の)?(?:修繕|補修)(?:[のを]|も)(?:依頼|相談|担当|窓口|頼)/.test(
        next,
      ) ||
        /^(?:それ[はをで]?|この場合|また|どこ|誰に|だれに|担当|修繕|補修|修理|役所|道路管理者|直して|管理者|相談先|どちら|連絡先|窓口|市役所)/.test(
          next,
        )) &&
      next.length <= 42 &&
      !/自動車|愛車|タイヤ|自転車|車両|スマホ|保険|事故|病院/.test(next) &&
      !exception.test(next)
        ? next
        : ''
    const requestText = part + followup
    const service =
      !damages &&
      !/車(?:両|体)?の修理|事故の相手|バイクの修理|自転車の修理|私道|私有地|駐車場内|敷地内/.test(requestText)
    if (alert || (reports && (!care || finding) && !damages)) add('road-damage')
    if (
      service &&
      ((reports && (repair.test(requestText) || (equipment && roadSurface && contact.test(requestText)))) ||
        (road &&
          /道路管理者|(?:国道|県道|市道|府道|町道|村道|都道府県道|公道|道路).{0,8}(?:管理(?!費)|補修|修繕)/.test(
            part,
          ) &&
          (contact.test(requestText) ||
            /誰|だれ|調べ|確認したい|分からな|わからな|教え|依頼/.test(requestText)) &&
          !/法定外公共物|赤道|占用|道路使用|高速道路|道の駅|通行止|落下物|草刈|除草|許可/.test(part)))
    )
      add('road-office')
    if (
      /信号機|青信号|規制標識|一時停止の標識|速度制限の標識|駐車禁止の標識|交通規制への/.test(part) &&
      (ask || /青(?:信号|の時間).{0,6}短い/.test(part)) &&
      !/どこ(?:で|まで|に)(?:一時)?(?:止|停|待|進|曲)|事故|違反|取[り]?締|故障/.test(part)
    )
      add('road-signal')
    if (
      ask &&
      (/案内標識|カーブミラー|道路反射鏡|街路灯|街路樹|道路照明/.test(part) ||
        (road && /騒音|振動|剪定|防護柵の設置|ガードレールの設置|道の相談室/.test(part)) ||
        (road &&
          /危険|危な|改善|安全対策/.test(part) &&
          !reports &&
          !/事故|交通違反|通報|取[り]?締|信号|規制標識/.test(part))) &&
      !/道の駅|賠償|私有地/.test(part)
    )
      add('road-office')
    if (
      /歩道|縁石|ガードレール|防護柵/.test(part) &&
      /切[り]?下[げが]|切[り]?さげ|切下|縁石を下げ|撤去|取り外|取[り]?払|移設/.test(part) &&
      /乗[り]?入|出入[口り]|車庫|自宅|駐車場|工事|許可|承認|費用|したい|しても|勝手に/.test(part)
    )
      add('road-construction')
    if (
      /道路(?:の)?占用|道路法(?:第)?32条|道路.{0,10}(?:と|や|、)占用/.test(part) ||
      (road &&
        /電柱|看板|広告板|足場|日よけ|地下管/.test(part) &&
        filing.test(part) &&
        /継続|常設|設置|占用|出したい|張り出|はみ出/.test(part))
    )
      add('road-occupation')
    if (
      /道路(?:の)?使用許可|道路交通法(?:第)?77条|道路占用.{0,12}使用許可/.test(part) ||
      (road &&
        /屋台|露店|撮影(?:会|許可|の許可|には|をしたい)|パレード|路上イベント|広告板|クレーン作業|道路上の工事|道路で工事|作業車/.test(
          part,
        ) &&
        filing.test(part))
    )
      add('road-use')
    if (
      /渋滞|通行止め|規制情報|道路交通情報|通行規制|JARTIC/i.test(part) &&
      (/情報|現在|いま|今の|今も|確認|調べ|知る|知り|最新|状況|見られる|どこで|いつから|いつまで|解除予定/.test(
        part,
      ) ||
        /^(?:規制は|解除は|これは)?(?:いつまで|いつから|いつ解除|解除予定|今も)(?:ですか|なの|続く|続きますか)?$/.test(
          pieces[i + 1] ?? '',
        )) &&
      !/要因|原因|なぜ|事故証明|個人情報|電車|鉄道|線路|通行止めにし|渋滞対策|管制センターの役割/.test(part)
    )
      add('road-info')
  }
}
