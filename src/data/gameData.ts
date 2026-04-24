import type { ToolType, StepType, HairStyle, HairColor, Customer, Order, Step, HairState, GameLevel } from '@/types/game'

export const TOOLS: Record<ToolType, { name: string; icon: string; description: string }> = {
  shampoo: { name: '洗发水', icon: '🧴', description: '用于清洗头发' },
  scissors: { name: '剪刀', icon: '✂️', description: '用于修剪头发' },
  comb: { name: '梳子', icon: '🪮', description: '用于梳理头发' },
  hairdryer: { name: '吹风机', icon: '💨', description: '用于吹干头发' },
  curler: { name: '卷发棒', icon: '🔄', description: '用于烫卷发' },
  straightener: { name: '直发器', icon: '➡️', description: '用于拉直头发' },
  dye: { name: '染发剂', icon: '🎨', description: '用于染发' },
  none: { name: '无', icon: '', description: '' }
}

export const STEP_TYPES: Record<StepType, { name: string; icon: string }> = {
  wash: { name: '洗发', icon: '💧' },
  cut: { name: '剪发', icon: '✂️' },
  dye: { name: '染发', icon: '🎨' },
  perm: { name: '烫发', icon: '🔄' },
  style: { name: '造型', icon: '✨' }
}

export const HAIR_STYLES: Record<HairStyle, { name: string; description: string }> = {
  long_straight: { name: '长直发', description: '优雅的长直发' },
  short_straight: { name: '短直发', description: '清爽的短直发' },
  long_wavy: { name: '长卷发', description: '浪漫的长卷发' },
  short_wavy: { name: '短卷发', description: '活泼的短卷发' },
  bob: { name: '波波头', description: '时尚的波波头' },
  ponytail: { name: '马尾辫', description: '活力的马尾辫' }
}

export const HAIR_COLORS: Record<HairColor, { name: string; color: string }> = {
  black: { name: '黑色', color: '#1a1a1a' },
  brown: { name: '棕色', color: '#8B4513' },
  blonde: { name: '金色', color: '#FFD700' },
  red: { name: '红色', color: '#DC143C' },
  blue: { name: '蓝色', color: '#1E90FF' },
  pink: { name: '粉色', color: '#FF69B4' }
}

const CUSTOMER_NAMES = ['小美', '小丽', '小红', '小娜', '小芳', '小娟', '小倩', '小雯', '小琳', '小欣']
const CUSTOMER_AVATARS = ['👩', '👩‍🦰', '👩‍🦱', '👩‍🦳', '👩‍🦲']

export function generateRandomHairState(): HairState {
  const styles: HairStyle[] = ['long_straight', 'short_straight', 'long_wavy', 'short_wavy', 'bob', 'ponytail']
  const colors: HairColor[] = ['black', 'brown', 'blonde', 'red', 'blue', 'pink']
  
  return {
    length: Math.random() * 100,
    style: styles[Math.floor(Math.random() * styles.length)],
    color: colors[Math.floor(Math.random() * colors.length)],
    isWet: false,
    isStyled: false
  }
}

export function generateOrder(level: number): Order {
  const steps: StepType[] = ['wash', 'cut', 'style']
  
  if (level >= 2) {
    steps.push('dye')
  }
  
  if (level >= 3) {
    steps.push('perm')
  }
  
  const stepObjects: Step[] = steps.map((type, index) => ({
    type,
    completed: false,
    requiredTool: getRequiredTool(type),
    description: getStepDescription(type, index)
  }))
  
  const targetHairState: HairState = {
    length: 50 + Math.random() * 30,
    style: getTargetStyle(level),
    color: getTargetColor(level),
    isWet: false,
    isStyled: true
  }
  
  const baseTime = 120
  const timeMultiplier = Math.max(0.7, 1 - (level - 1) * 0.1)
  
  return {
    id: `order_${Date.now()}_${Math.random()}`,
    steps: stepObjects,
    targetHairState,
    timeLimit: Math.floor(baseTime * timeMultiplier * (1 + steps.length * 0.2)),
    baseReward: 100 * level
  }
}

export function generateCustomer(order: Order, index: number): Customer {
  return {
    id: `customer_${Date.now()}_${index}`,
    name: CUSTOMER_NAMES[index % CUSTOMER_NAMES.length],
    avatar: CUSTOMER_AVATARS[index % CUSTOMER_AVATARS.length],
    order,
    currentHairState: generateRandomHairState(),
    satisfaction: 100
  }
}

export function getRequiredTool(stepType: StepType): ToolType {
  const toolMap: Record<StepType, ToolType> = {
    wash: 'shampoo',
    cut: 'scissors',
    dye: 'dye',
    perm: 'curler',
    style: 'comb'
  }
  return toolMap[stepType]
}

export function getStepDescription(type: StepType, index: number): string {
  const descriptions: Record<StepType, string[]> = {
    wash: ['先用洗发水清洗头发', '为顾客清洗头发'],
    cut: ['根据需求修剪头发长度', '为顾客修剪头发'],
    dye: ['为顾客染上新的发色', '进行染发操作'],
    perm: ['为顾客烫出想要的卷度', '进行烫发操作'],
    style: ['用梳子和吹风机完成最后的造型', '为顾客完成造型']
  }
  return descriptions[type][index % descriptions[type].length]
}

function getTargetStyle(level: number): HairStyle {
  const styles: HairStyle[] = ['long_straight', 'short_straight', 'long_wavy', 'short_wavy', 'bob', 'ponytail']
  const availableStyles = styles.slice(0, Math.min(2 + level, styles.length))
  return availableStyles[Math.floor(Math.random() * availableStyles.length)]
}

function getTargetColor(level: number): HairColor {
  const colors: HairColor[] = ['black', 'brown', 'blonde', 'red', 'blue', 'pink']
  const availableColors = colors.slice(0, Math.min(2 + level, colors.length))
  return availableColors[Math.floor(Math.random() * availableColors.length)]
}

export function getLevelConfig(level: number): GameLevel {
  return {
    level,
    customerCount: Math.min(2 + level, 5),
    timeMultiplier: Math.max(0.8, 1 - (level - 1) * 0.05),
    difficultyMultiplier: 1 + (level - 1) * 0.2
  }
}

export function calculateSatisfaction(timeRemaining: number, stepsCompleted: number, totalSteps: number, level: number): number {
  const timeFactor = Math.min(1, timeRemaining / 60)
  const stepFactor = stepsCompleted / totalSteps
  const levelFactor = 1 / (1 + (level - 1) * 0.1)
  
  const satisfaction = Math.floor((timeFactor * 0.3 + stepFactor * 0.6 + levelFactor * 0.1) * 100)
  return Math.max(0, Math.min(100, satisfaction))
}

export function calculateReward(baseReward: number, satisfaction: number, timeBonus: number): number {
  const satisfactionMultiplier = satisfaction / 100
  const timeMultiplier = 1 + (timeBonus / 100)
  return Math.floor(baseReward * satisfactionMultiplier * timeMultiplier)
}
