<template>
  <div class="work-area">
    <div 
      class="canvas-container" 
      ref="canvasContainer"
      :class="{ 'drop-active': isDragOver }"
      @dragover="handleDragOver"
      @dragleave="handleDragLeave"
      @drop="handleDrop"
    >
      <div class="drop-hint" v-if="isDragOver">
        <div class="hint-icon">�</div>
        <div class="hint-text">释放工具进行操作</div>
      </div>
      
      <div class="customer-silhouette" :class="{ 'performing': isPerformingAction }">
        <div class="hair-container">
          <div 
            class="hair-style-display" 
            :class="[
              `style-${hairState?.style || 'long_straight'}`,
              hairState?.isWet ? 'wet-hair' : '',
              hairState?.isStyled ? 'styled-hair' : ''
            ]"
          >
            <div class="hair-base" :style="baseHairStyle"></div>
            
            <div class="hair-strand strand-1" :style="strandStyle(1)"></div>
            <div class="hair-strand strand-2" :style="strandStyle(2)"></div>
            <div class="hair-strand strand-3" :style="strandStyle(3)"></div>
            
            <div class="hair-highlight highlight-1" :style="highlightStyle"></div>
            <div class="hair-highlight highlight-2" :style="highlightStyle"></div>
            
            <div v-if="hairState?.isWet" class="water-drops">
              <span class="drop drop-1">💧</span>
              <span class="drop drop-2">💧</span>
              <span class="drop drop-3">💧</span>
            </div>
            
            <div v-if="hairState?.isStyled" class="sparkles">
              <span class="sparkle sparkle-1">✨</span>
              <span class="sparkle sparkle-2">✨</span>
            </div>
          </div>
        </div>
        
        <div class="face">
          <div class="eyes">
            <span v-if="!isPerformingAction">😊</span>
            <span v-else>😌</span>
          </div>
          <div class="mouth" v-if="!isPerformingAction"></div>
        </div>
        
        <div class="neck"></div>
        <div class="shoulders">
          <div class="cloak">�</div>
        </div>
      </div>
      
      <div 
        v-if="selectedTool && selectedTool !== 'none'" 
        class="tool-indicator"
        :class="{ 'active': isPerformingAction }"
      >
        <span class="tool-icon">{{ tools[selectedTool]?.icon }}</span>
        <span class="tool-name">{{ tools[selectedTool]?.name }}</span>
      </div>
    </div>
    
    <div class="action-panel">
      <div class="current-task" v-if="currentStep">
        <h4>当前任务</h4>
        <div class="task-details">
          <span class="task-icon">{{ stepTypes[currentStep.type]?.icon }}</span>
          <div class="task-info">
            <span class="task-name">{{ stepTypes[currentStep.type]?.name }}</span>
            <span class="task-tool">需要: {{ tools[currentStep.requiredTool]?.icon }} {{ tools[currentStep.requiredTool]?.name }}</span>
          </div>
        </div>
        <p class="task-desc">{{ currentStep.description }}</p>
      </div>
      
      <div class="action-buttons">
        <button 
          class="perform-btn"
          :class="{ 
            enabled: canComplete && currentStep,
            disabled: !canComplete || !currentStep
          }"
          :disabled="!canComplete || !currentStep || isPerformingAction"
          @click="handlePerform"
        >
          <span v-if="!isPerformingAction">
            {{ currentStep ? `执行${stepTypes[currentStep.type]?.name}` : '完成！' }}
          </span>
          <span v-else>
            <span class="loading-dots">执行中</span>
          </span>
        </button>
        
        <div class="hint-text" v-if="!canComplete && currentStep">
          <span class="hint-icon">💡</span>
          <span>请点击或拖拽: {{ tools[currentStep.requiredTool]?.name }}</span>
        </div>
        
        <div class="hint-text success" v-else-if="!currentStep">
          <span class="hint-icon">🎉</span>
          <span>太棒了！准备迎接下一位顾客...</span>
        </div>
      </div>
    </div>
    
    <div class="status-bar">
      <div class="status-item" :class="{ active: hairState?.isWet }">
        <span class="status-icon">💧</span>
        <span class="status-text">{{ hairState?.isWet ? '已湿润' : '干燥' }}</span>
      </div>
      <div class="status-item" :class="{ active: hairState?.isStyled }">
        <span class="status-icon">✨</span>
        <span class="status-text">{{ hairState?.isStyled ? '已造型' : '未造型' }}</span>
      </div>
      <div class="status-item">
        <span class="status-icon">💇</span>
        <span class="status-text">{{ hairStyleName }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { HairState, ToolType, Step } from '@/types/game'
import { useGameStore } from '@/stores/gameStore'

const props = defineProps<{
  hairState: HairState | null
  selectedTool: ToolType
  currentStep: Step | null
  canComplete: boolean
}>()

const emit = defineEmits<{
  (e: 'perform-action'): void
}>()

const gameStore = useGameStore()
const tools = gameStore.TOOLS
const stepTypes = gameStore.STEP_TYPES
const hairStyles = gameStore.HAIR_STYLES

const canvasContainer = ref<HTMLElement | null>(null)
const isPerformingAction = ref(false)
const isDragOver = ref(false)

const hairColor = computed(() => {
  if (!props.hairState) return '#1a1a1a'
  return gameStore.HAIR_COLORS[props.hairState.color]?.color || '#1a1a1a'
})

const hairStyleName = computed(() => {
  if (!props.hairState) return ''
  return hairStyles[props.hairState.style]?.name || props.hairState.style
})

const baseHairStyle = computed(() => ({
  backgroundColor: hairColor.value,
  boxShadow: `inset 0 -20px 40px rgba(0,0,0,0.2), 0 5px 15px rgba(0,0,0,0.1)`
}))

const strandStyle = (index: number) => {
  const color = hairColor.value
  const lighterColor = lightenColor(color, 20)
  const darkerColor = darkenColor(color, 15)
  
  const styles = [
    { backgroundColor: lighterColor, left: '15%', width: '20%', height: '60%' },
    { backgroundColor: darkerColor, left: '40%', width: '20%', height: '70%' },
    { backgroundColor: lighterColor, left: '65%', width: '20%', height: '55%' }
  ]
  
  return styles[index - 1] || styles[0]
}

const highlightStyle = computed(() => ({
  background: `linear-gradient(180deg, ${lightenColor(hairColor.value, 40)}40 0%, transparent 100%)`
}))

function lightenColor(color: string, percent: number): string {
  const num = parseInt(color.replace('#', ''), 16)
  const amt = Math.round(2.55 * percent)
  const R = Math.min(255, (num >> 16) + amt)
  const G = Math.min(255, ((num >> 8) & 0x00FF) + amt)
  const B = Math.min(255, (num & 0x0000FF) + amt)
  return `#${(0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1)}`
}

function darkenColor(color: string, percent: number): string {
  const num = parseInt(color.replace('#', ''), 16)
  const amt = Math.round(2.55 * percent)
  const R = Math.max(0, (num >> 16) - amt)
  const G = Math.max(0, ((num >> 8) & 0x00FF) - amt)
  const B = Math.max(0, (num & 0x0000FF) - amt)
  return `#${(0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1)}`
}

const handleDragOver = (e: DragEvent) => {
  e.preventDefault()
  isDragOver.value = true
}

const handleDragLeave = () => {
  isDragOver.value = false
}

const handleDrop = (e: DragEvent) => {
  e.preventDefault()
  isDragOver.value = false
  
  const toolType = e.dataTransfer?.getData('toolType') as ToolType
  if (toolType && toolType !== 'none') {
    gameStore.selectTool(toolType)
    
    setTimeout(() => {
      if (props.canComplete && props.currentStep) {
        handlePerform()
      }
    }, 100)
  }
}

const handlePerform = () => {
  if (!props.canComplete || !props.currentStep || isPerformingAction.value) return
  
  isPerformingAction.value = true
  
  setTimeout(() => {
    emit('perform-action')
    isPerformingAction.value = false
  }, 1200)
}

onMounted(() => {})
</script>

<style scoped>
.work-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  height: 100%;
  padding: 15px;
  position: relative;
}

