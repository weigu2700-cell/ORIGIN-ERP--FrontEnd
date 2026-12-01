<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { useRoute } from 'vue-router'
import { Menu } from '@element-plus/icons-vue'
import Header from './components/header.vue'
import Aside from './components/sidebar.vue'
import Fold from './components/fold.vue'
import useAppStore from '@/stores/app.ts'
import useNotificationStore from '@/stores/notification'
import { useChatStore } from '@/stores/chat'
import { connectWebSocket, disconnectWebSocket } from '@/utils/websocket'

import { useUserStore } from '@/stores/user'
import OrganizationUnavailable from '@/components/OrganizationUnavailable.vue'
const userStore = useUserStore()
const appStore = useAppStore()
const notificationStore = useNotificationStore()
const chatStore = useChatStore()
const route = useRoute()
const mobile = useMediaQuery('(max-width: 760px)')
const navigationOpen = ref(false)
const workspaceMain = ref<HTMLElement>()

watch(
  () => route.fullPath,
  () => {
    navigationOpen.value = false
  },
)
watch(mobile, (isMobile) => {
  if (!isMobile) navigationOpen.value = false
})

watch(
  () => [userStore.businessAvailable, userStore.token, userStore.sessionLoaded] as const,
  ([available, token, loaded]) => {
    if (!available || !token || !loaded) {
      disconnectWebSocket()
      chatStore.reset()
      return
    }
    connectWebSocket()
    if (!chatStore.ready && !chatStore.disabledReason) void chatStore.bootstrap()
    void notificationStore.initialize().catch((error) => {
      console.error('通知初始化失败：', error)
    })
  },
  { immediate: true },
)
onBeforeUnmount(() => {
  disconnectWebSocket()
  chatStore.reset()
})
</script>

<template>
  <div class="basic-layout" :class="{ 'is-collapsed': appStore.isFold, 'is-mobile': mobile }">
    <a class="skip-link" href="#workspace-main" @click.prevent="workspaceMain?.focus()">跳到工作区</a>
    <el-header class="header workspace-glass">
      <Header>
        <el-button
          v-if="mobile && userStore.businessAvailable"
          class="nav-toggle"
          text
          :icon="Menu"
          aria-label="打开业务导航"
          aria-haspopup="dialog"
          :aria-expanded="navigationOpen"
          @click="navigationOpen = true"
        />
      </Header>
    </el-header>
    <el-aside v-if="!mobile" class="aside workspace-glass">
      <div class="brand" :class="{ 'brand--collapsed': appStore.isFold }">
        <img class="brand-mark" src="/origin-manufacturing-logo.svg" :alt="appStore.isFold ? '原点智造 ERP' : ''" />
        <div v-if="!appStore.isFold" class="brand-copy">
          <strong>原点智造</strong>
          <span>ORIGIN ERP</span>
        </div>
      </div>
      <div v-if="!appStore.isFold && userStore.businessAvailable" class="sidebar-caption">业务导航</div>
      <Aside v-if="userStore.businessAvailable" :compact="appStore.isFold" />
      <div v-else class="sidebar-caption">组织主页</div>
      <Fold />
    </el-aside>
    <main id="workspace-main" ref="workspaceMain" class="main" tabindex="-1">
      <div v-if="!userStore.sessionLoaded" role="status">正在加载组织…</div>
      <OrganizationUnavailable v-else-if="!userStore.businessAvailable" />
      <router-view v-else v-slot="{ Component, route }">
        <transition name="route-page">
          <div :key="`${userStore.token}:${route.fullPath}`" class="route-page">
            <component :is="Component" />
          </div>
        </transition>
      </router-view>
    </main>
    <el-drawer
      v-if="mobile && userStore.businessAvailable"
      v-model="navigationOpen"
      direction="ltr"
      size="min(300px, 86vw)"
      title="业务导航"
      append-to-body
    >
      <Aside />
    </el-drawer>
  </div>
</template>

<style scoped>
.basic-layout {
  --layout-aside: var(--aside-width);
  width: 100%;
  height: 100vh;
  height: 100dvh;
  display: grid;
  grid-template-columns: var(--layout-aside) minmax(0, 1fr);
  grid-template-rows: var(--header-height) minmax(0, 1fr);
  grid-template-areas:
    'aside header'
    'aside main';
  gap: var(--workspace-gap) 18px;
  padding: var(--workspace-inset);
  background: radial-gradient(ellipse at 5% 0, var(--workspace-wash), transparent 46rem), var(--page-background);
}

.basic-layout.is-collapsed {
  --layout-aside: var(--aside-collapse-width);
}

.basic-layout.is-mobile {
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: auto minmax(0, 1fr);
  grid-template-areas: 'header' 'main';
}

.skip-link {
  position: fixed;
  z-index: 6;
  top: var(--workspace-inset);
  left: var(--workspace-inset);
  padding: 8px 12px;
  border-radius: var(--radius-control);
  color: var(--text-primary);
  background: var(--panel-background);
  transform: translateY(-160%);
}

.skip-link:focus {
  transform: none;
}

.header {
  grid-area: header;
  min-width: 0;
  width: 100%;
  height: 100%;
  padding: 0 12px;
  position: relative;
  z-index: 2;
}

.aside {
  grid-area: aside;
  width: 100%;
  height: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  padding: 0 8px;
  border-radius: 20px;
}

.brand {
  position: relative;
  height: var(--header-height);
  flex: 0 0 var(--header-height);
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 0 9px;
  color: var(--text-primary);
  overflow: hidden;
}

.brand--collapsed {
  justify-content: center;
  padding: 0;
}

.brand-mark {
  width: 31px;
  height: 31px;
  flex: 0 0 31px;
  display: grid;
  place-items: center;
  border-radius: 7px;
  box-shadow: none;
}

.brand-copy {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
  white-space: nowrap;
}

.brand-copy strong {
  font-size: 15px;
  letter-spacing: 0.2px;
}

.brand-copy span {
  color: var(--text-secondary);
  font-size: 10px;
  letter-spacing: 0.08em;
}

.sidebar-caption {
  padding: 12px 9px 7px;
  color: var(--text-secondary);
  font-size: 11px;
}

.main {
  grid-area: main;
  position: relative;
  padding: 0;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: auto;
}

.main:focus-visible {
  outline: 2px solid var(--el-color-primary);
  outline-offset: -2px;
}

.route-page {
  height: 100%;
  min-height: 100%;
}

.route-page-enter-active,
.route-page-leave-active {
  transition:
    opacity 180ms ease,
    transform 180ms ease;
}

.route-page-leave-active {
  position: absolute;
  inset: 0;
}

.route-page-enter-from {
  opacity: 0;
  transform: translateY(8px);
}

.route-page-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

@media (prefers-reduced-motion: reduce) {
  .route-page-enter-active,
  .route-page-leave-active {
    transition: none;
  }
}
</style>
