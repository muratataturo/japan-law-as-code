import { basicInfo } from './basic-benefit.ts'
import { rejobRequest, rejobTax, bonusBalance, bonusCap, bonusDeposit } from './reemployment.ts'
import type { JobGuide } from '../consult/job-guides.ts'
import type { Clarification } from '../consult/clarify.ts'

const benefits =
  /基本手当(?!日額の計算)|失業(?:給付|手当|保険)|雇用保険(?!料|被保険者番号)|ハローワーク|職安|求職(?:の?申し?込|活動)|失業認定|再就職手当|就業促進定着手当|離職票|特定受給資格者|特定理由離職者/
const receipt =
  /離職票(?:[12]|-?[12]と-?[12])?(?:が|を|の)?(?:受け取(?:った|りまし|れた|れまし|って)|もら[っい]|貰[っい]|手元に(?:ある|届)|来[たま]|届きま|届い[たて]|交付され[たま]|入手|到着|送られて[き来])/
const unreceived =
  /届かな|届いて(?:い)?な|届かず|届きま[せん]|いつ届|まだ.{0,5}(?:来な|手元にない)|発行しな|くれな|もらえな|再発行|紛失|発行義務|会社側の|事業主の手続|受け取りが遅|会社はいつまでに/
const late =
  /行けなかった|行けずに過ぎ|行かなかった|欠席した|忘れ(?:た|て|まし)|すっぽか|過ぎた|過ぎてしま|うっかり/
const cannot =
  /行け|行くことができ|来所でき|出頭でき|行かれ|間に合[わい]|出向け|遅れ|ずら|変更|遅刻|都合|難し|行けそうに|無理|面接/
const longRest = /受給期間(?:の|を|は|が)?延長|受給期限の延長|受給の延長|延長申請|延長の?手続/
const special = /受給期間(?:の|を|は|が)?特例|支給の期間の特例/
const business =
  /事業(?:の)?(?:を|に|の)?(?:開始|専念|準備|立ち上げ|始め)|開業|起業|自営業|自分の事業|事業主になる|独立開業/
const retired = /定年(?:後|退職|で|等|を迎|に達)|再雇用の(?:期間|期限)|継続雇用の満了/
const illness = /傷病|病気|けが|ケガ|怪我|入院|療養|不妊治療|治療中|手術|負傷|病に/
const otherReason = /妊娠|出産|育児|介護/
const notReady =
  /働[けくけき]|就[職労]でき|仕事に就け|仕事を探せ|仕事ができ|求職活動|職業に就|すぐには?無理|長期|できない状況/
const received =
  /手続(?:き)?(?:を|が)?(?:後|済|終|完了|した|して|し終)|受給中|もらって|受けている|求職.{0,6}(?:申込|申し込).{0,4}(?:後|んだ|済)|受給資格決定後|認定日|支給中/
const paper =
  /必要な(?:もの|物)|何が必要|何を持|持参|書類|郵送|申請書|委任状|代理|必要な証明|手続き?に必要|提出物|何を用意|用意する|持ち物/
const filing = /申請|手続|申し出|提出方法|届出|いつまで|期限|どうすれ|どうしたら|どうやっ|どのように/
const askPeriod =
  /受給期間|受給期限|(?:基本手当|失業給付|失業保険|失業手当)の?(?:申請|手続き?)?期限|(?:基本手当|失業保険|失業給付|失業手当)の手続き?は?いつまで|有効期間|いつまで(?:もら|貰|受け|受給)|受給できる期間|受け取れる期間|受けられる期間|満了日/
const constraints = /給付制限|自己都合.{0,18}(?:いつから|どれくらい待|待機|何か月|何ヶ月)/
const simple =
  /翻訳|英訳|英語で|例文|外国の|ドイツの|アメリカ|米国|海外の|作文|模擬試験|用語集を作|システム開発|求人広告を作|統計|小説|架空|の一覧表を作/
const negate =
  /(?:申請|受給|手続き?|登録)(?:を)?(?:しない|するつもりは(?:な|ありません)|する気はな)|の話ではな|は聞いて[いな]|のことはいい|については不要|ではなく|を除いて|対象外の話|とは無関係/
