<script setup>
import { ref, onMounted, computed } from 'vue';
import api from '../../api/http';
import { useNotificationStore } from '../../stores/notification';

const notificationStore = useNotificationStore();

const stats = ref({
  total_blogs: 0,
  published_blogs: 0,
  draft_blogs: 0,
  total_views: 0,
  views_history: [],
  recent_activity: []
});

const loading = ref(true);
const error = ref(null);

onMounted(async () => {
  try {
    loading.value = true;
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Mock Data
    stats.value = {
      total_blogs: 24,
      published_blogs: 18,
      draft_blogs: 6,
      total_views: 12450,
      views_history: [450, 670, 890, 1100, 1250, 1400, 1800],
      recent_activity: [
        { id: 1, type: 'publish', message: 'Published "Future of AI"', time: '2 mins ago' },
        { id: 2, type: 'create', message: 'Created draft "Vue 3 Mastery"', time: '1 hour ago' },
        { id: 3, type: 'update', message: 'Updated "Laravel Best Practices"', time: '3 hours ago' },
      ]
    };
  } catch (err) {
    error.value = 'Failed to load dashboard data';
    notificationStore.add('Failed to load dashboard stats', 'error');
  } finally {
    loading.value = false;
  }
});

const publishedPercentage = computed(() => {
  if (stats.value.total_blogs === 0) return 0;
  return (stats.value.published_blogs / stats.value.total_blogs) * 100;
});

const draftPercentage = computed(() => {
  if (stats.value.total_blogs === 0) return 0;
  return (stats.value.draft_blogs / stats.value.total_blogs) * 100;
});

const doughnutDashArray = computed(() => {
  const radius = 15.9155;
  const circumference = 2 * Math.PI * radius;
  return `${(publishedPercentage.value / 100) * circumference} ${circumference}`;
});

const lineChartPoints = computed(() => {
  if (!stats.value.views_history.length) return '';
  const max = Math.max(...stats.value.views_history);
  const width = 100;
  const height = 40;
  const step = width / (stats.value.views_history.length - 1);
  return stats.value.views_history.map((val, idx) => {
    const x = idx * step;
    const y = height - (val / max) * height;
    return `${x},${y}`;
  }).join(' ');
});
</script>

<template>
  <div class="dashboard-container">
    <div class="header">
      <h1>Admin Dashboard</h1>
      <p>Overview of your blog performance</p>
    </div>
    
    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
    </div>
    
    <div v-else-if="error" class="error-state">
      {{ error }}
    </div>
    
    <div v-else class="content-wrapper">
      <!-- Top Stats Grid -->
      <div class="stats-grid">
        <!-- Total Views -->
        <div class="card stat-card">
          <div class="card-icon bg-indigo">
             <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/>
                <path fill-rule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clip-rule="evenodd"/>
             </svg>
          </div>
          <h3>Total Views</h3>
          <p class="stat-value">{{ stats.total_views.toLocaleString() }}</p>
          <div class="mini-chart">
            <svg viewBox="0 0 100 40" preserveAspectRatio="none">
              <polyline 
                fill="none" 
                stroke="#4F46E5" 
                stroke-width="2" 
                :points="lineChartPoints"
                vector-effect="non-scaling-stroke"
              />
            </svg>
          </div>
        </div>
        
        <!-- Published -->
        <div class="card stat-card border-l-green">
          <h3>Published</h3>
          <p class="stat-value text-green">{{ stats.published_blogs }}</p>
          <span class="subtext">Visible to public</span>
        </div>
        
        <!-- Drafts -->
        <div class="card stat-card border-l-yellow">
          <h3>Drafts</h3>
          <p class="stat-value text-yellow">{{ stats.draft_blogs }}</p>
          <span class="subtext">Work in progress</span>
        </div>
        
        <!-- Engagement -->
        <div class="card stat-card bg-gradient">
          <h3 class="text-white">Engagement</h3>
          <p class="stat-value text-white">12.5%</p>
          <span class="subtext text-white-opacity">Avg. Click rate</span>
        </div>
      </div>

      <!-- Bottom Grid -->
      <div class="charts-grid">
        <!-- Distribution Chart -->
        <div class="card chart-card">
          <h3>Content Distribution</h3>
          <div class="doughnut-wrapper">
            <div class="doughnut-container">
              <svg viewBox="0 0 36 36" class="doughnut-svg">
                <path class="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                <path 
                  class="circle-progress" 
                  :stroke-dasharray="doughnutDashArray" 
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                />
              </svg>
              <div class="doughnut-center">
                <span class="total">{{ stats.total_blogs }}</span>
                <span class="label">Total</span>
              </div>
            </div>
            
            <div class="legend">
              <div class="legend-item">
                <span class="dot bg-green"></span>
                <span>Published ({{ Math.round(publishedPercentage) }}%)</span>
              </div>
              <div class="legend-item">
                <span class="dot bg-gray"></span>
                <span>Drafts ({{ Math.round(draftPercentage) }}%)</span>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Activity Feed -->
        <div class="card activity-card">
          <h3>Recent Activity</h3>
          <div class="activity-list">
            <div v-for="activity in stats.recent_activity" :key="activity.id" class="activity-item">
              <div class="activity-icon" :class="activity.type">
                <span v-if="activity.type === 'publish'">🚀</span>
                <span v-else-if="activity.type === 'create'">📝</span>
                <span v-else>✏️</span>
              </div>
              <div class="activity-content">
                <p class="message">{{ activity.message }}</p>
                <p class="time">{{ activity.time }}</p>
              </div>
            </div>
            <div v-if="stats.recent_activity.length === 0" class="no-activity">
              No recent activity
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dashboard-container {
  max-width: 1200px;
  margin: 0 auto;
}

