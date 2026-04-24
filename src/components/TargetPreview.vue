<template>
  <div class="target-preview">
    <h4>🎯 目标发型</h4>
    <div class="preview-container">
      <div class="hair-preview" :style="hairStyle">
        <div class="hair-top" :style="topStyle"></div>
        <div class="hair-sides" :style="sidesStyle"></div>
      </div>
      <div class="preview-info">
        <div class="info-item">
          <span class="label">发型:</span>
          <span class="value">{{ hairStyles[target.style]?.name || target.style }}</span>
        </div>
        <div class="info-item">
          <span class="label">发色:</span>
          <span class="value" :style="{ color: hairColors[target.color]?.color }">
            {{ hairColors[target.color]?.name || target.color }}
          </span>
        </div>
        <div class="info-item">
          <span class="label">长度:</span>
          <span class="value">{{ lengthLabel }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { HairState } from '@/types/game'
import { useGameStore } from '@/stores/gameStore'

const props = defineProps<{
  target: HairState
}>()

const gameStore = useGameStore()
const hairStyles = gameStore.HAIR_STYLES
const hairColors = gameStore.HAIR_COLORS

const lengthLabel = computed(() => {
  if (props.target.length > 70) return '长发'
  if (props.target.length > 40) return '中发'
  return '短发'
})

const hairStyle = computed(() => {
  const color = hairColors[props.target.color]?.color || '#1a1a1a'
  return {
    backgroundColor: color
  }
})

const topStyle = computed(() => {
  const color = hairColors[props.target.color]?.color || '#1a1a1a'
  const style = props.target.style
  
  let borderRadius = '50% 50% 0 0'
  let height = '60px'
  
  if (style === 'long_wavy' || style === 'long_straight') {
    height = '80px'
  } else if (style === 'short_wavy' || style === 'short_straight' || style === 'bob') {
    height = '50px'
  } else if (style === 'ponytail') {
    borderRadius = '50%'
  }
  
  return {
    backgroundColor: color,
    borderRadius,
    height
  }
})

const sidesStyle = computed(() => {
  const color = hairColors[props.target.color]?.color || '#1a1a1a'
  const style = props.target.style
  
  let height = '30px'
  let display = 'block'
  
  if (style === 'long_wavy' || style === 'long_straight') {
    height = '60px'
  } else if (style === 'ponytail') {
    display = 'none'
  }
  
  return {
    backgroundColor: color,
    height,
    display
  }
})
</script>

<style scoped>
.target-preview {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  padding: 15px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.target-preview h4 {
  color: #e91e63;
  margin-bottom: 15px;
  font-size: 1rem;
}

.preview-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
}

.hair-preview {
  width: 80px;
  height: 100px;
  position: relative;
}

.hair-top {
  position: absolute;
  top: 0;
  left: 5px;
  right: 5px;
  height: 60px;
  border-radius: 50% 50% 0 0;
}

.hair-sides {
  position: absolute;
  top: 40px;
  left: 0;
  right: 0;
  height: 30px;
  border-radius: 0 0 10px 10px;
}

.preview-info {
  width: 100%;
}

.info-item {
  display: flex;
  justify-content: space-between;
  padding: 8px;
  background: #fff8fa;
  border-radius: 8px;
  margin-bottom: 8px;
}

.info-item:last-child {
  margin-bottom: 0;
}

.label {
  font-size: 0.9rem;
  color: #666;
}

.value {
  font-weight: bold;
  color: #333;
}
</style>
