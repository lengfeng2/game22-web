<template>
  <div class="customer-info">
    <div class="customer-header">
      <div class="customer-avatar">{{ customer.avatar }}</div>
      <div class="customer-details">
        <h3>{{ customer.name }}</h3>
        <div class="satisfaction-bar">
          <span class="label">满意度</span>
          <div class="bar-container">
            <div 
              class="bar-fill" 
              :style="{ width: satisfactionPercentage + '%', backgroundColor: satisfactionColor }"
            ></div>
          </div>
          <span class="value">{{ customer.satisfaction }}%</span>
        </div>
      </div>
    </div>
    
    <div class="order-info">
      <h4>📋 订单要求</h4>
      <div class="order-details">
        <div class="order-item" v-if="targetHairState">
          <span class="item-label">目标发型:</span>
          <span class="item-value">{{ hairStyles[targetHairState.style]?.name || targetHairState.style }}</span>
        </div>
        <div class="order-item" v-if="targetHairState">
          <span class="item-label">目标发色:</span>
          <span class="item-value" :style="{ color: hairColors[targetHairState.color]?.color }">
            {{ hairColors[targetHairState.color]?.name || targetHairState.color }}
          </span>
        </div>
        <div class="order-item">
          <span class="item-label">限时:</span>
          <span class="item-value">{{ customer.order.timeLimit }}秒</span>
        </div>
        <div class="order-item">
          <span class="item-label">奖励:</span>
          <span class="item-value reward">💰 {{ customer.order.baseReward }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Customer } from '@/types/game'
import { useGameStore } from '@/stores/gameStore'

const props = defineProps<{
  customer: Customer
}>()

const gameStore = useGameStore()

const targetHairState = computed(() => props.customer.order.targetHairState)
const hairStyles = gameStore.HAIR_STYLES
const hairColors = gameStore.HAIR_COLORS

const satisfactionPercentage = computed(() => props.customer.satisfaction)

const satisfactionColor = computed(() => {
  if (props.customer.satisfaction >= 80) return '#4caf50'
  if (props.customer.satisfaction >= 50) return '#ff9800'
  return '#f44336'
})
</script>

<style scoped>
.customer-info {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  padding: 15px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.customer-header {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 15px;
  padding-bottom: 15px;
  border-bottom: 1px solid #f0f0f0;
}

.customer-avatar {
  width: 50px;
  height: 50px;
  background: linear-gradient(135deg, #fce4ec 0%, #f8bbd9 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
}

.customer-details h3 {
  color: #e91e63;
  margin-bottom: 8px;
}

.satisfaction-bar {
  display: flex;
  align-items: center;
  gap: 10px;
}

.satisfaction-bar .label {
  font-size: 0.85rem;
  color: #666;
}

.bar-container {
  flex: 1;
  height: 8px;
  background: #e0e0e0;
  border-radius: 4px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.satisfaction-bar .value {
  font-size: 0.85rem;
  font-weight: bold;
  color: #333;
}

.order-info h4 {
  color: #e91e63;
  margin-bottom: 10px;
  font-size: 1rem;
}

.order-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.order-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px;
  background: #fff8fa;
  border-radius: 8px;
}

.item-label {
  font-size: 0.9rem;
  color: #666;
}

.item-value {
  font-weight: bold;
  color: #333;
}

.item-value.reward {
  color: #ff9800;
}
</style>
