<template>
  <div class="app-container">
    <StartPage v-if="gameState === 'start'" @start-game="startGame" />
    <GamePage v-if="gameState === 'playing'" @game-over="handleGameOver" />
    <ResultPage v-if="gameState === 'result'" @restart="restartGame" @next-level="handleNextLevel" :score="finalScore" :level="finalLevel - 1" :satisfaction="averageSatisfaction" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import StartPage from './pages/StartPage.vue'
import GamePage from './pages/GamePage.vue'
import ResultPage from './pages/ResultPage.vue'
import { useGameStore } from './stores/gameStore'

type GameState = 'start' | 'playing' | 'result'

const gameState = ref<GameState>('start')
const gameStore = useGameStore()

const finalScore = computed(() => gameStore.totalScore)
const finalLevel = computed(() => gameStore.currentLevel)
const averageSatisfaction = computed(() => {
  if (gameStore.customersServed === 0) return 0
  return Math.floor(gameStore.totalSatisfaction / gameStore.customersServed)
})

const startGame = () => {
  gameStore.resetGame()
  gameStore.startNewLevel()
  gameState.value = 'playing'
}

const handleGameOver = () => {
  gameState.value = 'result'
}

const restartGame = () => {
  gameStore.resetGame()
  gameState.value = 'start'
}

const handleNextLevel = () => {
  gameStore.startNewLevel()
  gameState.value = 'playing'
}
</script>

<style scoped>
.app-container {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #fce4ec 0%, #f8bbd9 100%);
}
</style>
