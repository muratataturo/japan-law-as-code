import { throughFifth, verifyPrevious, projectTexts } from './comparison-inputs.ts'
import { sixthPages } from './sixth-pages.ts'
import { sixthListing } from '../checks/external/sixth.ts'
import sources6 from '../checks/external/sixth-plan.json' with { type: 'json' }
import sixth from '../checks/external/sixth.json' with { type: 'json' }
import { seventhPages } from './seventh-pages.ts'
import { seventhListing } from '../checks/external/seventh.ts'
import sources7 from '../checks/external/seventh-plan.json' with { type: 'json' }
import seventh from '../checks/external/seventh.json' with { type: 'json' }
import { eighthPages } from './read-eighth.ts'
import eighth from '../checks/external/eighth.json' with { type: 'json' }
import policy from '../checks/external/ninth-policy.json' with { type: 'json' }

// This is the expensive, historical audit. Normal replay requires only the
// selected documents, never a new sample of the old sources.
export async function ninthHistory() {
  const { prior, complete, questions } = await throughFifth()
  const pages6 = await sixthPages(),
    pages7 = await seventhPages()
  const prev6 = sources6.sources.flatMap((s) => sixthListing(s.id, pages6.get(s.id)!))
  const prev7 = sources7.sources.flatMap((s) => seventhListing(s.id, pages7.get(s.id)!))
  verifyPrevious(prev6, sixth.records)
  verifyPrevious(prev7, seventh.records)
  const prev8 = await eighthPages()
  verifyPrevious(prev8, eighth.records)
  const history = [...prior, ...complete, ...questions, ...prev6, ...prev7, ...prev8]
  const project = await projectTexts(policy.candidate)
  return { history, ...project }
}
