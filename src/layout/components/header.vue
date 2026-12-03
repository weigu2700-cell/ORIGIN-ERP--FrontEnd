<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  ArrowDown,
  Check,
  FullScreen,
  Menu as MenuIcon,
  Moon,
  Refresh,
  Search,
  Setting,
  Sunny,
} from '@element-plus/icons-vue'
import { ClickOutside as vClickOutside, ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useUserStore } from '@/stores/user.ts'
import useAppStore, { type ColorScheme } from '@/stores/app.ts'
import { useLocaleStore } from '@/stores/locale'
import type { AppLocale } from '@/locales'
import OrganizationSwitcher from '@/components/OrganizationSwitcher.vue'
import Breadcrumb from '@/layout/components/breadcrumb.vue'
import NotificationPopover from '@/layout/components/NotificationPopover.vue'
import MessageEntry from '@/layout/components/MessageEntry.vue'
import { usePermissionStore } from '@/stores/permission'
import type { MenuItem, MenuSearchItem } from '@/types/system/menu'
import { isClassIcon } from '@/utils/icon'

defineOptions({ name: 'AppHeader' })

const { t } = useI18n()
const userStore = useUserStore()
const appStore = useAppStore()
const localeStore = useLocaleStore()
const permissionStore = usePermissionStore()
const router = useRouter()

const userInfo = computed(() => userStore.userInfo)
const displayName = computed(() => userInfo.value.realName?.trim() || t('common.user'))
const settingsVisible = ref(false)
const searchKey = ref('')
const searchVisible = ref(false)
const localeOptions: { key: AppLocale; label: string; short: string }[] = [
  { key: 'zh-CN', label: '简体中文', short: '中文' },
  { key: 'en-US', label: 'English', short: 'EN' },
  { key: 'ja-JP', label: '日本語', short: '日本語' },
]
const currentLocale = computed(
  () => localeOptions.find((option) => option.key === localeStore.locale) ?? localeOptions[0]!,
)
const colorOptions: { key: ColorScheme; labelKey: string; color: string }[] = [
  { key: 'office', labelKey: 'header.colorOffice', color: '#245b78' },
  { key: 'blue', labelKey: 'header.colorBlue', color: '#1a73e8' },
  { key: 'teal', labelKey: 'header.colorTeal', color: '#0f766e' },
  { key: 'violet', labelKey: 'header.colorViolet', color: '#6750a4' },
  { key: 'orange', labelKey: 'header.colorOrange', color: '#c2410c' },
]

const flattenMenus = (menus: MenuItem[], parentTitle?: string): MenuSearchItem[] =>
  menus.flatMap((menu) => {
    const children = menu.children?.length ? flattenMenus(menu.children, menu.title) : []
    return children.length > 0
      ? children
      : [{ id: menu.id, title: menu.title, path: menu.path, icon: menu.icon, parentTitle }]
  })

const searchResults = computed(() => {
  const keyword = searchKey.value.trim().toLowerCase()
  if (!keyword) return []
  return flattenMenus(permissionStore.menuList)
    .filter((menu) => `${menu.title} ${menu.parentTitle ?? ''}`.toLowerCase().includes(keyword))
    .slice(0, 8)
})

const handleMenuSelect = (menu: MenuSearchItem) => {
  searchVisible.value = false
  searchKey.value = ''
  router.push(menu.path)
}

const closeSearch = () => {
  searchVisible.value = false
}

const handleRefresh = () => {
  window.location.reload()
}

const handleFullScreen = () => {
  if (document.fullscreenElement) {
    document.exitFullscreen()
  } else {
    document.documentElement.requestFullscreen()
  }
}

const handleUserMenuCommand = (command: 'profile' | 'clear-cache' | 'logout') => {
  if (command === 'profile') {
    router.push({ name: 'profile' })
    return
  }
  if (command === 'clear-cache') {
    window.sessionStorage.clear()
    ElMessage.success(t('header.clearCacheSuccess'))
    return
  }
  userStore.logout()
}

const handleLocaleCommand = (locale: AppLocale) => {
  localeStore.setLocale(locale)
}
</script>

