/** How a source stores or displays its timestamps. */
export type TimeZoneSetting = 'UTC' | 'UK_LOCAL'

export type SourceId = 'router' | 'watch' | 'laptop' | 'phone' | 'anpr'

export interface Source {
  id: SourceId
  label: string
  /** How the source is labelled when it is referenced as an exhibit. */
  exhibit: string
  /** Exhibit whose examination unlocks this source's events. Absent for external sources. */
  exhibitId?: string
  /** The zone the source really uses. The player has to work this out. */
  trueZone: TimeZoneSetting
}

export type ExhibitStatus = 'unexamined' | 'examined' | 'at-lab' | 'flagged'

/** A finding that replaces an exhibit's default when a scene flag is set. */
export interface FindingVariant {
  flag: SceneFlag | 'phoneWiped'
  finding: string
}

export interface Exhibit {
  id: string
  label: string
  description: string
  /** In-game minutes spent when the player examines it. */
  examineMinutes: number
  /** What the player learns on examination. */
  finding: string
  /** Degraded findings caused by how the exhibit was handled at the scene. */
  variants?: FindingVariant[]
}

export type ChapterId = 1 | 2 | 3 | 4 | 5 | 6 | 7

export interface Chapter {
  id: ChapterId
  title: string
  summary: string
}

export interface Message {
  id: string
  from: string
  text: string
}

/** How good a handling decision was, judged against real practice. */
export type Grade = 'good' | 'poor' | 'bad'

/** Something the player can set in motion with a choice. */
export type SceneFlag = 'phoneIsolated' | 'phoneOff' | 'laptopLocked' | 'routerLogLost' | 'notepadSpoiled'

export interface Choice {
  id: string
  label: string
  minutes: number
  grade: Grade
  /** What the player sees straight after choosing. */
  result: string
  /** Exhibit collected by this choice, if any. */
  collects?: string
  sets?: SceneFlag
  /** Why this was right or wrong, shown in the debrief. */
  debrief: string
}

export interface SceneItem {
  id: string
  name: string
  /** What the player sees on closer look, before choosing. */
  observation: string
  /** Hotspot position as a percentage of the room picture. */
  x: number
  y: number
  choices: Choice[]
}

export type AreaId = 'bedroom' | 'kitchen' | 'study' | 'hallway'

export interface Area {
  id: AreaId
  name: string
  description: string
  items: SceneItem[]
}

export interface TimelineEvent {
  id: string
  source: SourceId
  /** Timestamp exactly as the source shows it: ISO date and time, no zone. */
  shown: string
  label: string
}

/** How many questions the player may put to each person. */
export interface Lead {
  id: string
  text: string
  source: string
}

export interface Question {
  id: string
  text: string
  answer: string
  /** Lead the player must already hold before this question can be asked. */
  requires?: string
  /** Lead the answer gives the player. */
  gives?: string
}

export interface Person {
  id: string
  name: string
  role: string
  /** Where and how the conversation happens. */
  setting: string
  minutes: number
  opening: string
  questions: Question[]
}

export interface BreakthroughOption {
  id: string
  text: string
}

/** The deduction that turns analysis into a line of enquiry. */
export interface BreakthroughConfig {
  prompt: string
  options: BreakthroughOption[]
  /** The right option. */
  correct: string
  /** Exhibit that makes the right option supportable. */
  supportingExhibit?: string
  /** A scene failure that removes the supporting evidence even if the exhibit was examined. */
  supportingFlag?: SceneFlag | 'phoneWiped'
  feedbackCorrect: string
  feedbackWrong: string
  /** Shown when the right link was chosen without the evidence behind it. */
  feedbackUnsupported: string
}

/** What the bench should focus on once the exhibits arrive. */
export interface LabConfig {
  prompt: string
  /** Exhibits whose results carry the rest of the case. */
  keyExhibits: string[]
}

export interface DisclosureOption {
  id: string
  text: string
  /** Whether this is a sound thing to disclose before the interview. */
  sound: boolean
  feedback: string
}

/** What to disclose before a suspect interview. */
export interface InterviewConfig {
  prompt: string
  options: DisclosureOption[]
  /** How many sound disclosures make a strong interview. */
  soundToPass: number
}

export type WordingVerdict = 'tooStrong' | 'appropriate' | 'tooWeak'

export interface ReportWording {
  id: string
  text: string
  verdict: WordingVerdict
  feedback: string
}

export interface ReportLimitation {
  id: string
  text: string
  /** Only relevant when this flag is set; absent means always relevant. */
  whenFlag?: SceneFlag | 'phoneWiped'
  /** Whether a good report should acknowledge it when relevant. */
  shouldAcknowledge: boolean
  feedback: string
}

export interface ReportConfig {
  prompt: string
  wordings: ReportWording[]
  limitations: ReportLimitation[]
}

export interface CaseInfo {
  number: string
  title: string
  reference: string
  force: string
  /** In-game instant the case begins, UTC milliseconds. */
  startsAt: number
  labRequests: number
  inquestDays: number
}

/** The key story beats, as UTC milliseconds, that the engine watches for. */
export interface CaseTimes {
  /** When the first briefing message arrives. */
  callOut: number
  /** When the player arrives at the scene. */
  arriveAt: number
  /** When a remote erase is sent to any phone still online. */
  wipeAt: number
}

/**
 * Everything that makes up one case. A new case is a new module that implements
 * this shape; the engine and every screen read from the active module.
 */
export interface CaseModule {
  info: CaseInfo
  chapters: Chapter[]
  /** Every message in the case, delivered by id as the story moves on. */
  messages: Record<string, Message>
  times: CaseTimes
  /** Message ids already in the inbox when the case opens. */
  openingMessages: string[]
  areas: Area[]
  moveMinutes: number
  people: Person[]
  leads: Record<string, Lead>
  questionsEach: number
  sources: Source[]
  exhibits: Exhibit[]
  timelineEvents: TimelineEvent[]
  lab: LabConfig
  breakthrough: BreakthroughConfig
  interview: InterviewConfig
  report: ReportConfig
}
