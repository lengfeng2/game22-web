import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Customer, ToolType, HairState, StepType, Order } from '@/types/game'
import { generateOrder, generateCustomer, getLevelConfig, calculateSatisfaction, calculateReward, TOOLS, STEP_TYPES, HAIR_STYLES, HAIR_COLORS } from '@/data/gameData'

export const useGameStore = defineStore('game', () => {
  const currentLevel = ref(1)
  const totalScore = ref(0)
  const totalSatisfaction = ref(0)
  const currentCustomerIndex = ref(0)
  const timeRemaining = ref(0)
  const isPlaying = ref(false)
  const isPaused = ref(false)
  const completedLevels = ref(0)
  const customersServed = ref(0)
  const isLevelCompleted = ref(false)
  
  const currentCustomer = ref<Customer | null>(null)
  const currentStepIndex = ref(0)
  const selectedTool = ref<ToolType>('none')
  const customers = ref<Customer[]>([])
  const levelStartTime = ref(0)
  const currentOrder = ref<Order | null>(null)

  const currentStep = computed(() => {
    if (!currentCustomer.value || currentStepIndex.value >= currentCustomer.value.order.steps.length) {
      return null
    }
    return currentCustomer.value.order.steps[currentStepIndex.value]
  })

  const completedSteps = computed(() => {
    if (!currentCustomer.value) return 0
    return currentCustomer.value.order.steps.filter(step => step.completed).length
  })

  const totalSteps = computed(() => {
    if (!currentCustomer.value) return 0
    return currentCustomer.value.order.steps.length
  })

  const targetHairState = computed(() => {
    return currentCustomer.value?.order.targetHairState || null
  })

  const currentHairState = computed(() => {
    return currentCustomer.value?.currentHairState || null
  })

  const timeElapsed = computed(() => {
    return currentOrder.value ? currentOrder.value.timeLimit - timeRemaining.value : 0
  })

  const canCompleteCurrentStep = computed(() => {
    if (!currentStep.value) return false
    return selectedTool.value === currentStep.value.requiredTool
  })

  function resetGame() {
    currentLevel.value = 1
    totalScore.value = 0
    totalSatisfaction.value = 0
    currentCustomerIndex.value = 0
    timeRemaining.value = 0
    isPlaying.value = false
    isPaused.value = false
    completedLevels.value = 0
    customersServed.value = 0
    isLevelCompleted.value = false
    currentCustomer.value = null
    currentStepIndex.value = 0
    selectedTool.value = 'none'
    customers.value = []
    levelStartTime.value = 0
    currentOrder.value = null
  }

  function startNewLevel() {
    const levelConfig = getLevelConfig(currentLevel.value)
    customers.value = []
    currentCustomerIndex.value = 0
    isLevelCompleted.value = false
    
    for (let i = 0; i < levelConfig.customerCount; i++) {
      const order = generateOrder(currentLevel.value)
      const customer = generateCustomer(order, i)
      customers.value.push(customer)
    }
    
    selectCustomer(0)
    isPlaying.value = true
    isPaused.value = false
    levelStartTime.value = Date.now()
  }

  function selectCustomer(index: number) {
    if (index >= 0 && index < customers.value.length) {
      currentCustomerIndex.value = index
      currentCustomer.value = customers.value[index]
      currentOrder.value = currentCustomer.value.order
      timeRemaining.value = currentOrder.value.timeLimit
      currentStepIndex.value = 0
      selectedTool.value = 'none'
    }
  }

  function selectTool(tool: ToolType) {
    selectedTool.value = tool
  }

  function performAction(stepType: StepType): boolean {
    if (!currentCustomer.value || !currentStep.value) return false
    
    const requiredTool = currentStep.value.requiredTool
    
    if (selectedTool.value !== requiredTool) {
      return false
    }
    
    currentCustomer.value.order.steps[currentStepIndex.value].completed = true
    
    applyHairChange(stepType)
    
    const allCompleted = currentCustomer.value.order.steps.every(step => step.completed)
    
    if (allCompleted) {
      selectedTool.value = 'none'
      setTimeout(() => {
        finishCurrentCustomer()
      }, 500)
    } else {
      if (currentStepIndex.value < currentCustomer.value.order.steps.length - 1) {
        currentStepIndex.value++
        selectedTool.value = 'none'
      }
    }
    
    return true
  }

  function applyHairChange(stepType: StepType) {
    if (!currentCustomer.value) return
    
    const target = currentCustomer.value.order.targetHairState
    const current = currentCustomer.value.currentHairState
    
    switch (stepType) {
      case 'wash':
        current.isWet = true
        break
      case 'cut':
        current.length = target.length
        break
      case 'dye':
        current.color = target.color
        break
      case 'perm':
        current.style = target.style
        break
      case 'style':
        current.isWet = false
        current.isStyled = true
        current.style = target.style
        break
    }
  }

  function updateTime() {
    if (!isPlaying.value || isPaused.value) return
    
    if (timeRemaining.value > 0) {
      timeRemaining.value--
    } else {
      if (currentCustomer.value) {
        currentCustomer.value.satisfaction = Math.max(0, currentCustomer.value.satisfaction - 10)
      }
      finishCurrentCustomer()
    }
  }

  function finishCurrentCustomer() {
    if (!currentCustomer.value || !currentOrder.value) return
    
    const satisfaction = calculateSatisfaction(
      timeRemaining.value,
      completedSteps.value,
      totalSteps.value,
      currentLevel.value
    )
    
    currentCustomer.value.satisfaction = satisfaction
    totalSatisfaction.value += satisfaction
    
    const timeBonus = Math.floor(timeRemaining.value / 10) * 10
    const reward = calculateReward(
      currentOrder.value.baseReward,
      satisfaction,
      timeBonus
    )
    
    totalScore.value += reward
    customersServed.value++
    
    if (currentCustomerIndex.value < customers.value.length - 1) {
      selectCustomer(currentCustomerIndex.value + 1)
    } else {
      finishLevel()
    }
  }

  function finishLevel() {
    isPlaying.value = false
    isLevelCompleted.value = true
    completedLevels.value++
    currentLevel.value++
  }

  function checkStepComplete(stepType: StepType): boolean {
    if (!currentCustomer.value) return false
    
    const step = currentCustomer.value.order.steps.find(s => s.type === stepType)
    return step?.completed || false
  }

  function pauseGame() {
    isPaused.value = true
  }

  function resumeGame() {
    isPaused.value = false
  }

  return {
    currentLevel,
    totalScore,
    totalSatisfaction,
    currentCustomerIndex,
    timeRemaining,
    isPlaying,
    isPaused,
    isLevelCompleted,
    completedLevels,
    customersServed,
    currentCustomer,
    currentStepIndex,
    selectedTool,
    customers,
    levelStartTime,
    currentOrder,
    currentStep,
    completedSteps,
    totalSteps,
    targetHairState,
    currentHairState,
    timeElapsed,
    resetGame,
    startNewLevel,
    selectCustomer,
    selectTool,
    performAction,
    updateTime,
    finishCurrentCustomer,
    finishLevel,
    checkStepComplete,
    canCompleteCurrentStep,
    pauseGame,
    resumeGame,
    TOOLS,
    STEP_TYPES,
    HAIR_STYLES,
    HAIR_COLORS
  }
})
