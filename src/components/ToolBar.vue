<template>
  <div class="tool-bar">
    <h4>🛠️ 工具箱</h4>
    <p class="tool-hint">点击选择，或拖拽到头发区域</p>
    
    <div class="tools-container">
      <div 
        v-for="(tool, key) in tools" 
        :key="key"
        class="tool-item"
        :class="{ 
          selected: selectedTool === key,
          'for-current-step': isToolForCurrentStep(key)
        }"
        draggable="true"
        @dragstart="handleDragStart($event, key)"
        @dragend="handleDragEnd"
        @click="handleSelect(key)"
        :title="tool.description"
      >
        <div class="tool-icon-wrapper">
          <span class="tool-icon">{{ tool.icon }}</span>
          <div v-if="isToolForCurrentStep(key)" class="required-badge">
            <span class="badge-text">需要</span>
          </div>
        </div>
        <div class="tool-name">{{ tool.name }}</div>
        <div class="tool-desc">{{ tool.description }}</div>
      </div>
    </div>
    
    <div class="tool-info" v-if="selectedToolInfo">
      <h5>当前选中</h5>
      <div class="current-tool-display">
        <span class="current-icon">{{ selectedToolInfo.icon }}</span>
        <div class="current-info">
          <span class="current-name">{{ selectedToolInfo.name }}</span>
          <span class="current-desc">{{ selectedToolInfo.description }}</span>
        </div>
      </div>
    </div>
    
    <div class="drag-tip" v-if="!selectedToolInfo">
      <span class="tip-icon">💡</span>
      <span class="tip-text">选择正确的工具完成当前步骤</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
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

const isDragging = ref(false)
const draggedTool = ref<ToolType | null>(null)

const isToolForCurrentStep = (toolKey: string): boolean => {
  if (!gameStore.currentStep) return false
  return gameStore.currentStep.requiredTool === toolKey
}

const handleSelect = (key: string) => {
  emit('select-tool', key as ToolType)
}

const handleDragStart = (e: DragEvent, toolKey: string) => {
  if (!e.dataTransfer) return
  
  e.dataTransfer.effectAllowed = 'move'
  e.dataTransfer.setData('toolType', toolKey)
  e.dataTransfer.setData('text/plain', toolKey)
  
  draggedTool.value = toolKey as ToolType
  isDragging.value = true
  
  const target = e.target as HTMLElement
  if (target) {
    target.style.opacity = '0.5'
  }
}

const handleDragEnd = (e: DragEvent) => {
  const target = e.target as HTMLElement
  if (target) {
    target.style.opacity = '1'
  }
  
  isDragging.value = false
  draggedTool.value = null
}
</script>

<style scoped>
.tool-bar {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  padding: 15px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
  flex: 1;
  overflow-y: auto;
  max-height: 100%;
}

.tool-bar h4 {
  color: #e91e63;
  margin-bottom: 5px;
  font-size: 1rem;
}

.tool-hint {
  font-size: 0.8rem;
  color: #888;
  margin-bottom: 15px;
  text-align: center;
}

.tools-container {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 15px;
}

.tool-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px 8px;
  background: linear-gradient(180deg, #fafafa 0%, #f5f5f5 100%);
  border-radius: 12px;
  cursor: grab;
  transition: all 0.3s ease;
  position: relative;
  border: 2px solid transparent;
  user-select: none;
}

.tool-item:hover {
  background: linear-gradient(180deg, #fff5f7 0%, #ffe8ef 100%);
  transform: translateY(-3px);
  box-shadow: 0 6px 15px rgba(233, 30, 99, 0.15);
}

.tool-item:active {
  cursor: grabbing;
}

.tool-item.selected {
  background: linear-gradient(180deg, #fff0f3 0%, #ffe0e8 100%);
  border-color: #e91e63;
  box-shadow: 0 4px 15px rgba(233, 30, 99, 0.25);
}

.tool-item.selected::after {
  content: '✓';
  position: absolute;
  top: 5px;
  right: 5px;
  width: 20px;
  height: 20px;
  background: #e91e63;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.7rem;
  font-weight: bold;
}

.tool-item.for-current-step {
  border-color: #4caf50;
  animation: glow-green 2s infinite;
}

@keyframes glow-green {
  0%, 100% { box-shadow: 0 0 5px rgba(76, 175, 80, 0.3); }
  50% { box-shadow: 0 0 15px rgba(76, 175, 80, 0.5); }
}

.tool-icon-wrapper {
  position: relative;
  margin-bottom: 8px;
}

.tool-icon {
  font-size: 2.2rem;
  display: block;
  transition: transform 0.3s ease;
}

.tool-item:hover .tool-icon {
  transform: scale(1.1);
}

.required-badge {
  position: absolute;
  top: -8px;
  right: -12px;
  background: linear-gradient(135deg, #4caf50 0%, #45a049 100%);
  color: white;
  padding: 3px 8px;
  border-radius: 10px;
  font-size: 0.7rem;
  font-weight: bold;
  box-shadow: 0 2px 5px rgba(76, 175, 80, 0.3);
  animation: bounce 1s infinite;
}

@keyframes bounce {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

.badge-text {
  white-space: nowrap;
}

.tool-name {
  font-size: 0.85rem;
  color: #333;
  font-weight: 600;
  margin-bottom: 3px;
}

.tool-desc {
  font-size: 0.75rem;
  color: #888;
  text-align: center;
  line-height: 1.3;
}

.tool-info {
  background: linear-gradient(180deg, #fff5f7 0%, #fff8fa 100%);
  border-radius: 12px;
  padding: 12px;
  border: 1px solid #fce4ec;
}

.tool-info h5 {
  color: #e91e63;
  margin-bottom: 10px;
  font-size: 0.9rem;
}

.current-tool-display {
  display: flex;
  align-items: center;
  gap: 12px;
}

.current-icon {
  font-size: 2.5rem;
  background: white;
  padding: 8px 15px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.current-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.current-name {
  font-weight: bold;
  color: #333;
  font-size: 1rem;
}

.current-desc {
  font-size: 0.85rem;
  color: #666;
  line-height: 1.4;
}

.drag-tip {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  background: #fafafa;
  border-radius: 10px;
  margin-top: 10px;
}

.tip-icon {
  font-size: 1.2rem;
}

.tip-text {
  font-size: 0.85rem;
  color: #888;
}
</style>
