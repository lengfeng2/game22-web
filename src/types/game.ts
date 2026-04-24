export type ToolType = 'shampoo' | 'scissors' | 'comb' | 'hairdryer' | 'curler' | 'straightener' | 'dye' | 'none'

export type StepType = 'wash' | 'cut' | 'dye' | 'perm' | 'style'

export type HairStyle = 'long_straight' | 'short_straight' | 'long_wavy' | 'short_wavy' | 'bob' | 'ponytail'

export type HairColor = 'black' | 'brown' | 'blonde' | 'red' | 'blue' | 'pink'

export interface Customer {
  id: string
  name: string
  avatar: string
  order: Order
  currentHairState: HairState
  satisfaction: number
}

export interface Order {
  id: string
  steps: Step[]
  targetHairState: HairState
  timeLimit: number
  baseReward: number
}

export interface Step {
  type: StepType
  completed: boolean
  requiredTool: ToolType
  description: string
}

export interface HairState {
  length: number
  style: HairStyle
  color: HairColor
  isWet: boolean
  isStyled: boolean
}

export interface GameLevel {
  level: number
  customerCount: number
  timeMultiplier: number
  difficultyMultiplier: number
}

export interface GameState {
  currentLevel: number
  totalScore: number
  totalSatisfaction: number
  currentCustomer: Customer | null
  currentStepIndex: number
  timeRemaining: number
  isPlaying: boolean
  isPaused: boolean
  completedLevels: number
  customersServed: number
}
