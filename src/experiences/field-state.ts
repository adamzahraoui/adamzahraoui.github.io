import { createContext, useContext } from 'react'
import type { RefObject } from 'react'

export type CorePhase = 'idle' | 'listening' | 'processing' | 'responding'
export type FieldSignals = { core: CorePhase; category: number; angle: number; list: boolean }
export const FieldContext = createContext<RefObject<FieldSignals> | null>(null)
export const useFieldSignals = () => useContext(FieldContext)
