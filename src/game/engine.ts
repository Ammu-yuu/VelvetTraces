import type {
  AreaId,
  CaseModule,
  ChapterId,
  ExhibitStatus,
  SceneFlag,
  SourceId,
  TimeZoneSetting,
} from './types'

/** Tools sit beside the chapters and open up as the story reaches them. */
export type View = 'chapter' | 'locker' | 'timeline'

export type Ending = 'closedAsSuicide' | 'reportFiled'

export interface Delivered {
  id: string
  /** In-game time it arrived, UTC milliseconds. */
  at: number
}

export interface GameState {
  chapter: ChapterId
  view: View
  /** In-game time, UTC milliseconds. Advances only when the player acts. */
  clock: number
  inbox: Delivered[]
  ending: Ending | null
  /** Chapter 1: the player agreed to treat the death as unexplained. */
  unexplained: boolean
  area: AreaId
  /** Scene item id → the choice the player made. */
  decisions: Record<string, string>
  collected: string[]
  flags: Partial<Record<SceneFlag | 'phoneWiped', boolean>>
  /** Person id → question ids asked, in order. */
  asked: Record<string, string[]>
  leads: string[]
  status: Record<string, ExhibitStatus>
  notes: string
  /** The zone the player has decided each source uses; absent = not decided. */
  zones: Partial<Record<SourceId, TimeZoneSetting>>
  timelineLocked: boolean
  /** Chapter 5: the option the player has picked, correct or not. */
  breakthrough: string | null
  /** Chapter 6: disclosures chosen, and whether the interview has begun. */
  disclosures: string[]
  interviewComplete: boolean
  /** Chapter 7: the finding chosen and the limitations acknowledged. */
  wording: string | null
  limitations: string[]
}

export interface GameOptions {
  /** When true, chapters, tools and unseized exhibits are all available. */
  devMode?: boolean
}

export type Action =
  | { type: 'open'; view: View }
  | { type: 'answerBriefing'; unexplained: boolean }
  | { type: 'travelToScene' }
  | { type: 'moveTo'; area: AreaId }
  | { type: 'decide'; itemId: string; choiceId: string }
  | { type: 'leaveScene' }
  | { type: 'ask'; personId: string; questionId: string }
  | { type: 'finishAccounts' }
  | { type: 'examine'; id: string }
  | { type: 'toggleFlag'; id: string }
  | { type: 'setNotes'; notes: string }
  | { type: 'setZone'; source: SourceId; zone: TimeZoneSetting }
  | { type: 'lockTimeline' }
  | { type: 'fileLab' }
  | { type: 'chooseBreakthrough'; optionId: string }
  | { type: 'continueToInterview' }
  | { type: 'toggleDisclosure'; optionId: string }
  | { type: 'beginInterview' }
  | { type: 'continueToReport' }
  | { type: 'setWording'; wordingId: string }
  | { type: 'toggleLimitation'; limitationId: string }
  | { type: 'fileReport' }
  | { type: 'restart' }

function allItems(kase: CaseModule) {
  return kase.areas.flatMap((a) => a.items)
}

export function newGame(kase: CaseModule): GameState {
  const at = kase.times.callOut
  return {
    chapter: 1,
    view: 'chapter',
    clock: at,
    inbox: kase.openingMessages.map((id) => ({ id, at })),
    ending: null,
    unexplained: false,
    area: kase.areas[0].id,
    decisions: {},
    collected: [],
    flags: {},
    asked: {},
    leads: [],
    status: Object.fromEntries(kase.exhibits.map((e) => [e.id, 'unexamined'])),
    notes: '',
    zones: {},
    timelineLocked: false,
    breakthrough: null,
    disclosures: [],
    interviewComplete: false,
    wording: null,
    limitations: [],
  }
}

function asObject<T extends object>(value: unknown, fallback: T): T {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as T) : fallback
}

/** Keep only saved ids that still exist in the case content. */
function pickIds(value: unknown, allowed: Set<string>): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((id): id is string => typeof id === 'string' && allowed.has(id))
}

