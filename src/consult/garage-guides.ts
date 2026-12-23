import type { GarageGuide } from '../router/garage.ts'
import { explain, type Notes } from './step-guidance.ts'

const office = [
  '窓口',
  '車庫の所在地を管轄する警察署です。使用の本拠と車庫の管轄が違う場合は、車庫の側で確認します。',
] as const
const title = [
  '権原の書類',
  '自己所有なら自認書、借りているなら使用承諾証明書や必要な内容を満たす賃貸借契約書の写しなどを用意します。',
] as const
const record = [
  '届出書類',
  '自動車保管場所届出書に、車庫付近の所在図、寸法や出入口を示す配置図、使用の権原を示す書面を添えます。所在図を省略できる場合は提出先で確認してください。',
] as const
const privateCar =
  '自家用車の窓口手続の例です。対象地域は使用の本拠で決まります。合併前の区域、必要部数や添付の省略は都道府県警の案内でも確認してください。'
const files = ['storage.7.1', 'storageOrder.3.1', 'storageRules.3.1']
export const garageAdvice: Record<GarageGuide, Notes> = {
  'garage-certificate': explain(
    '登録車の車庫証明を申請する',
    [
      [
        '対象',
        '適用地域での新規登録、使用の本拠が変わる変更登録・移転登録で必要です。本拠が変わらず証明済みの車庫だけを変えるときは変更届を確認します。',
      ],
      office,
      [
        '申請書類',
        '自動車保管場所証明申請書と、原則として車庫の所在図・配置図、使用の権原を示す書面を用意します。',
      ],
      title,
      [
        '証明書の使い方',
        '交付された証明書を登録時に運輸支局等へ提出します。オンライン申請については警察庁の案内からOSSを確認できます。',
      ],
    ],
    privateCar,
    [
      'storage.4.1',
      'storageOrder.2.1',
      'storageRules.1.1',
      'storageRules.1.2',
      'storageRules.1.3',
      'storageRules.2.1',
      'storage.7.1',
    ],
    ['garageCert', 'garageOffice', 'garageFit'],
  ),
  'garage-filing': explain(
    '登録車の車庫だけを変更する',
    [
      [
        '届出の期限',
        '適用地域で使用の本拠は変えず、証明済みの車庫だけを変えたら、変更の日から15日以内に届け出ます。',
      ],
      [
        '新しい車庫の窓口',
        '変更後の車庫の所在地を管轄する警察署です。使用の本拠も変わる変更登録・移転登録では車庫証明の申請を確認してください。',
      ],
      record,
      title,
    ],
    privateCar,
    ['storage.4.1', ...files],
    ['garageFile', 'garageDesk', 'garageFit'],
  ),
  'garage-light': explain(
    '四輪の軽自動車の保管場所を届け出る',
    [
      [
        'いつ必要か',
        '軽の届出の適用地域内で、新たに運行に使うときに届け出ます。登録車のように車庫証明を取る手続ではありません。',
      ],
      [
        '車庫を変えたら',
        '届出済みの車庫を変更した場合は、変更の日から15日以内です。新規使用の届出にはこの変更期限を当てはめません。',
      ],
      office,
      record,
      title,
    ],
    privateCar + ' 軽自動車と登録車で適用地域が異なります。',
    ['storage.5.1', ...files],
    ['garageFile', 'garageDesk', 'garageKei', 'garageFit'],
  ),
  'garage-conditions': explain(
    '車庫の場所と使用権原を確かめる',
    [
      ['測り方', '使用の本拠から直線で2 km以内です。道路を走った距離では測りません。'],
      [
        '出入りと広さ',
        '道路外で、その車が通行できる道路から支障なく出入りでき、車体全体が収まることを確認します。',
      ],
      title,
      [
        '図面',
        '所在図は車庫周辺の道路や目標物を示します。配置図には車庫の寸法、出入口や接する道路の幅などを示します。',
      ],
    ],
    '契約書の記載内容や実際の車庫の境界は審査できません。管轄の警察署に確認してください。',
    ['storage.3.1', 'storageOrder.1.1', 'storageRules.1.2', 'storageRules.3.1'],
    ['garageDirect', 'garageFit', 'garageCert', 'garageFile'],
  ),
}
