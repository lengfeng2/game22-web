<template>
  <div class="tool-bar">
    <h4>🛠️ 工具箱</h4>
    <div class="tools-container">
      <div 
        v-for="(tool, key) in tools" 
        :key="key"
        class="tool-item"
        :class="{ 
          selected: selectedTool === key,
          disabled: key === 'none'
        }"
        @click="handleSelect(key)"
        :title="tool.description"
      >
        <div class="tool-icon">{{ tool.icon }}</div>
        <div class="tool-name">{{ tool.name }}</div>
        <div 
          v-if="isToolForCurrentStep(key)" 
          class="tool-hint"
        >
          当前需要
        </div>
      </div>
    </div>
    <div class="tool-info" v-if="selectedToolInfo">
      <h5>当前工具</h5>
      <div class="current-tool">
        <span class="icon">{{ selectedToolInfo.icon }}</span>
        <span class="name">{{ selectedToolInfo.name }}</span>
      </div>
      <p class="desc">{{ selectedToolInfo.description }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { ToolType } from '@/types/game'
import { useGameStore } from '@/stores/gameStore'

const props = defineProps<{
  selectedTool: ToolType
}>()

const emit = defineEmits<{
  (e: 'select-tool', tool: ToolType): void
}>()

const gameStore = useGameStore()
const tools = computed(() => {
  const allTools = { ...gameStore.TOOLS }
  delete (allTools as any).none
  return allTools
})

const selectedToolInfo = computed(() => {
  return props.selectedTool !== 'none' ? gameStore.TOOLS[props.selectedTool] : null
})

const handleSelect = (key: string) => {
  emit('select-tool', key as ToolType)
}

const isToolForCurrentStep = (toolKey: string): boolean => {
  if (!gameStore.currentStep) return false
  return gameStore.currentStep.requiredTool === toolKey
}
</script>

<style scoped>
.tool-bar {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  padding: 15px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  flex: 1;
  overflow-y: auto;
}

.tool-bar h4 {
  color: #e91e63;
  margin-bottom: 15px;
  font-size: 1rem;
}

.tools-container {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin-bottom: 15px;
}

.tool-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 15px 10px;
  background: #f5f5f5;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  border: 2px solid transparent;
}

.tool-item:hover {
  background: #fff8fa;
  transform: translateY(-2px);
}

.tool-item.selected {
  background: linear-gradient(135deg, #fce4ec 0%, #f8bbd9 100%);
  border-color: #e91e63;
  box-shadow: 0 4px 15px rgba(233, 30, 99, 0.3);
}

.tool-item.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.tool-icon {
  font-size: 2rem;
  margin-bottom: 8px;
}

.tool-name {
  font-size: 0.85rem;
  color: #333;
  font-weight: 600;
}

.tool-hint {
  position: absolute;
  top: -8px;
  right: -8px;
  background: #4caf50;
  color: white;
  font-size: 0.7rem;
  padding: 4px 8px;
  border-radius: 10px;
  animation: bounce 1s infinite;
}

@keyframes bounce {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

.tool-info {
  background: #fff8fa;
  border-radius: 10px;
  padding: 12px;
}

.tool-info h5 {
  color: #e91e63;
  margin-bottom: 10px;
  font-size: 0.9rem;
}

.current-tool {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.current-tool .icon {
  font-size: 1.5rem;
}

.current-tool .name {
  font-weight: bold;
  color: #333;
}

.desc {
  font-size: 0.85rem;
  color: #666;
  line-height: 1.4;
}
</style>