.canvas-container {
  width: 100%;
  max-width: 380px;
  height: 320px;
  background: linear-gradient(180deg, #fffaf5 0%, #fef9f3 100%);
  border-radius: 20px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255,255,255,0.8);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 15px;
  border: 3px solid transparent;
  transition: all 0.3s ease;
}

.canvas-container.drop-active {
  border-color: #e91e63;
  background: linear-gradient(180deg, #fff5f8 0%, #ffe8ef 100%);
  box-shadow: 0 8px 40px rgba(233, 30, 99, 0.2);
}

.drop-hint {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(233, 30, 99, 0.1);
  border-radius: 17px;
  z-index: 100;
  animation: pulse-border 1s infinite;
}

@keyframes pulse-border {
  0%, 100% { box-shadow: inset 0 0 0 3px rgba(233, 30, 99, 0.3); }
  50% { box-shadow: inset 0 0 0 5px rgba(233, 30, 99, 0.6); }
}

.drop-hint .hint-icon {
  font-size: 3rem;
  margin-bottom: 10px;
  animation: bounce 0.6s infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.drop-hint .hint-text {
  font-size: 1rem;
  font-weight: bold;
  color: #e91e63;
}

.customer-silhouette {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  z-index: 10;
  transition: transform 0.3s ease;
}

.customer-silhouette.performing {
  animation: shake 0.5s ease-in-out;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-3px) rotate(-1deg); }
  75% { transform: translateX(3px) rotate(1deg); }
}

