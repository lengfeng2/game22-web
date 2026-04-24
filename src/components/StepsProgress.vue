<template>
  <div class="steps-progress">
    <h4>📝 操作步骤</h4>
    <div class="steps-container">
      <div 
        v-for="(step, index) in steps" 
        :key="index"
        class="step-item"
        :class="{
          'completed': step.completed,
          'current': index === currentIndex && !step.completed,
          'pending': index > currentIndex && !step.completed
        }"
      >
        <div class="step-icon">
          <span v-if="step.completed">✅</span>
          <span v-else-if="index === currentIndex">👆</span>
          <span v-else>{{ index + 1 }}</span>
        </div>
        <div class="step-content">
          <div class="step-title">{{ stepTypes[step.type]?.name || step.type }}</div>
          <div class="step-desc">{{ step.description }}</div>
          <div class="step-tool">
            <span class="tool-icon">{{ tools[step.requiredTool]?.icon }}</span>
            <span class="tool-name">需要: {{ tools[step.requiredTool]?.name }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Step } from '@/types/game'
import { useGameStore } from '@/stores/gameStore'

defineProps<{
  steps: Step[]
  currentIndex: number
}>()

const gameStore = useGameStore()
const stepTypes = gameStore.STEP_TYPES
const tools = gameStore.TOOLS
</script>

<style scoped>
.steps-progress {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  padding: 15px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  max-height: 350px;
  overflow-y: auto;
}

.steps-progress h4 {
  color: #e91e63;
  margin-bottom: 15px;
  font-size: 1rem;
}

.steps-container {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.step-item {
  display: flex;
  gap: 12px;
  padding: 12px;
  border-radius: 10px;
  transition: all 0.3s ease;
  position: relative;
}

.step-item.pending {
  background: #f5f5f5;
  opacity: 0.6;
}

.step-item.current {
  background: linear-gradient(135deg, #fff8fa 0%, #fce4ec 100%);
  border: 2px solid #e91e63;
  animation: glow 2s infinite;
}

@keyframes glow {
  0%, 100% { box-shadow: 0 0 5px rgba(233, 30, 99, 0.3); }
  50% { box-shadow: 0 0 15px rgba(233, 30, 99, 0.5); }
}

.step-item.completed {
  background: #e8f5e9;
  border-left: 4px solid #4caf50;
}

.step-icon {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  flex-shrink: 0;
}

.step-item.pending .step-icon {
  background: #e0e0e0;
  color: #999;
}

.step-item.current .step-icon {
  background: #e91e63;
  color: white;
}

.step-item.completed .step-icon {
  background: #4caf50;
  color: white;
}

.step-content {
  flex: 1;
  min-width: 0;
}

.step-title {
  font-weight: bold;
  color: #333;
  margin-bottom: 4px;
}

.step-desc {
  font-size: 0.85rem;
  color: #666;
  margin-bottom: 6px;
}

.step-tool {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 0.8rem;
  color: #888;
}

.tool-icon {
  font-size: 1rem;
}
</style>
