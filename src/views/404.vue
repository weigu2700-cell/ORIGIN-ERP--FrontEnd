<script setup lang="ts">
import { ArrowRight } from '@element-plus/icons-vue'
import { RouterLink, useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <div class="not-found">
    <header class="brand">
      <img src="/origin-manufacturing-logo.svg" alt="" width="32" height="32" />
      <span>原点智造 ERP</span>
    </header>

    <main class="error-panel" aria-labelledby="error-title">
      <div class="error-graphic" aria-hidden="true">
        <span class="error-code">404</span>
        <div class="route-line">
          <span />
          <span />
          <span />
        </div>
      </div>
      <div class="error-content">
        <h1 id="error-title">找不到这个页面</h1>
        <p>链接可能已失效。返回工作台后，可从菜单重新打开。</p>
        <div class="route-detail">
          <span>访问地址</span>
          <code>{{ route.path }}</code>
        </div>
        <RouterLink class="return-link" :to="{ name: 'home' }" replace>
          返回工作台
          <ArrowRight aria-hidden="true" />
        </RouterLink>
      </div>
    </main>
  </div>
</template>

<style scoped>
.not-found {
  --readable-secondary: color-mix(in srgb, var(--text-secondary) 72%, var(--text-primary));
  min-height: 100dvh;
  display: grid;
  grid-template-rows: auto 1fr;
  color: var(--text-primary);
  background: var(--page-background);
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: var(--header-height);
  padding-inline: clamp(20px, 5vw, 72px);
  border-bottom: 1px solid var(--border-color);
  background: var(--panel-background);
  font-size: 15px;
  font-weight: 650;
}

.error-panel {
  align-self: center;
  justify-self: center;
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1fr);
  width: min(920px, calc(100% - 48px));
  margin-block: 32px;
  overflow: hidden;
  border: 1px solid var(--border-color);
  border-radius: 12px;
  background: var(--panel-background);
  box-shadow: var(--shadow-panel);
}

.error-graphic {
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 20px;
  padding: 40px 20px;
  border-right: 1px solid var(--border-color);
  color: color-mix(in srgb, var(--color-primary) 62%, var(--text-primary));
  background-color: color-mix(in srgb, var(--color-primary) 8%, var(--panel-background));
  background-image:
    linear-gradient(to right, color-mix(in srgb, var(--color-primary) 13%, transparent) 1px, transparent 1px),
    linear-gradient(to bottom, color-mix(in srgb, var(--color-primary) 13%, transparent) 1px, transparent 1px);
  background-size: 22px 22px;
}

.error-code {
  font-size: clamp(4rem, 11vw, 8.25rem);
  font-weight: 720;
  font-variant-numeric: tabular-nums;
  line-height: 1;
  letter-spacing: -0.07em;
}

.route-line {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 44%;
  height: 1px;
  background: linear-gradient(to right, currentColor 0 50%, transparent 50% 62%, currentColor 62% 100%);
}

.route-line span {
  width: 9px;
  height: 9px;
  border: 1px solid currentColor;
  border-radius: 50%;
  background: var(--panel-background);
}

.route-line span:nth-child(2) {
  background: currentColor;
}

.error-content {
  min-width: 0;
  padding: clamp(28px, 5vw, 60px);
}

.error-content h1 {
  font-size: clamp(1.55rem, 3vw, 2rem);
  line-height: 1.28;
}

.error-content p {
  margin-top: 12px;
  color: var(--readable-secondary);
  line-height: 1.7;
}

.route-detail {
  display: grid;
  gap: 6px;
  margin: 22px 0;
  padding: 12px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--page-background);
  color: var(--readable-secondary);
  font-size: 12px;
}

.route-detail code {
  color: var(--text-primary);
  font-size: 13px;
  overflow-wrap: anywhere;
}

.return-link {
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  gap: 10px;
  padding: 0 15px;
  border-radius: 8px;
  background: var(--color-primary);
  color: #fff;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
}

.return-link:hover {
  background: var(--el-color-primary-dark-2);
}

.return-link:focus-visible {
  outline: 2px solid var(--text-primary);
  outline-offset: 3px;
}

.return-link svg {
  width: 16px;
  height: 16px;
}

@media (max-width: 640px) {
  .error-panel {
    grid-template-columns: minmax(0, 1fr);
    width: calc(100% - 32px);
    margin-block: 20px;
  }

  .error-graphic {
    gap: 15px;
    padding: 28px 20px;
    border-right: 0;
    border-bottom: 1px solid var(--border-color);
  }
}
</style>
