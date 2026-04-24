<template>
  <div class="work-area">
    <div class="canvas-container" ref="canvasContainer">
      <div class="customer-silhouette">
        <div class="face">
          <div class="eyes">
            <span v-if="!isPerformingAction">😊</span>
            <span v-else>😌</span>
          </div>
        </div>
        <div 
          class="hair-display" 
          :style="hairStyle"
          :class="{ 'wet': hairState?.isWet, 'styled': hairState?.isStyled }"
        >
          <div class="hair-layer top" :style="topLayerStyle"></div>
          <div class="hair-layer sides" :style="sidesLayerStyle"></div>
          <div class="hair-layer back" :style="backLayerStyle"></div>
        </div>
        <div class="body">💇</div>
      </div>
      
      <div 
        v-if="selectedTool && selectedTool !== 'none'" 
        class="tool-cursor"
        :class="{ 'active': isPerformingAction }"
      >
        <span class="tool-icon">{{ tools[selectedTool]?.icon }}</span>
      </div>
    </div>
    
    <div class="action-panel">
      <div class="current-task" v-if="currentStep">
        <h4>当前任务</h4>
        <div class="task-details">
          <span class="task-icon">{{ stepTypes[currentStep.type]?.icon }}</span>
          <span class="task-name">{{ stepTypes[currentStep.type]?.name }}</span>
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
            {{ currentStep ? `执行${stepTypes[currentStep.type]?.name}` : '选择工具' }}
          </span>
          <span v-else>执行中...</span>
        </button>
        
        <div class="hint-text" v-if="!canComplete && currentStep">
          <span class="hint-icon">💡</span>
          <span>请先选择: {{ tools[currentStep.requiredTool]?.name }}</span>
        </div>
        
        <div class="hint-text" v-else-if="!currentStep">
          <span class="hint-icon">🎉</span>
          <span>这个顾客的所有步骤已完成！</span>
        </div>
      </div>
    </div>
    
    <div class="status-indicators">
      <div class="status-item" :class="{ active: hairState?.isWet }">
        <span class="status-icon">💧</span>
        <span class="status-text">湿润</span>
      </div>
      <div class="status-item" :class="{ active: hairState?.isStyled }">
        <span class="status-icon">✨</span>
        <span class="status-text">造型</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import type { HairState, ToolType, Step } from '@/types/game'
import { useGameStore } from '@/stores/gameStore'
import * as PIXI from 'pixi.js'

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

const canvasContainer = ref<HTMLElement | null>(null)
const app = ref<PIXI.Application | null>(null)
const isPerformingAction = ref(false)

const hairStyle = computed(() => {
  if (!props.hairState) return {}
  const color = gameStore.HAIR_COLORS[props.hairState.color]?.color || '#1a1a1a'
  return {
    backgroundColor: color
  }
})

const topLayerStyle = computed(() => {
  if (!props.hairState) return {}
  const color = gameStore.HAIR_COLORS[props.hairState.color]?.color || '#1a1a1a'
  const style = props.hairState.style
  
  let borderRadius = '50% 50% 0 0'
  let height = '70px'
  let transform = 'none'
  
  if (style === 'long_wavy' || style === 'long_straight') {
    height = '90px'
    if (style === 'long_wavy') {
      borderRadius = '50% 50% 30% 30%'
    }
  } else if (style === 'short_wavy' || style === 'short_straight') {
    height = '50px'
    if (style === 'short_wavy') {
      borderRadius = '50% 50% 40% 40%'
    }
  } else if (style === 'bob') {
    height = '55px'
    borderRadius = '50% 50% 20% 20%'
  } else if (style === 'ponytail') {
    borderRadius = '50%'
    transform = 'translateY(-10px)'
  }
  
  return {
    backgroundColor: color,
    borderRadius,
    height,
    transform
  }
})

const sidesLayerStyle = computed(() => {
  if (!props.hairState) return {}
  const color = gameStore.HAIR_COLORS[props.hairState.color]?.color || '#1a1a1a'
  const style = props.hairState.style
  
  let height = '40px'
  let display = 'block'
  let borderRadius = '0 0 15px 15px'
  
  if (style === 'long_wavy' || style === 'long_straight') {
    height = '70px'
    if (style === 'long_wavy') {
      borderRadius = '0 0 25px 25px'
    }
  } else if (style === 'ponytail') {
    display = 'none'
  } else if (style === 'bob') {
    height = '45px'
    borderRadius = '0 0 20px 20px'
  }
  
  return {
    backgroundColor: color,
    height,
    display,
    borderRadius
  }
})

const backLayerStyle = computed(() => {
  if (!props.hairState) return {}
  const color = gameStore.HAIR_COLORS[props.hairState.color]?.color || '#1a1a1a'
  const style = props.hairState.style
  
  let height = '0px'
  let display = 'none'
  
  if (style === 'long_wavy' || style === 'long_straight') {
    height = '60px'
    display = 'block'
  } else if (style === 'ponytail') {
    height = '80px'
    display = 'block'
  }
  
  return {
    backgroundColor: color,
    height,
    display
  }
})

