import type { Facts } from '../engine.ts'
import { lectureIds } from '../router/lecture.ts'
const groupReplies = {
  good: ['優良', '優良講習', '優良運転者'],
  regular: ['一般', '一般講習', '一般運転者'],
  first: ['初回', '初回更新', '初回講習'],
  violation: ['違反', '違反講習', '違反運転者'],
  senior: ['高齢者', '高齢者講習'],
  unclear: ['通知がない', '通知書がない', '講習区分が不明'],
}
export const lectureReplies: Record<string, Record<string, string[]>> = {
  'lessonready.group': groupReplies,
  'lessontime.group': groupReplies,
  'lessonfee.group': groupReplies,
  'lessonready.timing': {
    open: ['期間内で手続前で停止なし', '更新期間内で窓口手続前で停止なし'],
    early: ['期間前', '更新期間前', 'まだ期間前'],
    applied: ['申請書受領済み', '申請書をもらった'],
    stop: ['停止中', '仮停止中', '免停中'],
    expired: ['免許が失効', '免許の期限切れ'],
  },
  'lessonready.record': {
    linked: ['マイナ免許証ありで連携済み', '連携済み', '連携した'],
    unlinked: ['未連携', 'まだ連携していない', '連携していない'],
    paper: ['従来のみ', '従来の免許証だけ', 'マイナ免許証なし', '今回初めて一体化'],
  },
  'lessonready.login': {
    valid: ['両方有効', 'どちらも有効'],
    signing: ['署名用だけ期限切れ', '署名用だけ失効'],
    expired: ['利用者証明用が失効', '利用者証明用は期限切れ'],
  },
  'lessonfee.place': {
    tokyo: ['東京', '東京都', '都内', '東京の通常更新'],
    other: ['東京以外', '都外', '他県', 'ほかの地域', '経由更新'],
  },
  'lessonfee.method': {
    venue: ['会場', '対面', '会場で受講'],
    online: ['オンラインで受講できる', 'オンラインで受講済み', '受講可を確認した'],
    compare: ['両方', '比べる', '比較', '両方比べる', '比較したい'],
  },
  'lessonfee.holding': {
    my: ['マイナだけ', 'マイナ免許証だけ', 'マイナのみ'],
    paper: ['従来だけ', '従来の免許証のみ', '普通の免許証だけ'],
    both: ['両方', '両方持つ', '2枚持ち', '2枚'],
    only: ['講習だけ', '講習料のみ', '講習料だけ'],
  },
  'lessonafter.progress': {
    complete: ['本人が完了し結果も確認済み', '本人の受講完了を確認済み'],
    paused: ['中断', '途中', 'まだ途中', '一時停止中'],
    unconfirmed: ['結果が出ない', '最後まで見たが未反映'],
    other: ['代理受講', '代理で受けた'],
  },
  'lessonafter.moved': {
    yes: ['県外に転居', '他県に転居', '県外に引っ越した'],
    no: ['引っ越していない', '転居なし', '同じ県', '県内で転居'],
  },
  'lessonskip.prior': {
    senior: ['高齢者講習', '法定の高齢者講習'],
    approved: ['対象と確認済みの認定教育'],
    voluntary: ['基準を満たす特定任意講習'],
    none: ['該当なし', '受講歴なし'],
  },
  'lessonskip.seniorTerm': { within: ['満了日前6か月以内'], outside: ['満了日の6か月より前'] },
  'lessonskip.applicantTerm': { within: ['申請日前6か月以内'], outside: ['申請日の6か月より前'] },
}

for (const replies of Object.values(lectureReplies)) replies.unclear ??= ['未確認', '案内にない']

