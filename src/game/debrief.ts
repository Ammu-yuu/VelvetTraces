import type { GameState } from './engine'
import type { CaseModule, Grade } from './types'

export interface DebriefLine {
  title: string
  score: number
  max: number
  detail: string
}

export interface DecisionReview {
  item: string
  choice: string | null
  grade: Grade | null
  debrief: string
}

export type BreakthroughResult = 'correct' | 'correctUnsupported' | 'wrong' | 'none'

export interface Debrief {
  lines: DebriefLine[]
  decisions: DecisionReview[]
  score: number
  max: number
  rating: string
  outcome: string
}

const points: Record<Grade, number> = { good: 2, poor: 1, bad: 0 }

/** True when the right exhibit was examined and nothing at the scene destroyed it. */
export function breakthroughSupported(kase: CaseModule, s: GameState): boolean {
  const { supportingExhibit, supportingFlag } = kase.breakthrough
  if (!supportingExhibit) return true
  const status = s.status[supportingExhibit]
  const examined = status === 'examined' || status === 'flagged'
  const lost = supportingFlag ? Boolean(s.flags[supportingFlag]) : false
  return examined && !lost
}

export function breakthroughResult(kase: CaseModule, s: GameState): BreakthroughResult {
  if (!s.breakthrough) return 'none'
  if (s.breakthrough !== kase.breakthrough.correct) return 'wrong'
  return breakthroughSupported(kase, s) ? 'correct' : 'correctUnsupported'
}

function clamp(value: number, max: number): number {
  return Math.max(0, Math.min(max, value))
}

export function debrief(kase: CaseModule, s: GameState): Debrief {
  const items = kase.areas.flatMap((a) => a.items)

  // Scene handling: every item where the player made a choice is graded.
  const decisions: DecisionReview[] = items.map((item) => {
    const choiceId = s.decisions[item.id]
    const choice = item.choices.find((c) => c.id === choiceId)
    return choice
      ? { item: item.name, choice: choice.label, grade: choice.grade, debrief: choice.debrief }
      : { item: item.name, choice: null, grade: null, debrief: 'You left it where it was and moved on.' }
  })
  const sceneScore = decisions.reduce((sum, d) => sum + (d.grade ? points[d.grade] : 0), 0)
  const sceneMax = items.length * 2

  // Lab: the six results the rest of the case depends on.
  const examined = kase.lab.keyExhibits.filter(
    (id) => s.status[id] === 'examined' || s.status[id] === 'flagged',
  )
  const missedExhibits = kase.lab.keyExhibits.filter((id) => !examined.includes(id))
  const labScore = examined.length * 2
  const labMax = kase.lab.keyExhibits.length * 2
  const missedLabels = missedExhibits.map((id) => kase.exhibits.find((e) => e.id === id)?.label ?? id)
  const labDetail = missedLabels.length
    ? `Unexamined: ${missedLabels.join(', ')}.`
    : 'Every key exhibit was examined.'

  // Breakthrough.
  const result = breakthroughResult(kase, s)
  const breakthroughScore = result === 'correct' ? 2 : result === 'correctUnsupported' ? 1 : 0
  const breakthroughDetail: Record<BreakthroughResult, string> = {
    correct: 'You identified Vell and the router log supported it.',
    correctUnsupported: 'You identified Vell, but the evidence that would support it was lost.',
    wrong: 'You pursued the wrong line of enquiry.',
    none: 'You never committed to a line of enquiry.',
  }

  // Interview: sound disclosures earn credit; unsound ones cost the same again.
  const sound = kase.interview.options.filter((o) => o.sound && s.disclosures.includes(o.id))
  const unsound = kase.interview.options.filter((o) => !o.sound && s.disclosures.includes(o.id))
  const soundMax = kase.interview.options.filter((o) => o.sound).length * 2
  const interviewScore = clamp(sound.length * 2 - unsound.length * 2, soundMax)
  const interviewDetail = s.interviewComplete
    ? `${sound.length} sound disclosure${sound.length === 1 ? '' : 's'}${
        unsound.length ? `, ${unsound.length} that should not have been made` : ''
      }.`
    : 'You did not complete the interview.'

  // Report: the finding and the limitations that actually apply.
  const selectedWording = kase.report.wordings.find((w) => w.id === s.wording)
  const wordingScore = selectedWording?.verdict === 'appropriate' ? 2 : 0
  const applicable = kase.report.limitations.filter((l) => !l.whenFlag || s.flags[l.whenFlag])
  const goodLimitations = applicable.filter(
    (l) => l.shouldAcknowledge && s.limitations.includes(l.id),
  ).length
  const badLimitations = kase.report.limitations.filter(
    (l) => (!applicable.includes(l) || !l.shouldAcknowledge) && s.limitations.includes(l.id),
  ).length
  const limitationsMax = applicable.filter((l) => l.shouldAcknowledge).length
  const limitationsScore = clamp(goodLimitations - badLimitations, limitationsMax)
  const reportDetail = selectedWording
    ? `You signed the finding: “${selectedWording.text}” ${selectedWording.feedback} ${goodLimitations} of ${limitationsMax} applicable limitations acknowledged${badLimitations ? ', plus limitations that do not apply' : ''}.`
    : 'You filed no finding.'

  const lines: DebriefLine[] = [
    {
      title: 'Scene handling',
      score: sceneScore,
      max: sceneMax,
      detail: 'Every choice was judged against real practice, not the outcome.',
    },
    { title: 'Laboratory', score: labScore, max: labMax, detail: labDetail },
    { title: 'Breakthrough', score: breakthroughScore, max: 2, detail: breakthroughDetail[result] },
    { title: 'Interview', score: interviewScore, max: soundMax, detail: interviewDetail },
    {
      title: 'Report',
      score: wordingScore + limitationsScore,
      max: 2 + limitationsMax,
      detail: reportDetail,
    },
  ]

  const score = lines.reduce((sum, line) => sum + line.score, 0)
  const max = lines.reduce((sum, line) => sum + line.max, 0)
  const ratio = max ? score / max : 0
  const rating =
    ratio >= 0.9
      ? 'Exemplary'
      : ratio >= 0.75
        ? 'Strong'
        : ratio >= 0.55
          ? 'Competent'
          : ratio >= 0.35
            ? 'Weak'
            : 'Poor'

  const outcome =
    result === 'wrong'
      ? 'The file names the wrong man. The CPS does not proceed against Vell, and the family is left without answers, however careful the rest of the work was.'
      : result === 'correctUnsupported'
        ? 'The file names the right man, but the evidence that puts him in the flat is missing. The CPS asks for more, and the case stalls.'
        : ratio >= 0.75
          ? 'Your file holds. The CPS charges Vell with perverting the course of justice and manslaughter. The defence attacks the margins, but the timeline and the continuity survive.'
          : ratio >= 0.55
            ? 'The CPS charges Vell with perverting the course of justice. The defence finds gaps, and the core of the case survives by a narrow margin.'
            : ratio >= 0.35
              ? 'The CPS charges Vell, but the evidential gaps are serious. The defence will argue the scene was contaminated and the timeline unreliable.'
              : 'The case collapses. The coroner records an open conclusion, Vell resigns, and the family is left without answers.'

  return { lines, decisions, score, max, rating, outcome }
}
