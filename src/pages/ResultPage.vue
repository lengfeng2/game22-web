<template>
  <div class="result-page">
    <div class="result-container">
      <div class="result-header">
        <h1>🎊 关卡完成！</h1>
        <p class="level-text">第 {{ level }} 关</p>
      </div>
      
      <div class="result-stats">
        <div class="stat-card">
          <div class="stat-icon">💰</div>
          <div class="stat-value">{{ score }}</div>
          <div class="stat-label">总分数</div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon">😊</div>
          <div class="stat-value">{{ satisfaction }}%</div>
          <div class="stat-label">平均满意度</div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon">⭐</div>
          <div class="stat-value">{{ stars }}</div>
          <div class="stat-label">评价</div>
        </div>
      </div>
      
      <div class="result-message">
        <p>{{ message }}</p>
      </div>
      
      <div class="result-buttons">
        <button class="next-button" @click="handleNextLevel" v-if="canContinue">
          🚀 下一关
        </button>
        <button class="restart-button" @click="handleRestart">
          🔄 重新开始
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  score: number
  level: number
  satisfaction: number
}>()

const emit = defineEmits<{
  (e: 'restart'): void
  (e: 'next-level'): void
}>()

const stars = computed(() => {
  if (props.satisfaction >= 90) return '★★★'
  if (props.satisfaction >= 70) return '★★☆'
  if (props.satisfaction >= 50) return '★☆☆'
  return '☆☆☆'
})

const message = computed(() => {
  if (props.satisfaction >= 90) return '太棒了！顾客们都非常满意！你是最棒的美发师！'
  if (props.satisfaction >= 70) return '不错！顾客们都挺满意的，继续加油！'
  if (props.satisfaction >= 50) return '还可以，多练习一下，你会做得更好的！'
  return '哎呀，顾客们不太满意，下次要更努力哦！'
})

const canContinue = computed(() => props.satisfaction >= 50)

const handleRestart = () => {
  emit('restart')
}

const handleNextLevel = () => {
  emit('next-level')
}
</script>

<style scoped>
.result-page {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #fce4ec 0%, #f8bbd9 50%, #f48fb1 100%);
}

.result-container {
  max-width: 500px;
  padding: 40px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
  text-align: center;
}

.result-header {
  margin-bottom: 30px;
}

.result-header h1 {
  font-size: 2rem;
  color: #e91e63;
  margin-bottom: 10px;
}

.level-text {
  color: #888;
  font-size: 1.1rem;
}

.result-stats {
  display: flex;
  justify-content: space-around;
  margin-bottom: 30px;
  gap: 15px;
}

.stat-card {
  flex: 1;
  background: linear-gradient(135deg, #fce4ec 0%, #f8bbd9 100%);
  border-radius: 15px;
  padding: 20px 10px;
  transition: transform 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-5px);
}

.stat-icon {
  font-size: 2rem;
  margin-bottom: 10px;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: bold;
  color: #e91e63;
  margin-bottom: 5px;
}

.stat-label {
  color: #666;
  font-size: 0.9rem;
}

.result-message {
  background: #fff8fa;
  border-radius: 15px;
  padding: 20px;
  margin-bottom: 30px;
}

.result-message p {
  color: #555;
  line-height: 1.6;
  font-size: 1.05rem;
}

.result-buttons {
  display: flex;
  gap: 15px;
  justify-content: center;
  flex-wrap: wrap;
}

.next-button,
.restart-button {
  padding: 15px 40px;
  font-size: 1.1rem;
  font-weight: bold;
  border: none;
  border-radius: 50px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.next-button {
  background: linear-gradient(135deg, #e91e63 0%, #f06292 100%);
  color: white;
  box-shadow: 0 5px 20px rgba(233, 30, 99, 0.4);
}

.next-button:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 30px rgba(233, 30, 99, 0.5);
}

.restart-button {
  background: linear-gradient(135deg, #78909c 0%, #90a4ae 100%);
  color: white;
  box-shadow: 0 5px 20px rgba(120, 144, 156, 0.4);
}

.restart-button:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 30px rgba(120, 144, 156, 0.5);
}

.next-button:active,
.restart-button:active {
  transform: translateY(0);
}
</style>