function one(q: string, patterns: Record<string, RegExp>) {
  const matches = Object.keys(patterns).filter((k) => patterns[k].test(q))
  if (matches.length === 1) return matches[0]
}
// Ambiguous or missing input always stays open. A passing reference to a
// gold licence, a video or a family member's course is insufficient.
export function lectureFacts(id: string, question: string): Facts | undefined {
  if (!lectureIds.has(id)) return
  const q = question.normalize('NFKC').replace(/\s/g, '')
  const facts: Facts = {}
  function add(key: string, value?: string) {
    if (value) facts[key] = value
  }
  if (
    /(?:妻|夫|父|母|子供|子ども|祖父|祖母|家族|息子|娘|友人|知人|同僚)(?:と|も|は|が|の)|二人|2人|複数人|ではな|じゃな|でなく|ではありませ|かもしれ|かどうか|だろうか|どの区分か|としたら|だったら|つもりでした|もしも|例えば/.test(
      q,
    )
  )
    return facts
  if (
    ['lessonready', 'lessonfee', 'lessontime'].includes(id) &&
    !/優良.{0,6}一般|一般.{0,6}優良|(?:優良|一般|初回|違反|高齢者).{0,8}(?:不明|わから|分から|かも|なら|じゃない|ですか|でしょうか)|講習区分.{0,4}(?:不明|未確認)/.test(
      q,
    )
  )
    add(
      'group',
      one(q, {
        good: /優良運転者(?:講習)?|優良講習|(?:区分|通知|講習|はがき|私は)(?:は|が|で|に)?「?優良|優良(?:です[。!、]|と(?:書|記載)|で更新)/,
        regular:
          /一般運転者(?:講習)?|一般講習|(?:区分|通知|講習|はがき)(?:は|が|で|に)?「?一般(?:です|[。!、」]|と記載)/,
        first: /初回更新者講習|(?:区分|通知|講習)(?:は|が|で|に)?「?初回(?:更新)?(?:です|[。!、」]|と記載)/,
        violation: /違反運転者講習|(?:区分|通知|講習)(?:は|が|で|に)?「?違反(?:です|[。!、」]|と記載)/,
        senior: /高齢者講習(?:の?対象(?:です|者)|の通知|を指定|と書|と記載)/,
      }),
    )
  if (id === 'lessonready') {
    add(
      'timing',
      one(q, {
        early: /まだ更新期間(?:に)?入っていな|まだ更新期間前|今は更新期間前/,
        stop: /現在(?:は)?(?:免停|免許停止|仮停止)中|(?:免停|免許停止|仮停止)中です[。!、]/,
        applied: /更新申請書を(?:すでに|もう)?(?:受領し|受け取っ|もらっ)(?:た[。!、]|ている|ています|ました)/,
        expired: /免許(?:証)?(?:の有効期限が|が)(?:すでに|既に)?(?:切れました|失効しました|失効済み)/,
        open: /更新期間内(?:で|、)窓口(?:の)?手続(?:き)?前(?:で|、)(?:免許の)?停止(?:は)?なし/,
      }),
    )
    if (!/連携(?:しているか|済みか|済みですか|したら|済みなら)|初めて一体化する場合|更新後(?:は|に)/.test(q))
      add(
        'record',
        one(q, {
          linked:
            /(?:マイナ免許証.{0,10}マイナポータル|マイナポータル.{0,8}マイナ免許証)(?:に|と|の|を)?連携(?:済み|済|した[。!、]|しています|しました)/,
          unlinked: /マイナ免許証.{0,16}(?:未連携|連携していない|連携していません|連携はまだです)/,
          paper:
            /今(?:は|のところ)(?:従来の免許証(?:のみ|だけ)|マイナ免許証(?:なし|は持っていな))|今回(?:の更新で)?初めて一体化(?:する|します|の予定)/,
        }),
      )
    const login = one(q, {
      valid:
        /電子証明書(?:は|が)?(?:両方|どちらも|双方)有効|(?:署名用と利用者証明用|利用者証明用と署名用)(?:は|が)?(?:どちらも|ともに|両方)有効/,
      expired: /利用者証明用(?:の電子証明書)?(?:は|が)?(?:失効済み|期限切れです|失効しました)/,
    })
    if (
      /利用者証明用(?:の電子証明書)?(?:は|が)?有効/.test(q) &&
      /署名用(?:の電子証明書)?(?:だけ|のみ|は|が)?(?:期限切れ|失効)/.test(q) &&
      !login
    )
      add('login', 'signing')
    else if (!/有効(?:か|ですか|なら)|失効したら/.test(q)) add('login', login)
  }
  if (id === 'lessonfee') {
    if (
      !/東京(?:まで|から|を離れ|以外)|他県|都外|別の県|経由|期間前更新|東京都?に住|東京都?在住|東京都?の住所|東京(?:に|へ)?転居|京都府|大阪府|北海道|[^県]県(?:で|に|の)|道内/.test(
        q,
      )
    )
      add('place', /東京(?:都|都内)?(?:で|の|なら|だと|にある)|都内で/.test(q) ? 'tokyo' : undefined)
    const comparison =
      /比べ|比較|いくら(?:安|違)|何円(?:安|違)|どちらが安|どっちが安|(?:対面|会場)(?:と|か|・|、)オンライン|オンライン(?:と|か|・|、)(?:対面|会場)/.test(
        q,
      )
    if (comparison) add('method', 'compare')
    else if (!/受講方法は未定|の予定|検討中/.test(q))
      add(
        'method',
        one(q, {
          venue: /(?:会場で|対面で)(?:の)?(?:受講|講習|受け)(?:する|ます|た|の|した|なら)|対面講習の料金/,
          online:
            /オンライン(?:で|講習を)?受講(?:済み|できると確認済み|可を確認)|オンライン講習(?:が|の受講が)可能と確認済み/,
        }),
      )
    if (/(?:講習|受講)(?:の)?(?:手数料|料|料金|費用)(?:のみ|だけ)|講習だけの(?:料金|費用)/.test(q))
      add('holding', 'only')
    else if (
      !/持ち方は未定|どちらを|どの持ち方|どれを|(?:2枚|免許証だけ|免許証のみ)(?:か|と|をやめ|を止め)/.test(q)
    ) {
      const future =
        q.match(/(?:更新後(?:は|も|に)?|今回(?:の更新で|は)|更新(?:時|する際)に)([^。!?]{1,22})/)?.[1] ??
        q.match(/((?:従来の免許証|マイナ免許証)(?:のみ|だけ)|2枚持ち)を選(?:ぶ|んだ)/)?.[1]
      if (future && !/から|やめ|取りやめ|で迷|に変えず|にしない/.test(future))
        add(
          'holding',
          one(future, {
            both: /2枚持ち|2枚に|両方持/,
            my: /マイナ免許証(?:のみ|だけ)/,
            paper: /従来の免許証(?:のみ|だけ)/,
          }),
        )
    }
  }
  if (id === 'lessonafter') {
    if (!/したら|した場合|誰かに|代理でも|家族が代わりに|できますか|か分から|か不明/.test(q))
      add(
        'progress',
        one(q, {
          complete:
            /本人(?:が|の)受講完了(?:を)?確認済み|本人が受講し(?:、|て)?結果(?:画面)?(?:で|も)完了を確認済み/,
          paused: /途中(?:です|で止まりました)|(?:一時)?中断(?:中|しました|した[。!、])|まだ完了していな/,
          unconfirmed: /(?:最後まで|全て)(?:見た|視聴した|見ました).{0,12}(?:結果が出な|未反映|確認できな)/,
          other: /別の人が代わりに受講しました|他人に受講してもらいました/,
        }),
      )
    if (facts.progress === 'complete')
      add(
        'moved',
        one(q, {
          yes: /(?:受講後|その後|完了後).{0,4}(?:県外|他県|別の県)(?:に|へ)転居し(?:ました|た[。!、])/,
          no: /受講後(?:は)?(?:転居なし|転居していません|引っ越していません)/,
        }),
      )
  }
  if (id === 'lessonskip')
    add(
      'prior',
      one(q, {
        senior: /道路交通法(?:第)?108条の2第1項(?:第)?12号の高齢者講習を受けました/,
        none: /対象の講習(?:や|・)教育は(?:どれも)?受けていません/,
      }),
    )
  return facts
}
