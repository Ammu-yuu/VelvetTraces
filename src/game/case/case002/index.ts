import type { CaseModule } from '../../types'
import { breakthrough, interview, lab, report } from './analysis'
import { caseInfo, exhibits, sources, timelineEvents } from './evidence'
import { leads, people, QUESTIONS_EACH } from './interviews'
import { areas, MOVE_MINUTES } from './scene'
import { ARRIVE_AT, CALL_OUT_AT, chapters, messages, WIPE_AT } from './story'

/** Case 002: Every Contact. */
export const case002: CaseModule = {
  info: caseInfo,
  chapters,
  messages,
  times: { callOut: CALL_OUT_AT, arriveAt: ARRIVE_AT, wipeAt: WIPE_AT },
  openingMessages: ['brief1', 'brief2', 'brief3'],
  areas,
  moveMinutes: MOVE_MINUTES,
  people,
  leads,
  questionsEach: QUESTIONS_EACH,
  sources,
  exhibits,
  timelineEvents,
  lab,
  breakthrough,
  interview,
  report,
}
