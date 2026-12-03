import type { CaseModule } from '../types'
import { case002 } from './case002'

/**
 * The case currently loaded. To add a case, implement `CaseModule` and import
 * it here. The engine and every screen read from this module, not from the
 * individual data files.
 */
export const activeCase: CaseModule = case002