<template>
  <div class="header-container">
    <div class="left">
      <slot />
      <OrganizationSwitcher />
      <Breadcrumb />
    </div>
    <div class="right">
      <div v-click-outside="closeSearch" class="header-search">
        <el-popover
          v-model:visible="searchVisible"
          placement="bottom-end"
          :width="320"
          trigger="manual"
          :teleported="false"
        >
          <template #reference>
            <el-input
              v-model="searchKey"
              :placeholder="t('header.searchPlaceholder')"
              clearable
              @focus="searchVisible = true"
              @click="searchVisible = true"
            >
              <template #suffix>
                <el-icon>
                  <Search />
                </el-icon>
              </template>
            </el-input>
          </template>
          <div class="menu-search-results">
            <button
              v-for="item in searchResults"
              :key="item.id"
              type="button"
              class="menu-search-item"
              @click="handleMenuSelect(item)"
            >
              <span class="menu-search-title">
                <el-icon v-if="item.icon && !isClassIcon(item.icon)" class="menu-search-icon">
                  <component :is="item.icon" />
                </el-icon>
                <i v-else-if="item.icon" :class="['menu-search-icon', item.icon]" />
                <el-icon v-else class="menu-search-icon">
                  <MenuIcon />
                </el-icon>
                <span>{{ item.title }}</span>
              </span>
              <span v-if="item.parentTitle" class="menu-search-parent">{{ item.parentTitle }}</span>
            </button>
            <div v-if="!searchKey.trim()" class="menu-search-empty">{{ t('header.searchEmpty') }}</div>
            <div v-else-if="searchResults.length === 0" class="menu-search-empty">{{ t('header.searchNoResult') }}</div>
          </div>
        </el-popover>
      </div>
      <el-dropdown trigger="click" @command="handleLocaleCommand">
        <button type="button" class="header-locale-button" :aria-label="t('header.language')">
          <span>{{ currentLocale.short }}</span>
          <el-icon class="el-icon--right">
            <ArrowDown />
          </el-icon>
        </button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item
              v-for="option in localeOptions"
              :key="option.key"
              :command="option.key"
              :disabled="localeStore.locale === option.key"
            >
              {{ option.label }}
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
      <el-tooltip
        :content="appStore.themeMode === 'light' ? t('header.toggleDark') : t('header.toggleLight')"
        placement="bottom"
      >
        <el-button
          class="header-icon-button theme-toggle"
          text
          circle
          :aria-label="t('header.toggleTheme')"
          @click="appStore.toggleTheme"
        >
          <el-icon>
            <Moon v-if="appStore.themeMode === 'light'" />
            <Sunny v-else />
          </el-icon>
        </el-button>
      </el-tooltip>
      <div class="header-actions">
        <el-tooltip :content="t('header.message')" placement="bottom">
          <MessageEntry />
        </el-tooltip>
        <el-tooltip :content="t('header.notification')" placement="bottom">
          <span class="notification-tooltip-target">
            <NotificationPopover />
          </span>
        </el-tooltip>
        <el-tooltip :content="t('header.refreshPage')" placement="bottom">
          <el-button
            class="header-icon-button"
            text
            circle
            :aria-label="t('header.refreshPage')"
            @click="handleRefresh"
          >
            <el-icon>
              <Refresh />
            </el-icon>
          </el-button>
        </el-tooltip>
        <el-tooltip :content="t('header.fullscreen')" placement="bottom">
          <el-button
            class="header-icon-button"
            text
            circle
            :aria-label="t('header.fullscreen')"
            @click="handleFullScreen"
          >
            <el-icon>
              <FullScreen />
            </el-icon>
          </el-button>
        </el-tooltip>
        <el-tooltip :content="t('header.appearance')" placement="bottom">
          <el-button
            class="header-icon-button"
            text
            circle
            :aria-label="t('header.appearance')"
            @click="settingsVisible = true"
          >
            <el-icon>
              <Setting />
            </el-icon>
          </el-button>
        </el-tooltip>
      </div>
      <el-dropdown @command="handleUserMenuCommand">
        <button type="button" class="user-menu" :aria-label="t('header.accountMenu', { name: displayName })">
          <el-avatar :size="32" class="user-avatar">{{ displayName.slice(0, 1) }}</el-avatar>
          <span class="name">{{ displayName }}</span>
          <el-icon class="el-icon--right">
            <ArrowDown />
          </el-icon>
        </button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item v-if="userStore.businessAvailable" command="profile">
              {{ t('header.profile') }}
            </el-dropdown-item>
            <el-dropdown-item command="clear-cache">{{ t('header.clearCache') }}</el-dropdown-item>
            <el-dropdown-item command="logout" divided>{{ t('header.logout') }}</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
  <el-drawer v-model="settingsVisible" :title="t('header.settingsTitle')" size="320px">
    <div class="theme-settings">
      <section class="settings-section">
        <div class="settings-label">{{ t('header.themeMode') }}</div>
        <el-radio-group v-model="appStore.themeMode" class="mode-switch">
          <el-radio-button label="light">{{ t('header.light') }}</el-radio-button>
          <el-radio-button label="dark">{{ t('header.dark') }}</el-radio-button>
        </el-radio-group>
      </section>
      <section class="settings-section">
        <div class="settings-label">{{ t('header.colorScheme') }}</div>
        <div class="scheme-grid">
          <button
            v-for="option in colorOptions"
            :key="option.key"
            class="scheme-option"
            :class="{ 'is-active': appStore.colorScheme === option.key }"
            type="button"
            @click="appStore.setColorScheme(option.key)"
          >
            <span class="scheme-swatch" :style="{ backgroundColor: option.color }">
              <el-icon v-if="appStore.colorScheme === option.key">
                <Check />
              </el-icon>
            </span>
            <span>{{ t(option.labelKey) }}</span>
          </button>
        </div>
      </section>
      <p class="settings-note">{{ t('header.settingsNote') }}</p>
    </div>
  </el-drawer>
