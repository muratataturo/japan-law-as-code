import { officeIssues, streetNeeds, ditchLocation } from './street-requests.ts'
import { publicDitch } from './road-views.ts'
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
    answer:
      officeNote + roadOffices.map((r) => r.detail).join('') + officeIssues.map((r) => r.detail).join(''),
    limit:
      '案内標識、騒音・振動、街路樹の相談も道路管理者へ。要望方法や採用基準は地域によって異なります。信号機や規制標識は警察が窓口です。',
    refs: managementRefs,
    sources: [
      'roadConsult',
      'roadNoise',
      'roadSign',
      'roadMirror',
      'roadRules',
      'himejiStreet',
      'kasumiSafety',
      'kanazawaLines',
      'kagoshimaLamp',
      'roadReport',
    ],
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
      '信号機や横断歩道の新設、一時停止・一方通行・進入禁止などの規制は、その場所を管轄する警察署に相談します。青信号の時間や見え方は警察庁の「信号機BOX」、規制標識・標示や交通規制への意見は「標識BOX」でも窓口を確認できます。',
    limit: '行き先や距離を示す案内標識の設置要望は道路管理者へ。意見箱は緊急通報の窓口ではありません。',
    refs: ['traffic.4.1'],
    sources: ['roadSignal', 'roadSignRules', 'roadRules', 'roadSign', 'utsunomiyaControl', 'kasumiSafety'],
  },
  'road-construction': {
    title: '車の出入口を造るときは、工事前に道路管理者へ',
    answer:
      '出入りのため公道の歩道を切り下げる、ガードレールを撤去する、道路側溝にふたを設ける場合は、まず道路管理者に相談します。自分で行う工事には原則として事前の承認が必要で、費用は承認を受けた側が負担します。無断で鉄板を置かないでください。',
    limit:
      '道路法24条・57条の工事の案内です。施工条件は現地の管理者に、道路上で行う工事の道路使用許可は所轄警察署にも確認してください。',
    refs: ['roadlaw.24.1', 'roadlaw.57.1', 'traffic.77.1'],
    sources: ['roadWorks', 'roadEvent', 'nagoyaCut', 'himejiLid'],
  },
  'road-occupation': {
    title: '道路に物件を設けて継続して使う場合は占用許可を確認',
    answer:
      '道路法上の占用にあたる場合、事前に道路管理者の許可を受けます。占用の目的・期間・場所、物件の構造、工事方法などを申請書に記し、位置や構造の分かる図面などを添えます。',
    limit:
      '置き看板は道路上に出さないでください。名古屋市は道路上に立看板を置く行為を禁じています。上空に張り出す看板などは、許可対象か、警察の道路使用許可も必要かを事前に確認します。',
    refs: ['roadlaw.32.1', 'roadlaw.32.2'],
    sources: ['roadUse', 'roadOccupy', 'roadEvent', 'nagoyaBoard', 'nagoyaCut'],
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
const routine =
  /て(?:ください|下さい|ほし|欲し|もら|いただ|頂)|[をが](?:希望|要望|依頼|お願い|必要)|頼む|頼め|頼み|依頼|要望|対処して|直せませんか|頼めませんか|担当|連絡|窓口|相談|管理者|どこ[へにが]|どうすれ|誰に|だれに|お願い/
const privateArea =
  /私[道有]|私の家の中|庭の|庭に|私[のが]敷地|自宅内|敷地内|宅地内|屋内|農業用|用水路|農道|田んぼ|畑の|自宅の排水|マンションの|アパートの|駐車場の|駐車場内|隣家|[家屋]の屋根|排水管|下水道|[風浴]呂|台所|洗面所|床下|(?:自宅|家|我が家|会社|店|庭)の(?:防犯用の?)?(?:ミラー|カーブミラー)/
const unrelatedRequest =
  /車(?:体|両)?の修理|自転車の修理|事故の相手|補償|損害|保険|賠償|単価|修理代|費用|見積|予算|受注|入札|求人|就職|除雪車の運転|仕事を|自分で|勝手に|無断で|しては(?:だめ|いけない)|しないで|設置禁止|違法|しなくて|写真を|描[いき]|描画|イラスト|デザイン|の絵|工作|模型|おもちゃ|中止して|取り?やめ|設置をやめ|してほしくな|して欲しくな|しないでほし|電車|鉄道|ゲーム/
const landscaping =
  /(?:草(?:木)?|樹木|枝|雑草|植[え栽]込?み?|生け垣|低木|街路樹|木(?:々)?)(?:が|を|の|は|も|まで)?(?:道路(?:に|へ))?.{0,13}(?:刈[っりる]|伐[採っ]|取り除|除去|剪定|せん定|切[っる]|処理)|(?:張り?出す?|はみ出[したて]|覆[うっ]).{0,8}(?:枝|草木|街路樹|樹木).{0,12}(?:除去|切|撤去|伐採)/
const pavement = /舗装|アスファルトを(?:敷|引)|舗[装設]し直/
const mirror =
  /カーブミラー|道路反射鏡|(?:道路|路地|カーブ|交差点|[国都府県市町村]道).{0,8}(?:反射鏡|ミラー)(?!メーカー)/
const cover = /(?:溝|側溝)(?:の)?(?:フタ|ふた|ぶた|蓋)|グレーチング/
const regulation =
  /(?:道路|通学路|車道|[市県町村国]道|住宅街|近所|学校(?:の)?前).{0,20}(?:(?:車の)?スピード(?:を|の)?制限|速度規制|速度制限|制限速度|最高速度|一方通行|駐車禁止|一時停止の規制|通行規制)|横断歩道(?:の(?:白線|線|ペイント|標示|表示))?|規制標示/
const installation =
  /設[置け]|新設|敷設|増設|取り?付け|つけて|作っ|造っ|敷いて|かけて|掛けて|付けて|取り替え|取り換え|架けて|直して|補修|修理|修繕|取り?換えて|交換して/
const filing =
  /申請|許可|承認|相談|手続|窓口|設置|必要|届出|出す|掲げたい|立てたい|置きたい|出し(?:たい|て)|開[きく]|行[いう]|したい|でき[まる]|可能|いいですか|費用/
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
    const road = roadway.test(part) || /道の相談室/.test(part)
    const ask = request.test(part)
    const eligible = !privateArea.test(part) && !unrelatedRequest.test(part)
    const help = pieces[i + 1] ?? ''
    const extension =
      /^(?:どうすれば|どこ|窓口|何とか|なんとか|清掃|掃除|除雪|直して|塗り直|引き直|修繕|補修|撤去|草刈|相談先|担当|依頼先|なんとかして)/.test(
        help,
      ) &&
      help.length <= 38 &&
      !/事故|車両|保険|違反|賠償|私道|示談|けが|横断歩道|標識|ミラー|信号|税金|駐車場|自宅|庭|銀行|バイク|自転車|個人情報/.test(
        help,
      )
        ? help
        : ''
    const wants = routine.test(part + extension) || ask || request.test(extension)
    const ditch = publicDitch.test(part)
    const needs = streetNeeds(part, extension, eligible, wants)
    if (needs.crossing) add('road-construction')
    if (needs.hazard) add('road-damage')
    if (needs.office) add('road-office')
    if (needs.signal) add('road-signal')
    if (needs.roadWork) add('road-use')
    const care =
      eligible &&
      ((road &&
        /草刈|除草|草むしり|落下物(?:の)?(?:処理|清掃|回収|撤去)/.test(part) &&
        (/誰|だれ|管理者|どこが|担当|行って|している|業務/.test(part) || wants)) ||
        (wants &&
          ((road &&
            (/[除排]雪|雪かき|雪掻|雪を(?:どけ|片付|除去|取り?除)/.test(part) ||
              (landscaping.test(part) && !/街路樹|剪定|せん定/.test(part)))) ||
            (ditch &&
              /清掃|掃除|泥(?:を)?(?:上げ|さら[いっう]|取|すく|除去)|詰ま|つまって|ごみの?除去|ゴミの?除去/.test(
                part + extension,
              )))))
    if (care) add('road-maintenance')
    if (
      !care &&
      !needs.crossing &&
      ditchLocation(part + extension) &&
      eligible &&
      /側溝|道路脇の溝/.test(part) &&
      /整備|付け替|新設|設け|改修/.test(part + extension) &&
      /ほしい|欲しい|要望|依頼|相談/.test(part + extension) &&
      !/宅内|敷地内|田んぼ|農地|水田|用水路/.test(part)
    )
      add('road-office')
    // Name the recipient of the request without assuming who owns a tree,
    // that maintenance has been scheduled or the road can be used safely.
    if (
      eligible &&
      ((wants &&
        ((road && pavement.test(part) && !/穴|陥没|亀裂/.test(part)) ||
          (ditch && ditchLocation(part + extension) && !needs.crossing && installation.test(part)))) ||
        (mirror.test(part) &&
          (broken.test(part) ||
            /割れ|ひび|ひん曲が/.test(part) ||
            /向き.{0,6}(?:変わ|おかし|ずれ|曲が|違)|角度.{0,6}(?:ずれ|変わ|おかし)/.test(part) ||
            (wants && installation.test(part)))))
    )
      add('road-office')
    if (
      eligible &&
      regulation.test(part) &&
      (wants || /消えかけ|消えかか|消えて|消えた|消えま|薄くな|薄れ|かすれ/.test(part)) &&
      /引[きい]?直|描き?直|塗[りっ]?直|再塗装|かすれ|塗装|消え|薄く|薄れ|補修|新設|設置|つけて|造って|作って|(?:標示|白線|線)が(?:よく)?見え(?:ない|ません|にく)|(?:規制|制限|通行|禁止)(?:を|に|と)?して(?:く|下|もら|ほし|欲し|いただ)|要望|規制を依頼|(?:制限速度|最高速度).{0,5}(?:下げ|見直し|見直して)/.test(
        part + extension,
      ) &&
      !/横断歩道橋|停止義務|違反|罰金|事故|渡りた|渡ってほし|渡ってく|歩行者には|歩行者を|運転者に|止まって|一時停止して(?:ほし|欲し|く|もら)|横断して|守って|免許|塗料|通行禁止違反|イベント/.test(
        part,
      )
    )
      add('road-signal')
    const alert = /#9910|道路緊急ダイ[ヤア]ル/.test(part)
    const finding = /見つけ|見かけ|発見|落ちて|通報|知らせ|連絡先/.test(part)
    const equipment = barrier.test(part)
    const roadSurface = surface.test(part)
    const reports =
      (eligible &&
        cover.test(part) &&
        /割れ|われて|破損|外れ|はずれ|ずれて|抜け|壊れ|崩れ|落ちて|なくな|穴が/.test(part) &&
        !/割れ(?:物|た車|ない)|スマホ|携帯/.test(part)) ||
      (eligible &&
        /(?:崩[れ壊]|崩落|陥没|欠け|崩し).{0,8}(?:路肩|道路|歩道|車道|法面)|路肩.{0,8}(?:崩れ|崩落|欠け|陥没)/.test(
          part,
        )) ||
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
      eligible &&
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
      (/切[り]?下[げが]|切[り]?さげ|切下|縁石を下げ|撤去|取り外|取[り]?払|移設/.test(part) ||
        (/乗り?入れ|車(?:の|両の?)?出入り|車両出入口/.test(part) &&
          /改修|工事|設置|造りたい|作りたい|つくりたい|整備したい/.test(part) &&
          !/事故|無断駐車|制限速度|危険運転|交通違反|車止め|障害物を見つけ/.test(part))) &&
      /乗[り]?入|出入[口り]|車庫|自宅|駐車場|工事|許可|承認|費用|したい|しても|勝手に/.test(part)
    )
      add('road-construction')
    // Occupation concerns continuous use with a structure or other object.
    // Police authorisation concerns the activity. A sign can require both.
    if (
      road &&
      /看板|広告板|のぼり旗/.test(part) &&
      /置いて(?:も)?(?:いい|良|大丈夫|よい|宜|だめ|よろし)|置けますか|置くことは(?:可能|でき)|設置で(?:きる|きま)|立てても(?:いい|良)|出しても(?:いい|良)/.test(
        part,
      ) &&
      !/倒れた|落下|事故|見つけた|私有地|私道|敷地内|敷地の中|室内|店内|自宅内|広告料|広告費|位置指定道路/.test(
        part,
      )
    ) {
      add('road-occupation')
      add('road-use')
    }
    const objects =
      road &&
      /電柱|看板|広告(?:板|塔)|足場|日よけ|地下管/.test(part) &&
      !/看板の(?:色|価格|デザイン)|広告(?:料|費)|見つけた|倒れた|事故|落下|私有地|私道|自宅内/.test(part) &&
      filing.test(part) &&
      /継続|常設|設置|占用|出したい|出して|出す|張り出|はみ出|立てたい|置きたい|掲げたい/.test(part)
    const purpose =
      road &&
      !privateArea.test(part) &&
      /(?:道路|歩道|公道).{0,12}(?:(?:交通|通行|通行や交通)(?:の目的)?以外|本来の目的以外|目的外).{0,15}(?:使[いう]|使用|利用|借り)|道路(?:の)?(?:使用(?:許可)?(?:と|や|[（(])(?:道路)?占用|占用(?:許可)?(?:と|や|[（(])(?:道路)?使用)/.test(
        part,
      ) &&
      !/賠償|処罰|罰則|事故|統計/.test(part)
    const fee =
      /占用料|使用料|金額|いくら|単価|減免|積算/.test(part) &&
      !/申請|手続|提出|許可も|必要(?:ですか|な[書図])|違い/.test(part)
    if (
      !fee &&
      (/道路(?:の)?占用|道路法(?:第)?32条|道路.{0,10}(?:と|や|、)占用/.test(part) || objects || purpose)
    )
      add('road-occupation')
    if (
      !fee &&
      (purpose ||
        (objects && /看板|広告板/.test(part)) ||
        /道路(?:の)?使用許可|道路交通法(?:第)?77条|道路占用.{0,12}使用許可/.test(part) ||
        (road &&
          /屋台|露店|撮影(?:会|許可|の許可|には|をしたい)|パレード|路上イベント|広告板|クレーン作業|道路上の工事|道路で工事|作業車/.test(
            part,
          ) &&
          filing.test(part)))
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