.hair-container {
  position: absolute;
  top: -100px;
  left: 50%;
  transform: translateX(-50%);
  width: 130px;
  height: 160px;
  z-index: 5;
}

.hair-style-display {
  width: 100%;
  height: 100%;
  position: relative;
  transition: all 0.5s ease;
}

.hair-base {
  position: absolute;
  inset: 0;
  border-radius: 50% 50% 40% 40%;
  transition: all 0.5s ease;
}

.hair-strand {
  position: absolute;
  border-radius: 50% 50% 40% 40%;
  opacity: 0.6;
  top: 10%;
}

.hair-highlight {
  position: absolute;
  top: 5%;
  left: 10%;
  width: 80%;
  height: 30%;
  border-radius: 50%;
  pointer-events: none;
}

.water-drops {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.drop {
  position: absolute;
  font-size: 1rem;
  animation: drop-fall 2s infinite;
}

.drop-1 {
  top: 30%;
  left: 20%;
  animation-delay: 0s;
}

.drop-2 {
  top: 50%;
  right: 25%;
  animation-delay: 0.5s;
}

.drop-3 {
  top: 40%;
  left: 60%;
  animation-delay: 1s;
}

@keyframes drop-fall {
  0% { opacity: 1; transform: translateY(0); }
  100% { opacity: 0; transform: translateY(30px); }
}

.sparkles {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.sparkle {
  position: absolute;
  font-size: 1rem;
  animation: sparkle 1.5s infinite;
}

.sparkle-1 {
  top: 20%;
  left: 15%;
  animation-delay: 0s;
}

.sparkle-2 {
  top: 15%;
  right: 20%;
  animation-delay: 0.8s;
}

@keyframes sparkle {
  0%, 100% { opacity: 0; transform: scale(0.5); }
  50% { opacity: 1; transform: scale(1.2); }
}

.style-long_straight .hair-base {
  height: 140%;
  top: -10%;
  border-radius: 50% 50% 30% 30%;
}

.style-long_wavy .hair-base {
  height: 140%;
  top: -10%;
  border-radius: 50% 50% 25% 25%;
}

.style-long_wavy .hair-strand {
  animation: wave 2s ease-in-out infinite;
}

@keyframes wave {
  0%, 100% { transform: translateX(0) rotate(0deg); }
  50% { transform: translateX(5px) rotate(3deg); }
}

.style-short_straight .hair-base {
  height: 80%;
  top: 10%;
  border-radius: 50% 50% 40% 40%;
}

.style-short_wavy .hair-base {
  height: 85%;
  top: 5%;
  border-radius: 50% 50% 35% 35%;
}

.style-short_wavy .hair-strand {
  animation: wave 2s ease-in-out infinite;
}

.style-bob .hair-base {
  height: 90%;
  top: 5%;
  border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%;
  width: 110%;
  left: -5%;
}

.style-ponytail .hair-base {
  height: 70%;
  top: 10%;
  border-radius: 50%;
}

.style-ponytail::after {
  content: '';
  position: absolute;
  bottom: -60px;
  left: 50%;
  transform: translateX(-50%);
  width: 35px;
  height: 80px;
  background: inherit;
  border-radius: 0 0 50% 50%;
  background-color: var(--hair-color);
}

.wet-hair {
  filter: brightness(0.85) saturate(0.7);
}

.styled-hair {
  filter: brightness(1.15) saturate(1.1);
}

.face {
  width: 75px;
  height: 85px;
  background: linear-gradient(180deg, #ffdbac 0%, #f5c89a 100%);
  border-radius: 40px;
  position: relative;
  z-index: 10;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-shadow: 0 3px 10px rgba(0,0,0,0.1);
}

.eyes {
  font-size: 1.5rem;
  margin-bottom: 5px;
}

.mouth {
  width: 20px;
  height: 10px;
  border: 2px solid #c77;
  border-top: none;
  border-radius: 0 0 20px 20px;
}

.neck {
  width: 30px;
  height: 20px;
  background: linear-gradient(180deg, #f5c89a 0%, #e8b890 100%);
  margin-top: -5px;
  position: relative;
  z-index: 8;
}

.shoulders {
  width: 140px;
  height: 50px;
  background: linear-gradient(180deg, #e8e8e8 0%, #d0d0d0 100%);
  border-radius: 50% 50% 0 0;
  margin-top: -10px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cloak {
  font-size: 2rem;
}

.tool-indicator {
  position: absolute;
  top: 15%;
  right: 15%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 15px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  border: 2px solid #fce4ec;
}

.tool-indicator.active {
  animation: tool-use 0.5s ease-in-out;
}

@keyframes tool-use {
  0%, 100% { transform: translateY(0) scale(1); }
  50% { transform: translateY(20px) scale(0.95); }
}

.tool-indicator .tool-icon {
  font-size: 2.5rem;
  margin-bottom: 5px;
}

.tool-indicator .tool-name {
  font-size: 0.85rem;
  font-weight: bold;
  color: #e91e63;
}

.action-panel {
  width: 100%;
  max-width: 380px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  padding: 15px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.08);
  margin-bottom: 10px;
}

.current-task {
  margin-bottom: 15px;
  padding-bottom: 15px;
  border-bottom: 1px solid #f0f0f0;
}

.current-task h4 {
  color: #e91e63;
  margin-bottom: 10px;
  font-size: 0.95rem;
}

.task-details {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 8px;
}

.task-icon {
  font-size: 1.8rem;
}

.task-info {
  display: flex;
  flex-direction: column;
}

.task-name {
  font-size: 1rem;
  font-weight: bold;
  color: #333;
}

.task-tool {
  font-size: 0.85rem;
  color: #e91e63;
  margin-top: 3px;
}

.task-desc {
  color: #666;
  line-height: 1.4;
  font-size: 0.9rem;
  margin: 0;
}

.action-buttons {
  text-align: center;
}

.perform-btn {
  width: 100%;
  padding: 14px;
  font-size: 1rem;
  font-weight: bold;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: 12px;
  position: relative;
  overflow: hidden;
}

.perform-btn.enabled {
  background: linear-gradient(135deg, #e91e63 0%, #f06292 100%);
  color: white;
  box-shadow: 0 4px 15px rgba(233, 30, 99, 0.3);
}

.perform-btn.enabled:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(233, 30, 99, 0.4);
}

.perform-btn.enabled:active {
  transform: translateY(0);
}

.perform-btn.disabled {
  background: #f0f0f0;
  color: #aaa;
  cursor: not-allowed;
}

.loading-dots::after {
  content: '';
  animation: dots 1s infinite;
}

@keyframes dots {
  0%, 20% { content: '.'; }
  40% { content: '..'; }
  60%, 100% { content: '...'; }
}

.hint-text {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 0.85rem;
  color: #888;
}

.hint-text.success {
  color: #4caf50;
}

.hint-icon {
  font-size: 1rem;
}

.status-bar {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: center;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 20px;
  transition: all 0.3s ease;
  opacity: 0.6;
  font-size: 0.85rem;
}

.status-item.active {
  background: linear-gradient(135deg, #fff5f7 0%, #ffe8ef 100%);
  opacity: 1;
  border: 2px solid #fce4ec;
  box-shadow: 0 2px 8px rgba(233, 30, 99, 0.1);
}

.status-icon {
  font-size: 1rem;
}

.status-text {
  font-weight: 600;
  color: #555;
}
</style>