const privateOnly =
  /障害認定日|介護認定日|介護保険の認定|要介護|労災の認定|児童手当の認定|認定日額|育児休業給付(?:金)?の延長|育休給付の延長|保育園に入れ/
const postJob =
  /再就職先.{0,12}(?:決ま|決定)|次の(?:勤務先|就職先|仕事)が決ま|就職が決ま|就職決定|採用が決ま|就職の申告|就職日の前日|採用証明書/
const quitAgain =
  /再び(?:退職|離職|失業)|再離職|再就職(?:先|して|後).{0,45}(?:退職|辞め|離職|やめ|解雇)|再就職手当.{0,25}(?:を?もら|を?貰|受給|受け取|を受けた|を受けて|の後|取った).{0,25}(?:失業|辞め|やめ|退職|離職|解雇)/
const reason = /特定受給資格者|特定理由離職者/
export function jobQuestion(q: string): Clarification | undefined {
  if (q.length > 165 || simple.test(q) || privateOnly.test(q) || negate.test(q)) return
  if (
    /^(?:雇用保険の)?(?:失業(?:給付|手当|保険)(?:金)?|基本手当)(?:のこと|について|って|とは|を|は)?(?:教えて|知りたい)?(?:ください)?[!?。]*$/.test(
      q,
    )
  )
    return {
      subject: 'staff',
      prompt: '失業したときの給付について、何を確認しますか？',
      detail: '賃金から1日分の額を試算できます。申込みに必要なものだけを調べることもできます。',
      options: [
        {
          label: '1日いくらか',
          hint: '離職時の年齢と賃金から試算',
          question: '雇用保険の基本手当は1日いくら？',
        },
        { label: '何日分か', hint: '算定基礎期間と離職区分', question: '失業手当の所定給付日数は何日？' },
        { label: '受給条件', hint: '離職までの加入期間を確認', question: '失業手当の受給条件を確認したい' },
        {
          label: '申込みに必要な書類',
          hint: 'ハローワークでの手続き',
          question: '基本手当の申込みに必要な書類は？',
        },
      ],
    }
  if (
    /^(?:雇用保険の)?再就職手当(?:金)?(?:について|って|のこと|とは|を|は)?(?:教えて|知りたい)?(?:ください)?[!?。]*$/.test(
      q,
    )
  )
    return {
      subject: 'staff',
      prompt: '再就職手当のどこを確認しますか？',
      detail:
        '支給率だけなら所定日数と残日数で確認できます。申請先や提出物を調べるときに金額の入力は不要です。',
      options: [
        { label: 'いくら受け取れるか', hint: '日額と残日数で試算する', question: '再就職手当はいくら？' },
        {
          label: '支給率だけを確認',
          hint: '60％と70％の境界',
          question: '再就職手当の支給率だけを確認したい',
        },
        {
          label: '受け取るための条件',
          hint: '内定の時期や再就職先など',
          question: '再就職手当の支給条件は？',
        },
        {
          label: '申請期限・必要書類',
          hint: 'いつ、どこに提出するか',
          question: '再就職手当の申請期限と提出書類は？',
        },
      ],
    }
  if (
    /^(?:退職(?:後|したら)[、,]?)?(?:失業(?:給付|保険|手当)|雇用保険の?(?:給付|基本手当)|基本手当)(?:の支給|の受給)?(?:は|を|って)?いつから(?:受け取れ|支給され|貰え|もらえ|受給でき|出|振り込まれ|入[りる])?(?:ますか|るの|る|ですか|の)?[?。!]*$/.test(
      q,
    )
  )
    return {
      subject: 'staff',
      prompt: '給付までのどの時期を知りたいですか？',
      detail: '待期の起点、離職理由による給付制限と、失業の認定後に口座へ入る日は異なります。',
      options: [
        { label: '待期の数え方', hint: '求職の申込み後の失業日数', question: '失業保険の待期は何日？' },
        {
          label: '自己都合の給付制限',
          hint: '待期が終わった後の期間',
          question: '自己都合で離職したときの失業保険の給付制限は何か月？',
        },
        { label: '認定の後の振込', hint: '口座に入るまでの目安', question: '失業認定後の入金はいつ？' },
        { label: '受け取れる期間', hint: '離職後の期限と残日数', question: '基本手当の受給期間はいつまで？' },
      ],
    }
  if (
    !benefits.test(q) &&
    !/会社を退職|会社を離職/.test(q) &&
    /児童|子供|子ども|こども|障がい|年金|保険|産休|労災|住宅|障害|生活保護|医療|育休|出産手当金|教育訓練|子育て|奨学金|助成金|育児休業給付|傷病手当金|休業補償|補助金|家賃|難病|学費|生活扶助/.test(
      q,
    )
  )
    return
  if (
    ((longRest.test(q) || special.test(q)) && !benefits.test(q)) ||
    (longRest.test(q) &&
      !business.test(q) &&
      !illness.test(q) &&
      !otherReason.test(q) &&
      !retired.test(q) &&
      !special.test(q))
  ) {
    if (!/受給期[間限]/.test(q) || /と.{0,13}(?:手取り|税金|年収|税額|年金|給付日数|上限|所定日数)/.test(q))
      return
    return {
      subject: 'staff',
      prompt: benefits.test(q)
        ? '受給期間を延長したい理由はどれですか？'
        : 'どの受給期間についての質問ですか？',
      detail:
        '雇用保険の基本手当なら、期限や起点は事情で変わります。別の制度ならその制度名を入力してください。',
      options: [
        {
          label: '病気・出産・介護など',
          hint: '離職後、続けて働けない期間がある',
          question: '雇用保険の基本手当で、病気で働けない場合の受給期間の延長申請の期限と必要書類は？',
        },
        {
          label: '定年後にしばらく休養',
          hint: 'すぐに求職を申し込まない',
          question: '定年退職後に休養する場合の雇用保険の受給期間の延長期限は？',
        },
        {
          label: '事業の開始や準備に専念',
          hint: '開業したときの受給期間の特例',
          question: '離職後に起業した。雇用保険の受給期間の特例の要件と申請方法は？',
        },
        {
          label: '基本手当の満了日',
          hint: '基本の期間と給付日数の違い',
          question: '基本手当の受給期間はいつまで？',
        },
      ],
    }
  }
  if (
    !benefits.test(q) &&
    /認定の?日/.test(q) &&
    (cannot.test(q) || late.test(q)) &&
    !/勤務先|保険|裁判所/.test(q)
  )
    return {
      subject: 'staff',
      prompt: 'ハローワークの失業認定日についてですか？',
      detail:
        '時刻だけ遅れる場合、ほかの日への変更、すでに過ぎた場合で対応が異なります。別の認定なら通知の表題を教えてください。',
      options: [
        {
          label: '指定の時刻に間に合わない',
          hint: '同じ日なら行けそう',
          question: 'ハローワークの失業認定日の指定時間に行けない',
        },
        {
          label: '認定日を変えたい',
          hint: '面接や通院などで来所が難しい',
          question: 'ハローワークの認定日を面接のため変更したい',
        },
        { label: '認定日が過ぎた', hint: '来所できなかった', question: 'ハローワークの認定日に行けなかった' },
      ],
    }
}
export function jobRequest(text: string) {
  const q = text.normalize('NFKC').replace(/\s/g, '')
  const guides = new Set<JobGuide>(),
    remove = new Set<string>()
  const out = { guides, remove }
  if (
    !q ||
    q.length > 420 ||
    simple.test(q) ||
    (!benefits.test(q) && !basicInfo(q) && !/(?:会社|仕事|職場).{0,30}(?:離職|退職)|給付制限/.test(q))
  )
    return out
  const add = (k: JobGuide) => guides.add(k)
  const clauses = q.split(/[。!?;]+/).filter(Boolean)
  for (const [index, s] of clauses.entries()) {
    const before = clauses[index - 1] ?? '',
      next = clauses[index + 1] ?? ''
    if (negate.test(s) || privateOnly.test(s)) {
      if (/再就職手当(?:の(?:金額|計算|試算))?(?:は)?ではなく就業促進定着手当/.test(s)) add('job-stay')
      if (/再就職手当の(?:金額|支給率)(?:は)?ではなく(?:申請|期限|書類|提出)/.test(s)) add('job-bonus-file')
      continue
    }
    const info = basicInfo(s)
    if (info) add(info)
    const nearby = before + s + next
    const linked = benefits.test(s) || benefits.test(before) || benefits.test(next)
    const separation = /離職|退職|会社を辞め|仕事を辞め/.test(s)
    if (
      !linked &&
      !(separation && (illness.test(s) || otherReason.test(s)) && notReady.test(s)) &&
      !/給付制限/.test(s)
    )
      continue
    const workBenefits = /基本手当|失業(?:保険|手当|給付)|雇用保険(?:の)?傷病手当(?!金)/.test(nearby)
    if (
      workBenefits &&
      /傷病手当金/.test(nearby) &&
      /併給|同時|一緒|両方|どちら|違い|合わせて|働け|受給中|もらいながら|併用|受け[な取]|もらって/.test(
        nearby,
      ) &&
      !/傷病手当金は(?:除く|関係な)|傷病手当金の?日額だけ/.test(nearby)
    )
      add('job-health')
    if (
      receipt.test(s) &&
      !unreceived.test(s) &&
      !/(?:離職証明書|退職証明書)との違い|送り返す|誤送付|誤配送|マイナポータル|届いた(?:日|ら)から何日以内に会社/.test(
        s,
      )
    ) {
      if (filing.test(nearby) || /早く|すぐ|急|次に|何をす|どこに|何を持|もらいたい|受給したい/.test(nearby))
        add('apply-job')
      if (paper.test(nearby)) add('apply-papers')
    }
    if (
      !unreceived.test(s) &&
      (!/求職の?申し?込/.test(nearby) || /基本手当|失業|雇用保険|離職票/.test(nearby)) &&
      !longRest.test(nearby) &&
      !special.test(nearby) &&
      !business.test(nearby) &&
      !received.test(nearby) &&
      (/受給手続|(?:基本手当|失業(?:保険|手当|給付))(?:の|を)?(?:申請|申し?込|手続)|(?:離職|退職)後の?雇用保険(?:の|を)?(?:申請|申し?込|手続)|求職(?:の)?申(?:し)?込/.test(
        nearby,
      ) ||
        (workBenefits && /(?:と|や|、)(?:必要な?)?手続き?/.test(s))) &&
      (!/再就職手当|認定日|給付制限|待期|年金|受給資格に|いつ(?:から|支給)|就職先/.test(nearby) ||
        /(?:と|や|、)手続き?(?:と|や|、)/.test(s))
    ) {
      if (
        /どこ|申請先|窓口|場所|初めて|手順|いつまで|どのよう|どうす|どうした|手続き?(?:と|や|、)/.test(s) ||
        (!paper.test(s) && /申請|申し?込|何を|必要/.test(s))
      )
        add('apply-job')
      if (paper.test(s)) add('apply-papers')
    }
    if (
      /離職理由|退職理由|離職票/.test(s) &&
      /異議|争|事実と違|記載.{0,9}(?:違|誤)|実際と|自己都合にされ|納得|違って/.test(s)
    )
      add('apply-reason')
    if (
      reason.test(s) &&
      /ど[うの]|要件|条件|範囲|違い|該当|とは|って何/.test(s) &&
      !/必要な被保険者|何か月|何ヶ月|何日分|給付日数/.test(s)
    )
      add('job-cause')
    if (
      (/基本手当|失業(?:保険|手当|給付)|雇用保険の?(?:各種給付|給付金?|失業等給付)/.test(s) ||
        (workBenefits && /受け取|受給|もら[っい]/.test(before) && /^(?:所得税の)?確定申告/.test(s))) &&
      (/確定申告/.test(s) ||
        /(?:基本手当|失業(?:手当|給付|保険))(?:の?日額|を受給|の受給額|が|も|は|って|の|に|をもらう|すると|として|いくら|何円|から|以上|に対して){0,7}(?:非?課税|税金(?:が|は|を)?(?:かか|掛か|必要|払)|所得税)/.test(
          s,
        )) &&
      !/(?:給与|退職金|事業所得|住民税|消費税|遺産).{0,5}(?:は|で|に|の)?(?:確定申告|非課税|課税)/.test(s)
    )
      add('job-tax')
    if (
      /基本手当|失業(?:手当|保険|給付)/.test(s) &&
      /年金/.test(s) &&
      !/障害年金|遺族年金|年金保険料|国民年金の免除|厚生年金の加入/.test(s) &&
      /年金を受|年金は|年金と|年金の支給|同時|併給|停止|両方|調整|どうなる/.test(s)
    )
      add('job-pension')
    if (
      /基本手当|失業(?:手当|保険|給付)/.test(s) &&
      /扶養/.test(s) &&
      !/健康保険|健康保険組合|健保|協会けんぽ/.test(s) &&
      /受給|もらえ|もらう|受けられ|受けて|両方|外れ|入ったまま/.test(s)
    )
      add('job-family')
    if (
      longRest.test(s) ||
      /受給期間の特例/.test(s) ||
      /定年|受給期[間限]|求職|事業|離職|退職|基本手当|失業|雇用保険|傷病手当/.test(s)
    ) {
      const postpone =
        business.test(nearby) ||
        special.test(nearby) ||
        (/基本手当の特例/.test(nearby) && /副業|本業|開業|事業/.test(q))
      const rest = retired.test(nearby) && /休養|しばらく|当分|求職.{0,7}(?:しな|せず)|延長/.test(nearby)
      const after =
        illness.test(nearby) &&
        (/雇用保険の?傷病手当(?!金)|失業(?:給付|手当|保険)の?傷病手当/.test(nearby) ||
          (received.test(nearby) && notReady.test(nearby)))
      const beforeWork = illness.test(nearby) || otherReason.test(nearby)
      const prolong =
        beforeWork &&
        (longRest.test(nearby) ||
          (!after && notReady.test(nearby) && /離職|退職|雇用保険|失業|基本手当|不妊治療/.test(nearby))) &&
        !/傷病手当金の?申請|育児休業給付|出産手当金|労災保険の申請|健康保険の?給付/.test(nearby)
      if (
        postpone &&
        (askPeriod.test(nearby) ||
          special.test(nearby) ||
          /基本手当の特例/.test(nearby) ||
          (/起業|開業|事業に専念/.test(nearby) && /失業(?:給付|保険|手当)|基本手当/.test(nearby)))
      ) {
        if (!paper.test(nearby) || /条件|要件|適用|いつまで|期限|使える|対象|何年/.test(nearby))
          add('job-open')
        if (filing.test(nearby) || paper.test(nearby)) add('job-open-file')
      }
      if (rest) add('job-rest')
      if (
        after &&
        (!/傷病手当金/.test(nearby) ||
          (/傷病手当(?!金)/.test(nearby) && /何日|手続|日額|申請|期限|\d+日/.test(nearby)))
      )
        add('job-sick')
      if (prolong) {
        if (!paper.test(nearby) || /条件|要件|いつまで|期限|できる|対象|何年/.test(nearby)) add('job-prolong')
        if (paper.test(nearby)) add('job-files')
      }
      if (
        !postpone &&
        !rest &&
        !after &&
        !prolong &&
        !longRest.test(s) &&
        askPeriod.test(s) &&
        /基本手当|失業(?:保険|給付|手当)|雇用保険の受給期間/.test(s) &&
        !/育児|介護|再就職|高年齢|短期雇用|教育訓練|給付日数だけ/.test(s)
      )
        add('job-window')
    }
    if (/認定の?(?:日|時間)/.test(s) && linked && !/再就職先|就職が決ま/.test(s)) {
      if (late.test(s)) add('job-missed')
      else if (
        cannot.test(s) &&
        /時刻|時間|遅刻|間に合[わい]|遅れ/.test(s) &&
        !/日付|日程|別の日|ほかの日|他の日|翌日|面接/.test(s)
      )
        add('job-time')
      else if (cannot.test(s)) add('job-move-day')
    }
    if (
      /認定|失業(?:保険|給付|手当)|基本手当/.test(s) &&
      /口座に|入金|着金|振(?:り)?込/.test(s) &&
      !/口座の?変更|名義|口座番号|再就職手当/.test(s)
    )
      add('job-deposit')
    if (
      /求職活動|求職実績/.test(s) &&
      /回数|何回|実績|求人.{0,5}(?:見|閲覧)|カウント|数え/.test(s) &&
      !/不妊治療|入院/.test(s)
    )
      add('job-find')
    if (
      /失業認定|給付制限|失業(?:保険|給付|手当)|基本手当/.test(nearby) &&
      /バイト|パート|手伝い|副業|短時間勤務/.test(s) &&
      /失業認定|受給中|受給でき|もらえる|もらいながら|もらってい|受けながら|申告|給付制限中|給付制限期間中|働い|働く|しながら/.test(
        s,
      ) &&
      !/(?:バイト|パート|副業)の(?:所得税|住民税|確定申告|扶養|労災|給与|年末調整)|退職したアルバイト|加入条件|加入要件|資格取得届|何時間以上|何か月必要/.test(
        s,
      )
    )
      add('job-short-work')
    if (
      constraints.test(s) &&
      (!/教育訓練|リスキリング|職業訓練/.test(s) ||
        /何か月|何ヶ月|何箇月|いつまで|何日|長さ|期間は/.test(s)) &&
      !/給付制限(?:期間)?中(?:に|の|でも|は)/.test(s) &&
      /いつ|何|ある|解除|期間|長さ|ヶ月|か月|どうな|かかる|制限とは|給付制限(?:と|や|、)|について|1年/.test(s)
    )
      add('job-await')
    if (/教育訓練|リスキリング|職業訓練/.test(nearby) && /給付制限/.test(nearby)) add('job-training')
    const two =
      /再就職手当(?:と|や|・|、|および|及び)就業促進定着手当|就業促進定着手当(?:と|や|・|、|および|及び)再就職手当/.test(
        s,
      )
    // A qualification or a deadline for a neighbouring benefit is not a
    // question about this grant. Retain a shared predicate for an explicit pair.
    const grant =
      /再就職手当/.test(s) &&
      !/再就職手当(?:は|については|のことは|の申請は)?(?:不要|除い|いらない|しない)/.test(s)
    const domain =
      /(?:雇用保険|基本手当(?!日額)|失業(?:手当|給付|保険)|健康保険|国保|年金|高年齢求職者|就業促進定着手当|(?:所得|住民|贈与|相続)税|確定申告|離職票|運転免許|医療費控除|所得控除|有給|育児休業|傷病手当|労災|退職金)/
    const local = two ? s : (s.split('再就職手当')[1] ?? '').split(domain)[0]
    const subject =
      local +
      (/^(?:申請|提出|必要書類|何が必要|手続|振り?込|入金|いつ支給|(?:受給|支給)?(?:条件|要件))/.test(next) &&
      !domain.test(next) &&
      !domain.test(s.slice(s.indexOf('再就職手当') + 5))
        ? next
        : '')
    if (
      grant &&
      !/受給期間|再離職|廃業/.test(local) &&
      !(info === 'job-card-pay' && !/申請|手続|提出|添付/.test(subject)) &&
      /申請先|申請期限|申請書|申請期間|申請方法|申請できるまで|申請(?:に|には|するのに|のときに)?何が必要|申請に必要|申請時の持|いつ(?:まで|申請)|いつから申請|申請したい|提出|添付|書類|手続き|時効|期限|申請を忘れ/.test(
        subject,
      )
    )
      add('job-bonus-file')
    if (grant && !quitAgain.test(s)) {
      if (bonusDeposit.test(subject) && !/基本手当の|失業手当の|支給される額|支給される金額/.test(subject))
        add('job-bonus-paid')
      if (bonusCap.test(s)) add('job-bonus-cap')
      if (bonusBalance.test(s)) add('job-bonus-days')
    }
    if (rejobTax(s)) add('job-tax')
    if (/就業促進定着手当/.test(s)) add('job-stay')
    else if (
      quitAgain.test(s) ||
      (/再就職手当/.test(s) &&
        /基本手当|失業(?:保険|手当|給付)/.test(s) &&
        /併給|両方|一緒に|同時|二重/.test(s))
    )
      add('job-return')
    else if (postJob.test(s) && !/再就職手当の条件|受給前|手続(?:き)?前/.test(s)) add('job-new')
    if (
      grant &&
      !quitAgain.test(s) &&
      !/廃業|特例|再離職|再び|再就職先を(?:退職|辞め)|申請後の振込/.test(s) &&
      (/(?<!課税)対象|要件|条件|受給でき|内定|手続前/.test(subject) ||
        /内定|手続前|受給手続き?前/.test(s) ||
        (!rejobRequest(s) &&
          /(?:もらえ|貰え|受け取れ)/.test(local) &&
          !/同時|併給|両方|入金|いつ|振り?込/.test(s)))
    )
      add('job-bonus')
  }
  if (
    guides.has('job-short-work') &&
    !/確定申告|(?:給与|税金|年収|所得税|住民税|副業)(?:.{0,6})の?申告|年末調整|申告義務の判定|申告不要制度/.test(
      q,
    )
  )
    remove.add('payfile')
  if (guides.has('job-health') && !/計算|金額|いくら|支給額|日額|支給要件|資格要件/.test(q))
    remove.add('sick')
  if (guides.size) {
    if (
      !/(?:基本手当|雇用保険|失業(?:保険|手当|給付))の?(?:受給要件|受給条件|受給資格|資格期間|必要な加入期間)|加入期間.{0,10}足り|被保険者期間|受給資格があるか/.test(
        q,
      )
    )
      remove.add('jobqual')
    if (!/所定給付日数|何日分|何日もらえ|給付日数|支給日数/.test(q)) remove.add('jobdays')
    if (!/待[期機](?:期間|の日数|は|が|も|何日|と|、|や)|7日間の待[期機]/.test(q)) remove.add('jobwait')
    if (!/週.{0,5}時間|加入要件|加入条件|雇用保険の?適用|被保険者になる|加入でき/.test(q))
      remove.add('jobcover')
    if (!/資格喪失届|資格取得届|会社の提出|事業主の/.test(q))
      for (const k of ['jobexit', 'jobenter', 'jobletter']) remove.add(k)
  }
  return out
}