.header {
  margin-bottom: 2rem;
}

.header h1 {
  font-size: 1.875rem;
  font-weight: 700;
  color: #1f2937;
  margin: 0;
}

.header p {
  color: #6b7280;
  margin-top: 0.5rem;
}

.loading-state, .error-state {
  display: flex;
  justify-content: center;
  padding: 4rem 0;
}

.spinner {
  width: 3rem;
  height: 3rem;
  border: 4px solid #e5e7eb;
  border-top-color: #4f46e5;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.error-state {
  color: #dc2626;
  background-color: #fef2f2;
  padding: 1.5rem;
  border-radius: 0.75rem;
  border: 1px solid #fee2e2;
}

.content-wrapper {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.5rem;
}

.card {
  background: white;
  border-radius: 0.75rem;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  border: 1px solid #f3f4f6;
}

.stat-card {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.card-icon {
  position: absolute;
  top: 1rem;
  right: 1rem;
  width: 3rem;
  height: 3rem;
  opacity: 0.1;
  color: #000;
}
.card-icon svg { width: 100%; height: 100%; }

.stat-card h3 {
  font-size: 0.875rem;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin: 0;
}

.stat-value {
  font-size: 2.25rem;
  font-weight: 700;
  color: #1f2937;
  margin: 0.5rem 0;
}

.subtext {
  font-size: 0.75rem;
  color: #9ca3af;
}

.mini-chart {
  height: 2.5rem;
  margin-top: auto;
}
.mini-chart svg {
  width: 100%;
  height: 100%;
}

.border-l-green { border-left: 4px solid #10b981; }
.border-l-yellow { border-left: 4px solid #f59e0b; }
.text-green { color: #10b981; }
.text-yellow { color: #d97706; }

.bg-gradient {
  background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
  color: white;
}
.text-white { color: white; }
.text-white-opacity { color: rgba(255,255,255,0.8); }

/* Charts Section */
.charts-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 2rem;
}

@media (max-width: 1024px) {
  .charts-grid { grid-template-columns: 1fr; }
}

.card h3 {
  margin: 0 0 1.5rem 0;
  font-weight: 600;
  color: #374151;
}

.doughnut-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 3rem;
}

.doughnut-container {
  position: relative;
  width: 12rem;
  height: 12rem;
}

.doughnut-svg {
  width: 100%;
  height: 100%;
  transform: rotate(-90deg);
}

.circle-bg {
  stroke: #f3f4f6;
  fill: none;
  stroke-width: 3;
}

.circle-progress {
  stroke: #10b981;
  fill: none;
  stroke-width: 3;
  transition: stroke-dasharray 1s ease-out;
}

.doughnut-center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.doughnut-center .total {
  font-size: 2.25rem;
  font-weight: 700;
  color: #1f2937;
}

.doughnut-center .label {
  font-size: 0.75rem;
  color: #6b7280;
  text-transform: uppercase;
}

.legend {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.legend-item {
  display: flex;
  align-items: center;
  font-size: 0.875rem;
  color: #4b5563;
}

.dot {
  width: 0.75rem;
  height: 0.75rem;
  border-radius: 50%;
  margin-right: 0.75rem;
}
.bg-green { background-color: #10b981; }
.bg-gray { background-color: #e5e7eb; }

/* Activity Feed */
.activity-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.activity-item {
  display: flex;
  align-items: start;
}

.activity-icon {
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 1rem;
  flex-shrink: 0;
}

.activity-icon.publish { background-color: #ecfdf5; color: #059669; }
.activity-icon.create { background-color: #eff6ff; color: #2563eb; }
.activity-icon.update { background-color: #fffbeb; color: #d97706; }

.activity-content .message {
  margin: 0;
  font-weight: 500;
  color: #1f2937;
  font-size: 0.875rem;
}

.activity-content .time {
  margin: 0.25rem 0 0 0;
  font-size: 0.75rem;
  color: #9ca3af;
}

.no-activity {
  text-align: center;
  color: #9ca3af;
  font-style: italic;
  padding: 1rem;
}
</style>