/**
 * Turn a value read back from storage into a valid game state. Anything missing,
 * out of date or corrupt falls back to the fresh-game value instead of crashing a
 * screen.
 */
export function hydrate(kase: CaseModule, saved: unknown): GameState {
  const fresh = newGame(kase)
  const parsed = asObject<Partial<GameState>>(saved, {})
  const messageIds = new Set(Object.keys(kase.messages))
  const leadIds = new Set(Object.keys(kase.leads))
  const exhibitIds = new Set(Object.keys(fresh.status))
  const breakthroughIds = new Set(kase.breakthrough.options.map((o) => o.id))
  const disclosureIds = new Set(kase.interview.options.map((o) => o.id))
  const wordingIds = new Set(kase.report.wordings.map((w) => w.id))
  const limitationIds = new Set(kase.report.limitations.map((l) => l.id))
  const itemChoices = new Map(
    allItems(kase).map((item) => [item.id, new Set(item.choices.map((choice) => choice.id))]),
  )
  const personQuestions = new Map(
    kase.people.map((person) => [person.id, new Set(person.questions.map((question) => question.id))]),
  )
  const flagIds = new Set<string>([
    'phoneIsolated',
    'phoneOff',
    'laptopLocked',
    'routerLogLost',
    'notepadSpoiled',
    'phoneWiped',
  ])
  const statuses = new Set<string>(['unexamined', 'examined', 'at-lab', 'flagged'])

  const flags = Object.fromEntries(
    Object.entries(asObject<Record<string, unknown>>(parsed.flags, {})).filter(
      ([id, value]) => flagIds.has(id) && value === true,
    ),
  ) as GameState['flags']

  const decisions: Record<string, string> = {}
  for (const [id, value] of Object.entries(asObject<Record<string, unknown>>(parsed.decisions, {}))) {
    if (typeof value === 'string' && itemChoices.get(id)?.has(value)) decisions[id] = value
  }

  const asked: Record<string, string[]> = {}
  for (const [personId, value] of Object.entries(asObject<Record<string, unknown>>(parsed.asked, {}))) {
    const allowed = personQuestions.get(personId)
    if (!allowed || !Array.isArray(value)) continue
    const valid = value.filter((id): id is string => typeof id === 'string' && allowed.has(id))
    asked[personId] = [...new Set(valid)].slice(0, kase.questionsEach)
  }

  const savedStatus = asObject<Record<string, unknown>>(parsed.status, {})
  const status = Object.fromEntries(
    Object.keys(fresh.status).map((id) => {
      const value = savedStatus[id]
      return [id, typeof value === 'string' && statuses.has(value) ? value : 'unexamined']
    }),
  ) as GameState['status']

  const savedInbox = Array.isArray(parsed.inbox)
    ? parsed.inbox.filter(
        (message): message is Delivered =>
          Boolean(message) &&
          typeof message === 'object' &&
          typeof (message as Delivered).id === 'string' &&
          messageIds.has((message as Delivered).id) &&
          typeof (message as Delivered).at === 'number' &&
          Number.isFinite((message as Delivered).at),
      )
    : []

  const collected = Array.isArray(parsed.collected)
    ? parsed.collected.filter((id): id is string => typeof id === 'string' && exhibitIds.has(id))
    : fresh.collected

  const leads = Array.isArray(parsed.leads)
    ? parsed.leads.filter((id): id is string => typeof id === 'string' && leadIds.has(id))
    : fresh.leads

  return {
    ...fresh,
    ...parsed,
    chapter: kase.chapters.find((c) => c.id === parsed.chapter)?.id ?? fresh.chapter,
    view: parsed.view === 'locker' || parsed.view === 'timeline' ? parsed.view : fresh.view,
    clock: typeof parsed.clock === 'number' && Number.isFinite(parsed.clock) ? parsed.clock : fresh.clock,
    ending:
      parsed.ending === 'closedAsSuicide' || parsed.ending === 'reportFiled' ? parsed.ending : fresh.ending,
    unexplained: parsed.unexplained === true,
    area: kase.areas.find((a) => a.id === parsed.area)?.id ?? fresh.area,
    inbox: savedInbox.length ? savedInbox : fresh.inbox,
    decisions,
    collected,
    flags,
    asked,
    leads,
    // Rebuild the status map from known exhibits so an old save cannot leave holes.
    status,
    notes: typeof parsed.notes === 'string' ? parsed.notes : fresh.notes,
    zones: {
      ...fresh.zones,
      ...Object.fromEntries(
        Object.entries(asObject(parsed.zones, fresh.zones)).filter(([, v]) => v === 'UTC' || v === 'UK_LOCAL'),
      ),
    } as GameState['zones'],
    timelineLocked: parsed.timelineLocked === true,
    breakthrough:
      typeof parsed.breakthrough === 'string' && breakthroughIds.has(parsed.breakthrough)
        ? parsed.breakthrough
        : fresh.breakthrough,
    disclosures: pickIds(parsed.disclosures, disclosureIds),
    interviewComplete: parsed.interviewComplete === true,
    wording:
      typeof parsed.wording === 'string' && wordingIds.has(parsed.wording) ? parsed.wording : fresh.wording,
    limitations: pickIds(parsed.limitations, limitationIds),
  }
}

