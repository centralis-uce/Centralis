<script setup lang="ts">
import { computed, ref } from 'vue';

type Category = 'All' | 'Platform' | 'Academic' | 'Security';

interface AnnouncementItem {
  id: string;
  title: string;
  summary: string;
  category: Exclude<Category, 'All'>;
  updatedAt: string;
  badge: string;
}

const categories: Category[] = ['All', 'Platform', 'Academic', 'Security'];
const activeCategory = ref<Category>('All');
const expandedId = ref<string>('ann-1');

const services = [
  { name: 'Spring Boot API', status: 'Operational', detail: 'PostgreSQL + ChromaDB v2' },
  { name: 'RAG Document Engine', status: 'Operational', detail: 'Apache PDFBox 3.0.4' },
  { name: 'Payment Sandbox', status: 'Operational', detail: 'Stripe / PayPal test mode' },
  { name: 'Observability', status: 'Operational', detail: 'Sentry + Actuator health' }
];

const announcements: AnnouncementItem[] = [
  {
    id: 'ann-1',
    title: 'Grounded PDF RAG with Apache PDFBox',
    summary:
      'Uploaded UCE study PDFs are parsed into clean text chunks and indexed in ChromaDB for citation-backed answers.',
    category: 'Academic',
    updatedAt: 'Sprint 6',
    badge: 'RAG v2'
  },
  {
    id: 'ann-2',
    title: 'Pro Scholar Payment Sandbox Enabled',
    summary:
      'Students can preview storage plans, run Stripe/PayPal sandbox checkout, and view downloadable payment receipts.',
    category: 'Platform',
    updatedAt: 'Sprint 6',
    badge: 'Sandbox'
  },
  {
    id: 'ann-3',
    title: 'Institutional @uce.edu.ec Domain Guard',
    summary:
      'Authentication enforces @uce.edu.ec email verification, rate limiting, and fail-fast secret validation.',
    category: 'Security',
    updatedAt: 'Sprint 5-6',
    badge: 'Hardened'
  }
];

const filteredAnnouncements = computed(() =>
  activeCategory.value === 'All'
    ? announcements
    : announcements.filter((item) => item.category === activeCategory.value)
);

function toggleExpand(id: string) {
  expandedId.value = expandedId.value === id ? '' : id;
}
</script>

<template>
  <main class="mfe-root">
    <header class="mfe-header">
      <div>
        <span class="mfe-pill">Vue 3 Microfrontend · @centralis/mfe-status</span>
        <h1 class="mfe-title">Workspace Status &amp; Announcements</h1>
        <p class="mfe-subtitle">
          Isolated Vue 3 module integrated into the Centralis React shell.
        </p>
      </div>
      <span class="mfe-health-badge">All Systems Operational</span>
    </header>

    <section class="mfe-grid" aria-label="Service status overview">
      <article v-for="svc in services" :key="svc.name" class="mfe-stat-card">
        <div class="mfe-stat-top">
          <span class="mfe-dot" aria-hidden="true"></span>
          <span class="mfe-stat-status">{{ svc.status }}</span>
        </div>
        <h2 class="mfe-stat-name">{{ svc.name }}</h2>
        <p class="mfe-stat-detail">{{ svc.detail }}</p>
      </article>
    </section>

    <section class="mfe-panel" aria-label="Announcements and FAQ">
      <div class="mfe-panel-head">
        <h2 class="mfe-section-title">Platform Announcements &amp; FAQ</h2>
        <div class="mfe-tabs" role="tablist" aria-label="Filter announcements">
          <button
            v-for="cat in categories"
            :key="cat"
            type="button"
            role="tab"
            :aria-selected="activeCategory === cat"
            :class="['mfe-tab', { 'mfe-tab-active': activeCategory === cat }]"
            @click="activeCategory = cat"
          >
            {{ cat }}
          </button>
        </div>
      </div>

      <div class="mfe-list">
        <article
          v-for="item in filteredAnnouncements"
          :key="item.id"
          class="mfe-item"
        >
          <button
            type="button"
            class="mfe-item-trigger"
            :aria-expanded="expandedId === item.id"
            @click="toggleExpand(item.id)"
          >
            <div class="mfe-item-left">
              <span class="mfe-badge">{{ item.badge }}</span>
              <span class="mfe-item-title">{{ item.title }}</span>
            </div>
            <span class="mfe-item-meta">{{ item.updatedAt }}</span>
          </button>
          <p v-if="expandedId === item.id" class="mfe-item-body">
            {{ item.summary }}
          </p>
        </article>
      </div>
    </section>
  </main>
</template>

<style scoped>
.mfe-root {
  font-family: Inter, system-ui, -apple-system, sans-serif;
  background-color: #f7f5f0;
  color: #1f2328;
  padding: 20px;
  min-height: 100vh;
  box-sizing: border-box;
}

.mfe-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 18px;
}

.mfe-pill {
  display: inline-block;
  font-size: 11px;
  font-weight: 600;
  color: #b4502a;
  background-color: #fbf2ee;
  border: 1px solid #d9d4c7;
  border-radius: 999px;
  padding: 3px 10px;
  margin-bottom: 6px;
}

.mfe-title {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: #1f2328;
}

.mfe-subtitle {
  margin: 4px 0 0;
  font-size: 12px;
  color: #6b6f76;
}

.mfe-health-badge {
  font-size: 12px;
  font-weight: 600;
  color: #065f46;
  background-color: #ecfdf5;
  border: 1px solid #a7f3d0;
  border-radius: 8px;
  padding: 6px 12px;
}

.mfe-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 12px;
  margin-bottom: 18px;
}

.mfe-stat-card {
  background: #ffffff;
  border: 1px solid #d9d4c7;
  border-radius: 12px;
  padding: 14px;
}

.mfe-stat-top {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 6px;
}

.mfe-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: #10b981;
}

.mfe-stat-status {
  font-size: 11px;
  font-weight: 600;
  color: #065f46;
}

.mfe-stat-name {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #1f2328;
}

.mfe-stat-detail {
  margin: 4px 0 0;
  font-size: 12px;
  color: #6b6f76;
}

.mfe-panel {
  background: #ffffff;
  border: 1px solid #d9d4c7;
  border-radius: 12px;
  padding: 16px;
}

.mfe-panel-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
}

.mfe-section-title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: #1f2328;
}

.mfe-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.mfe-tab {
  border: 1px solid #d9d4c7;
  background: #f7f5f0;
  color: #1f2328;
  font-size: 12px;
  font-weight: 500;
  padding: 5px 10px;
  border-radius: 8px;
  cursor: pointer;
}

.mfe-tab-active {
  background: #fbf2ee;
  border-color: #b4502a;
  color: #b4502a;
  font-weight: 600;
}

.mfe-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mfe-item {
  border: 1px solid #d9d4c7;
  border-radius: 10px;
  background: #f7f5f0;
  overflow: hidden;
}

.mfe-item-trigger {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  background: transparent;
  border: none;
  padding: 12px 14px;
  text-align: left;
  cursor: pointer;
}

.mfe-item-left {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.mfe-badge {
  font-size: 11px;
  font-weight: 600;
  background: #b4502a;
  color: #ffffff;
  border-radius: 6px;
  padding: 2px 7px;
}

.mfe-item-title {
  font-size: 13px;
  font-weight: 600;
  color: #1f2328;
}

.mfe-item-meta {
  font-size: 11px;
  color: #6b6f76;
}

.mfe-item-body {
  margin: 0;
  padding: 0 14px 12px;
  font-size: 12px;
  line-height: 1.5;
  color: #1f2328;
}
</style>