</template>

<style scoped>
.header-container {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-width: 0;

  .left {
    display: flex;
    align-items: center;
    gap: 12px;
    flex: 1 1 0;
    min-width: 0;
    overflow: hidden;
    line-height: normal;
  }

  .right {
    flex: 0 0 auto;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 8px;

    .header-search {
      width: 250px;
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 2px;
    }

    .header-icon-button {
      width: 34px;
      height: 34px;
      color: var(--text-secondary);
      font-size: 17px;
    }

    .header-icon-button:hover {
      color: var(--el-color-primary);
      background: var(--color-primary-soft);
    }

    .header-locale-button {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      height: 34px;
      padding: 0 10px;
      color: var(--text-secondary);
      background: transparent;
      border: 0;
      border-radius: var(--radius-control);
      font: inherit;
      font-size: 13px;
      cursor: pointer;
    }

    .header-locale-button:hover {
      color: var(--el-color-primary);
      background: var(--color-primary-soft);
    }

    .user-menu {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      color: var(--text-primary);
      cursor: pointer;
      background: transparent;
      border: 0;
      font: inherit;
      border-radius: var(--radius-control);
    }

    .user-avatar {
      background: var(--surface-soft);
      color: var(--text-primary);
      font-weight: 600;
    }

    .name {
      max-width: 110px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
}

.theme-settings {
  color: var(--text-primary);
}

.notification-tooltip-target {
  display: inline-flex;
}

.menu-search-results {
  min-height: 40px;
  max-height: 360px;
  overflow-y: auto;
}

.menu-search-item {
  display: flex;
  width: 100%;
  min-height: 42px;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 10px;
  border: 0;
  border-radius: 6px;
  color: var(--text-primary);
  background: transparent;
  cursor: pointer;
  text-align: left;
}

.menu-search-item:hover,
.menu-search-item:focus-visible {
  background: var(--color-primary-soft);
  outline: none;
}

.menu-search-title {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 8px;
  overflow: hidden;
  font-size: 14px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.menu-search-title span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.menu-search-icon {
  flex: 0 0 auto;
  color: var(--color-primary);
  font-size: 16px;
}

.menu-search-parent {
  flex: 0 0 auto;
  color: var(--text-secondary);
  font-size: 12px;
}

.menu-search-empty {
  padding: 18px 10px;
  color: var(--text-secondary);
  font-size: 13px;
  text-align: center;
}

.settings-section {
  margin-bottom: 12px;
  padding: 12px;
  border-radius: var(--radius-panel);
  background: var(--surface-soft);
}

.settings-label {
  margin-bottom: 12px;
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 600;
}

.mode-switch {
  width: 100%;
  display: flex;
}

.mode-switch :deep(.el-radio-button) {
  flex: 1;
}

.mode-switch :deep(.el-radio-button__inner) {
  width: 100%;
}

.scheme-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.scheme-option {
  min-height: 72px;
  padding: 12px 10px;
  display: flex;
  align-items: center;
  gap: 9px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--panel-background);
  color: var(--text-secondary);
  font-size: 12px;
  cursor: pointer;
  transition:
    border-color 0.2s,
    background-color 0.2s;
}

.scheme-option:hover,
.scheme-option.is-active {
  border-color: var(--el-color-primary);
  background: var(--color-primary-soft);
  color: var(--el-color-primary);
}

.scheme-swatch {
  width: 24px;
  height: 24px;
  flex: 0 0 24px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  color: #fff;
}

.settings-note {
  margin: 0;
  color: var(--text-secondary);
  font-size: 12px;
  line-height: 1.7;
}

@media (max-width: 1440px) {
  .header-container .right .header-search {
    width: 180px;
  }
}

@media (max-width: 1200px) {
  .header-container .right .header-search {
    width: 150px;
  }

  .header-container .right {
    gap: 8px;
  }
}

@media (max-width: 960px) {
  .header-container .right .name {
    display: none;
  }

  .header-container .right .header-icon-button[aria-label='全屏'],
  .header-container .right .header-icon-button[aria-label='刷新页面'] {
    display: none;
  }
}

@media (max-width: 760px) {
  .header-container {
    flex-wrap: wrap;
    gap: 6px;
    padding-block: 7px;
  }

  .header-container .left,
  .header-container .right {
    flex: 1 1 100%;
    gap: 5px;
  }

  .header-container .right .header-search {
    flex: 1;
    min-width: 0;
  }

  .header-container .right .header-icon-button,
  .header-container :deep(.nav-toggle) {
    width: 32px;
    padding: 0;
  }
}
</style>