function deliver(s: GameState, id: string, at = s.clock): GameState {
  if (s.inbox.some((m) => m.id === id)) return s
  return { ...s, inbox: [...s.inbox, { id, at }] }
}

/** Move the clock on. The remote erase lands at 10:20 on any phone still online. */
function advance(kase: CaseModule, s: GameState, minutes: number): GameState {
  const next = { ...s, clock: s.clock + minutes * 60_000 }
  const phoneSafe = next.flags.phoneIsolated || next.flags.phoneOff
  if (next.chapter === 2 && next.clock >= kase.times.wipeAt && !phoneSafe && !next.flags.phoneWiped) {
    return deliver({ ...next, flags: { ...next.flags, phoneWiped: true } }, 'wiped', kase.times.wipeAt)
  }
  return next
}

/** Apply one player action. Pure: the same inputs always produce the same state. */
export function reduce(kase: CaseModule, s: GameState, action: Action, opts: GameOptions = {}): GameState {
  switch (action.type) {
    case 'open':
      return { ...s, view: action.view }

    case 'answerBriefing':
      return action.unexplained
        ? deliver({ ...s, unexplained: true }, 'acceptUnexplained')
        : { ...s, ending: 'closedAsSuicide' }

    case 'travelToScene':
      return deliver({ ...s, chapter: 2, view: 'chapter', clock: kase.times.arriveAt }, 'arrival')

    case 'moveTo':
      return s.area === action.area ? s : advance(kase, { ...s, area: action.area }, kase.moveMinutes)

    case 'decide': {
      const choice = allItems(kase)
        .find((i) => i.id === action.itemId)
        ?.choices.find((c) => c.id === action.choiceId)
      if (!choice || s.decisions[action.itemId]) return s
      // The flag takes effect as the action starts: bagging the phone beats a wipe mid-task.
      let next: GameState = {
        ...s,
        decisions: { ...s.decisions, [action.itemId]: action.choiceId },
        collected: choice.collects ? [...s.collected, choice.collects] : s.collected,
        flags: choice.sets ? { ...s.flags, [choice.sets]: true } : s.flags,
      }
      next = advance(kase, next, choice.minutes)
      if (choice.sets === 'laptopLocked') next = deliver(next, 'laptopLocked')
      return next
    }

    case 'leaveScene': {
      // Leaving early doesn't dodge the 10:20 erase: the story waits for it.
      let next = s.clock < kase.times.wipeAt ? advance(kase, s, (kase.times.wipeAt - s.clock) / 60_000) : s
      if (next.flags.phoneIsolated) next = deliver(next, 'wipeBlocked')
      if (next.flags.phoneWiped && !s.flags.phoneWiped) {
        next = { ...next, inbox: next.inbox.filter((m) => m.id !== 'wiped') }
        next = deliver(next, 'wipedAfterLeaving')
      }
      return deliver({ ...next, chapter: 3, view: 'chapter' }, 'leftScene')
    }

    case 'ask': {
      const person = kase.people.find((p) => p.id === action.personId)
      const question = person?.questions.find((q) => q.id === action.questionId)
      const asked = s.asked[action.personId] ?? []
      if (!person || !question || asked.includes(action.questionId) || asked.length >= kase.questionsEach) return s
      if (question.requires && !s.leads.includes(question.requires)) return s
      // The conversation's time is spent when it starts.
      let next: GameState = { ...s, asked: { ...s.asked, [person.id]: [...asked, action.questionId] } }
      if (question.gives && kase.leads[question.gives] && !s.leads.includes(question.gives)) {
        next = { ...next, leads: [...next.leads, question.gives] }
      }
      return asked.length === 0 ? advance(kase, next, person.minutes) : next
    }

    case 'finishAccounts':
      return deliver({ ...s, chapter: 4, view: 'chapter' }, 'accountsDone')

    case 'examine': {
      const exhibit = kase.exhibits.find((e) => e.id === action.id)
      if (!exhibit || s.status[action.id] !== 'unexamined') return s
      // An item left at the scene never reached the lab, so it has no results to examine.
      if (!opts.devMode && !s.collected.includes(action.id)) return s
      return advance(kase, { ...s, status: { ...s.status, [action.id]: 'examined' } }, exhibit.examineMinutes)
    }

    case 'toggleFlag': {
      if (s.status[action.id] === 'unexamined') return s
      const next = s.status[action.id] === 'flagged' ? 'examined' : 'flagged'
      return { ...s, status: { ...s.status, [action.id]: next } }
    }

    case 'setNotes':
      return { ...s, notes: action.notes }

    case 'setZone':
      return s.timelineLocked ? s : { ...s, zones: { ...s.zones, [action.source]: action.zone } }

    case 'lockTimeline':
      return { ...s, timelineLocked: true }

    case 'fileLab':
      if (s.chapter !== 4) return s
      return deliver({ ...s, chapter: 5, view: 'chapter' }, 'labDone')

    case 'chooseBreakthrough':
      if (!kase.breakthrough.options.some((o) => o.id === action.optionId)) return s
      return { ...s, breakthrough: action.optionId }

    case 'continueToInterview':
      if (s.chapter !== 5 || !s.breakthrough) return s
      return { ...s, chapter: 6, view: 'chapter' }

    case 'toggleDisclosure': {
      if (s.interviewComplete || !kase.interview.options.some((o) => o.id === action.optionId)) return s
      const has = s.disclosures.includes(action.optionId)
      return {
        ...s,
        disclosures: has
          ? s.disclosures.filter((id) => id !== action.optionId)
          : [...s.disclosures, action.optionId],
      }
    }

    case 'beginInterview':
      if (s.chapter !== 6 || s.interviewComplete) return s
      return deliver({ ...s, interviewComplete: true }, 'interviewDone')

    case 'continueToReport':
      if (s.chapter !== 6 || !s.interviewComplete) return s
      return { ...s, chapter: 7, view: 'chapter' }

    case 'setWording':
      if (!kase.report.wordings.some((w) => w.id === action.wordingId)) return s
      return { ...s, wording: action.wordingId }

    case 'toggleLimitation': {
      if (!kase.report.limitations.some((l) => l.id === action.limitationId)) return s
      const has = s.limitations.includes(action.limitationId)
      return {
        ...s,
        limitations: has
          ? s.limitations.filter((id) => id !== action.limitationId)
          : [...s.limitations, action.limitationId],
      }
    }

    case 'fileReport':
      if (s.chapter !== 7 || !s.timelineLocked || !s.wording) return s
      return { ...s, ending: 'reportFiled' }

    case 'restart':
      return newGame(kase)
  }
}
