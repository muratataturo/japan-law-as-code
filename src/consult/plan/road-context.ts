import { presupposedWalk, walkConduct } from '../../router/road-scenes.ts'
import { explainDirection } from '../../router/traffic-explanation.ts'
import { bicyclePurposes } from '../../router/bicycle.ts'

// A general question about riding on the road often asks about exceptions
// without using the word 歩道. A location, an accident or a lane direction
// alone does not request the age-based sidewalk test.
const either =
  /(?:道路|道|車道)(?:上)?(?:の|は|では|で|だと)?(?:どの部分|どこを|どこ(?:で|なら)(?:走|通))|(?:どの部分|どこを)(?:走|通)|(?:必ず|常に|絶対|例外|いつも|どんな(?:場合|とき)|いかなる).{0,15}車道|車道(?:走行|通行)?(?:しか|だけ|が原則|が基本|を?走らな|を?通らな|に?出な|を?走行しな|を?通行しな|を?走る必要|を?走るべき|を?通るべき|を?走るの?が(?:基本|原則)|.{0,12}例外)|車道と歩道|歩道と車道/
const unrelated =
  /事故|受傷|過失|慰謝料|駐輪|撤去|駐車場|営業|自転車置き場|走行距離|道路工事の|整備|修理|サイクリングロード|コース|ルート|目的地|駅まで|道順|寄り道|地図|道案内|手押し|押して|降りて/
const sidewalk = /(?<!横断)歩道(?!橋)/
const earlier =
  /(?:20(?:0\d|1\d|2[0-5])|19\d\d|令和[元1-7一二三四五六七]|平成\d+)年|(?:2026|令和[8八])年(?:0?[1-3]|[一二三])月|(?:改正|施行)前/
export function roadScope(q: string) {
  const purposes = bicyclePurposes(q)
  const riding = purposes.rider
  const route =
    riding &&
    either.test(q) &&
    !unrelated.test(q) &&
    (!/路側帯|自転車横断帯/.test(q) || /(?<!横断)歩道.{0,10}(?:通行でき|走っても|通っても|走れる)/.test(q)) &&
    !/(?:歩道|路側帯|横断歩道)(?:の|内の|上の)?どこ/.test(q)
  const path = sidewalk.test(q)
  const pedestrian =
    (path && walkConduct.test(q)) ||
    /歩行者(?!用|専用|信号|[・と]自転車)|徐行|何キロ|速度|すれ違|すり違|行き違|ゆき違|歩道の(?:どこ|左右)|ベル|よけ|歩道(?:内|上)の?走り方/.test(
      q
        .split(/[。!?；;]|別件で/)
        .filter((part) => !explainDirection(part))
        .join('。'),
    )
  const single = q.split(/[。!?？]/).filter((part) => sidewalk.test(part))
  const assumed = single.length === 1 && presupposedWalk(single[0])
  const allowed =
    !assumed &&
    /通行(?:でき|して|可能|可)|走って(?:いい|も|大丈夫)|(?:走|通)(?:ってよい|れる|れます|ってはいけ|れない)|何歳|条件|場合|例外|乗っても|通っても|乗り入れ(?:て(?:も)?(?:いい|よい|良い)|られる|可能)/.test(
      q,
    )
  // Only suppress a sidewalk topic when the procedure belongs to it.
  // A ticket in a separate clause cannot cancel an independent request.
  const procedure = q
    .split(/[。!?、,？]|(?:と|や|及び)(?=自転車の|ヘルメット|青[切きキ]|反則金|歩道)/)
    .some(
      (part) =>
        sidewalk.test(part) &&
        /取り?締ま?り|警告|点数|違反金|罰金|反則金|検挙|摘発|免停|青[切きキ]|赤[切きキ]/.test(part),
    )
  const incident =
    /歩道(?:に|へ)(?:乗り上げ|乗り入れ[たて])|歩道通行違反|歩道を?(?:走って|通行して)い?たら/.test(q)
  const pathOnly =
    path &&
    !route &&
    (assumed ||
      purposes.incidental ||
      (!purposes.permissionQuestion &&
        (pedestrian || procedure || incident || unrelated.test(q)) &&
        !allowed))
  return { purposes, riding, route, path, pedestrian, allowed, assumed, pathOnly, earlier: earlier.test(q) }
}
