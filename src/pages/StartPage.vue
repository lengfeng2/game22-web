<template>
  <div class="start-page">
    <div class="start-container">
      <div class="game-title">
        <h1>💇 美发沙龙模拟游戏</h1>
        <p class="subtitle">Hair Salon Simulator</p>
      </div>
      
      <div class="game-intro">
        <p>欢迎来到美发沙龙！</p>
        <p>作为一名专业美发师，你需要根据顾客需求完成洗发、剪发、染发、烫发和造型。</p>
      </div>
      
      <div class="features">
        <div class="feature-item">
          <span class="feature-icon">🧴</span>
          <span class="feature-text">洗发护理</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✂️</span>
          <span class="feature-text">精剪造型</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">🎨</span>
          <span class="feature-text">时尚染发</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">🔄</span>
          <span class="feature-text">专业烫发</span>
        </div>
      </div>
      
      <div class="how-to-play">
        <h3>🎮 游戏说明</h3>
        <ul>
          <li>查看顾客订单，了解目标发型</li>
          <li>选择正确的工具完成每个步骤</li>
          <li>在限定时间内完成所有步骤</li>
          <li>提升满意度，获得更高分数</li>
        </ul>
      </div>
      
      <button class="start-button" @click="handleStart">
        🚀 开始游戏
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{
  (e: 'start-game'): void
}>()

const handleStart = () => {
  emit('start-game')
}
</script>

<style scoped>
.start-page {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #fce4ec 0%, #f8bbd9 50%, #f48fb1 100%);
}

.start-container {
  max-width: 600px;
  padding: 40px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
  text-align: center;
}

.game-title {
  margin-bottom: 30px;
}

.game-title h1 {
  font-size: 2.5rem;
  color: #e91e63;
  margin-bottom: 10px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1);
}

.subtitle {
  font-size: 1.1rem;
  color: #888;
  font-style: italic;
}

.game-intro {
  margin-bottom: 30px;
  color: #555;
  line-height: 1.8;
}

.game-intro p:first-child {
  font-size: 1.2rem;
  color: #e91e63;
  font-weight: bold;
  margin-bottom: 10px;
}

.features {
  display: flex;
  justify-content: space-around;
  margin-bottom: 30px;
  flex-wrap: wrap;
  gap: 15px;
}

.feature-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 15px;
  background: linear-gradient(135deg, #fce4ec 0%, #f8bbd9 100%);
  border-radius: 15px;
  min-width: 100px;
  transition: transform 0.3s ease;
}

.feature-item:hover {
  transform: translateY(-5px);
}

.feature-icon {
  font-size: 2rem;
  margin-bottom: 8px;
}

.feature-text {
  color: #e91e63;
  font-weight: 600;
  font-size: 0.9rem;
}

.how-to-play {
  background: #fff8fa;
  border-radius: 15px;
  padding: 20px;
  margin-bottom: 30px;
  text-align: left;
}

.how-to-play h3 {
  color: #e91e63;
  margin-bottom: 15px;
  text-align: center;
}

.how-to-play ul {
  list-style: none;
  padding: 0;
}

.how-to-play li {
  color: #555;
  margin-bottom: 8px;
  padding-left: 25px;
  position: relative;
  line-height: 1.5;
}

.how-to-play li::before {
  content: '✨';
  position: absolute;
  left: 0;
  color: #e91e63;
}

.start-button {
  background: linear-gradient(135deg, #e91e63 0%, #f06292 100%);
  color: white;
  border: none;
  padding: 18px 60px;
  font-size: 1.3rem;
  font-weight: bold;
  border-radius: 50px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 5px 20px rgba(233, 30, 99, 0.4);
}

.start-button:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 30px rgba(233, 30, 99, 0.5);
}

.start-button:active {
  transform: translateY(0);
}
</style>