// A ready calculation must not hide a clarification on a different topic.
// Only split when an explicit second request can stand on its own. Preserve
// quoted text, cause, tax comparisons and compound benefit questions intact.
export function splitBenefitQuestion(text: string) {
  if (
    text.length > 300 ||
    !/受給期[間限]|認定日/.test(text) ||
    /[「『“（(]|一緒に計算|影響|差し引|含め|合計|関連|比較|併給|同時受給|[をが]理由|によって|の場合|[なっ]たら|であれば/.test(
      text,
    )
  )
    return
  const other =
    /所定給付日数|年収|年俸|所得税|住民税|贈与税|相続税|医療費控除|交通事故|免許の更新|運転免許|自転車|道路交通|横断歩道|放置違反金|有給休暇|最低賃金|残業代/
  if (!other.test(text)) return
  for (const join of text.matchAll(/それと|と[、,]?\s*|、それから|、あと|[、。?!！？]/g)) {
    const left = text.slice(0, join.index).trim()
    const right = text.slice(join.index + join[0].length).trim()
    if (!left || !right || /^(?:き|ころ|いう|して|なる|すれば|同時|[がはを])/.test(right)) continue
    for (const [part, independent] of [
      [left, right],
      [right, left],
    ]) {
      if (
        other.test(part) ||
        !other.test(independent) ||
        !/受給期[間限]|認定日/.test(part) ||
        (!/所定給付日数/.test(independent) &&
          /雇用保険|ハローワーク|失業|基本手当|認定日|受給期[間限]|退職理由|申請期限/.test(independent))
      )
        continue
      if (
        !/所定給付日数|税金|手取|税額|何|教え|いくら|いつ|必要|計算|試算|知りたい|できる|[？?]/.test(
          independent,
        )
      )
        continue
      const q = part.normalize('NFKC').replace(/\s/g, '')
      if (jobQuestion(q) && !jobRequest(q).guides.size) return [left, right]
    }
  }
}