const handlePerform = () => {
  if (!props.canComplete || !props.currentStep || isPerformingAction.value) return
  
  isPerformingAction.value = true
  
  setTimeout(() => {
    emit('perform-action')
    isPerformingAction.value = false
  }, 1000)
}

const initPixi = async () => {
  if (!canvasContainer.value) return
  
  await nextTick()
  
  const container = canvasContainer.value
  const width = container.clientWidth
  const height = container.clientHeight
  
  app.value = new PIXI.Application({
    width,
    height,
    backgroundAlpha: 0,
    antialias: true,
    resolution: window.devicePixelRatio || 1
  })
  
  container.appendChild(app.value.view as unknown as Node)
  
  setupHairSprites()
}

const setupHairSprites = () => {
  if (!app.value) return
  
  const graphics = new PIXI.Graphics()
  
  if (props.hairState) {
    const color = gameStore.HAIR_COLORS[props.hairState.color]?.color || '#1a1a1a'
    const hexColor = parseInt(color.replace('#', ''), 16)
    
    graphics.beginFill(hexColor)
    graphics.drawRoundedRect(100, 50, 100, 120, 50)
    graphics.endFill()
    
    app.value.stage.addChild(graphics)
  }
}

onMounted(() => {
  initPixi()
})
</script>

<style scoped>
.work-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  height: 100%;
  padding: 20px;
  position: relative;
}

.canvas-container {
  width: 100%;
  max-width: 400px;
  height: 400px;
  background: linear-gradient(180deg, #fff 0%, #f5f5f5 100%);
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
}

.customer-silhouette {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
}

.face {
  width: 80px;
  height: 90px;
  background: linear-gradient(180deg, #ffdbac 0%, #f5c89a 100%);
  border-radius: 40px;
  position: relative;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
}

.eyes {
  font-size: 2rem;
}

.hair-display {
  position: absolute;
  top: -60px;
  left: 50%;
  transform: translateX(-50%);
  width: 120px;
  height: 200px;
  z-index: 5;
  transition: all 0.5s ease;
}

.hair-display.wet {
  filter: brightness(0.85) saturate(0.7);
}

.hair-display.styled {
  filter: brightness(1.1);
  animation: shine 2s infinite;
}

@keyframes shine {
  0%, 100% { filter: brightness(1.1); }
  50% { filter: brightness(1.2); }
}

.hair-layer {
  position: absolute;
  left: 0;
  right: 0;
  transition: all 0.5s ease;
}

.hair-layer.top {
  top: 0;
  height: 70px;
  border-radius: 50% 50% 0 0;
}

.hair-layer.sides {
  top: 50px;
  height: 40px;
  border-radius: 0 0 15px 15px;
}

.hair-layer.back {
  top: 120px;
  height: 0;
  width: 80px;
  left: 20px;
  border-radius: 0 0 50% 50%;
}

.body {
  font-size: 4rem;
  margin-top: 20px;
}

.tool-cursor {
  position: absolute;
  top: 30%;
  right: 20%;
  font-size: 3rem;
  transition: all 0.3s ease;
  opacity: 0.8;
}

.tool-cursor.active {
  animation: perform 1s ease;
}

@keyframes perform {
  0% { transform: translateY(0) scale(1); }
  50% { transform: translateY(30px) scale(0.9); }
  100% { transform: translateY(0) scale(1); }
}

.action-panel {
  width: 100%;
  max-width: 400px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  padding: 20px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
  margin-bottom: 15px;
}

.current-task {
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.current-task h4 {
  color: #e91e63;
  margin-bottom: 12px;
}

.task-details {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.task-icon {
  font-size: 1.5rem;
}

.task-name {
  font-size: 1.2rem;
  font-weight: bold;
  color: #333;
}

.task-desc {
  color: #666;
  line-height: 1.5;
}

.action-buttons {
  text-align: center;
}

.perform-btn {
  width: 100%;
  padding: 18px;
  font-size: 1.1rem;
  font-weight: bold;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: 15px;
}

.perform-btn.enabled {
  background: linear-gradient(135deg, #e91e63 0%, #f06292 100%);
  color: white;
  box-shadow: 0 5px 20px rgba(233, 30, 99, 0.4);
}

.perform-btn.enabled:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(233, 30, 99, 0.5);
}

.perform-btn.disabled {
  background: #e0e0e0;
  color: #999;
  cursor: not-allowed;
}

.hint-text {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 0.9rem;
  color: #666;
}

.hint-icon {
  font-size: 1.2rem;
}

.status-indicators {
  display: flex;
  gap: 20px;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 25px;
  transition: all 0.3s ease;
  opacity: 0.5;
}

.status-item.active {
  background: rgba(233, 30, 99, 0.1);
  opacity: 1;
  border: 2px solid #e91e63;
}

.status-icon {
  font-size: 1.2rem;
}

.status-text {
  font-weight: bold;
  color: #333;
}
</style>
