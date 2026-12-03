import { useEffect, useState } from 'react'
import { activeCase } from './case'
import {
  hydrate,
  newGame,
  reduce,
  type Action,
  type GameState,
  type View,
} from './engine'
import type { AreaId, SourceId, TimeZoneSetting } from './types'

export type { Ending, GameState, View } from './engine'

const SAVE_KEY = `velvet-traces:case${activeCase.info.number}:v2`

/** Add ?dev to the URL to open every chapter and tool while building. */
export const devMode = new URLSearchParams(location.search).has('dev')

function readSave(): GameState {
  try {
    const saved = localStorage.getItem(SAVE_KEY)
    if (saved) return hydrate(activeCase, JSON.parse(saved))
  } catch {
    // A missing or corrupt save starts a new game.
  }
  return newGame(activeCase)
}

export function useGame() {
  const [state, setState] = useState<GameState>(readSave)

  useEffect(() => {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state))
    } catch {
      // Saving is best effort; the game still works without it.
    }
  }, [state])

  const dispatch = (action: Action) => setState((s) => reduce(activeCase, s, action, { devMode }))

  return {
    state,
    open: (view: View) => dispatch({ type: 'open', view }),
    answerBriefing: (unexplained: boolean) => dispatch({ type: 'answerBriefing', unexplained }),
    travelToScene: () => dispatch({ type: 'travelToScene' }),
    moveTo: (area: AreaId) => dispatch({ type: 'moveTo', area }),
    decide: (itemId: string, choiceId: string) => dispatch({ type: 'decide', itemId, choiceId }),
    leaveScene: () => dispatch({ type: 'leaveScene' }),
    ask: (personId: string, questionId: string) => dispatch({ type: 'ask', personId, questionId }),
    finishAccounts: () => dispatch({ type: 'finishAccounts' }),
    examine: (id: string) => dispatch({ type: 'examine', id }),
    toggleFlag: (id: string) => dispatch({ type: 'toggleFlag', id }),
    setNotes: (notes: string) => dispatch({ type: 'setNotes', notes }),
    setZone: (source: SourceId, zone: TimeZoneSetting) => dispatch({ type: 'setZone', source, zone }),
    lockTimeline: () => dispatch({ type: 'lockTimeline' }),
    fileLab: () => dispatch({ type: 'fileLab' }),
    chooseBreakthrough: (optionId: string) => dispatch({ type: 'chooseBreakthrough', optionId }),
    continueToInterview: () => dispatch({ type: 'continueToInterview' }),
    toggleDisclosure: (optionId: string) => dispatch({ type: 'toggleDisclosure', optionId }),
    beginInterview: () => dispatch({ type: 'beginInterview' }),
    continueToReport: () => dispatch({ type: 'continueToReport' }),
    setWording: (wordingId: string) => dispatch({ type: 'setWording', wordingId }),
    toggleLimitation: (limitationId: string) => dispatch({ type: 'toggleLimitation', limitationId }),
    fileReport: () => dispatch({ type: 'fileReport' }),
    restart: () => dispatch({ type: 'restart' }),
  }
}

export type Game = ReturnType<typeof useGame>
