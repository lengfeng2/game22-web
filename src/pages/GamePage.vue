<template>
  <div class="game-page">
    <div class="game-header">
      <div class="header-left">
        <span class="level-badge">第 {{ gameStore.currentLevel }} 关</span>
        <span class="score-badge">💰 {{ gameStore.totalScore }}</span>
      </div>
      <div class="header-center">
        <div class="timer" :class="{ warning: gameStore.timeRemaining < 30 }">
          ⏱️ {{ formatTime(gameStore.timeRemaining) }}
        </div>
      </div>
      <div class="header-right">
        <span class="customer-badge">
          👩 顾客 {{ gameStore.currentCustomerIndex + 1 }}/{{ gameStore.customers.length }}
        </span>
        <button class="pause-btn" @click="togglePause">
          {{ gameStore.isPaused ? '▶️' : '⏸️' }}
        </button>
      </div>
    </div>

    <div class="game-content">
      <div class="left-panel">
        <CustomerInfo v-if="gameStore.currentCustomer" :customer="gameStore.currentCustomer" />
        <StepsProgress 
          :steps="gameStore.currentCustomer?.order.steps || []"
          :current-index="gameStore.currentStepIndex"
        />
        <TargetPreview 
          v-if="gameStore.targetHairState"
          :target="gameStore.targetHairState"
        />
      </div>

      <div class="center-panel">
        <WorkArea 
          :hair-state="gameStore.currentHairState"
          :selected-tool="gameStore.selectedTool"
          :current-step="gameStore.currentStep"
          :can-complete="gameStore.canCompleteCurrentStep()"
          @perform-action="handlePerformAction"
        />
      </div>

      <div class="right-panel">
        <ToolBar 
          :selected-tool="gameStore.selectedTool"
          @select-tool="gameStore.selectTool"
        />
      </div>
    </div>

    <div class="pause-overlay" v-if="gameStore.isPaused">
      <div class="pause-modal">
        <h2>⏸️ 游戏暂停</h2>
        <button class="resume-btn" @click="togglePause">▶️ 继续游戏</button>
        <button class="quit-btn" @click="handleQuit">🚪 退出游戏</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useGameStore } from '@/stores/gameStore'
import CustomerInfo from '@/components/CustomerInfo.vue'
import StepsProgress from '@/components/StepsProgress.vue'
import TargetPreview from '@/components/TargetPreview.vue'
import WorkArea from '@/components/WorkArea.vue'
import ToolBar from '@/components/ToolBar.vue'

const gameStore = useGameStore()
const timerInterval = ref<number | null>(null)

const emit = defineEmits<{
  (e: 'game-over'): void
}>()

const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

const togglePause = () => {
  if (gameStore.isPaused) {
    gameStore.resumeGame()
  } else {
    gameStore.pauseGame()
  }
}

const handlePerformAction = () => {
  if (!gameStore.currentStep) return
  
  const success = gameStore.performAction(gameStore.currentStep.type)
  
  if (success) {
    checkAllStepsCompleted()
  }
}

const checkAllStepsCompleted = () => {
  if (!gameStore.currentCustomer) return
  
  const allCompleted = gameStore.currentCustomer.order.steps.every(step => step.completed)
  if (allCompleted) {
    gameStore.finishCurrentCustomer()
    
    if (gameStore.currentCustomerIndex >= gameStore.customers.length) {
      emit('game-over')
    }
  }
}

const handleQuit = () => {
  emit('game-over')
}

const startTimer = () => {
  if (timerInterval.value) {
    clearInterval(timerInterval.value)
  }
  timerInterval.value = window.setInterval(() => {
    gameStore.updateTime()
  }, 1000)
}

const stopTimer = () => {
  if (timerInterval.value) {
    clearInterval(timerInterval.value)
    timerInterval.value = null
  }
}

onMounted(() => {
  startTimer()
})

onUnmounted(() => {
  stopTimer()
})
</script>

<style scoped>
.game-page {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #fce4ec 0%, #f8bbd9 100%);
}

.game-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 30px;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.header-left,
.header-right {
  display: flex;
  gap: 15px;
  align-items: center;
}

.level-badge,
.score-badge,
.customer-badge {
  padding: 8px 16px;
  background: linear-gradient(135deg, #e91e63 0%, #f06292 100%);
  color: white;
  border-radius: 20px;
  font-weight: bold;
}

.timer {
  font-size: 1.5rem;
  font-weight: bold;
  color: #333;
  padding: 10px 25px;
  background: #fff;
  border-radius: 25px;
  border: 3px solid #e91e63;
  transition: all 0.3s ease;
}

.timer.warning {
  color: #f44336;
  border-color: #f44336;
  animation: pulse 1s infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}

.pause-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  background: #e91e63;
  color: white;
  font-size: 1.2rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.pause-btn:hover {
  transform: scale(1.1);
}

.game-content {
  flex: 1;
  display: flex;
  padding: 20px;
  gap: 20px;
  overflow: hidden;
}

.left-panel,
.right-panel {
  width: 250px;
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.center-panel {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pause-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.pause-modal {
  background: white;
  padding: 40px;
  border-radius: 20px;
  text-align: center;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
}

.pause-modal h2 {
  margin-bottom: 30px;
  color: #e91e63;
}

.resume-btn,
.quit-btn {
  display: block;
  width: 100%;
  padding: 15px 40px;
  margin-bottom: 15px;
  border: none;
  border-radius: 25px;
  font-size: 1.1rem;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
}

.resume-btn {
  background: linear-gradient(135deg, #e91e63 0%, #f06292 100%);
  color: white;
}

.resume-btn:hover {
  transform: translateY(-2px);
}

.quit-btn {
  background: #f5f5f5;
  color: #666;
}

.quit-btn:hover {
  background: #eee;
}
</style>
