<script setup lang="ts">
import { usePermissionStore } from '@/stores/permission.ts'
import { useRouter } from 'vue-router'
import { computed } from 'vue'
import SidebarItems from './sidebarItems.vue'
import type { MenuItem } from '@/types/system/menu.ts'

defineOptions({ name: 'AppSidebar' })

const props = withDefaults(
  defineProps<{
    menus?: MenuItem[]
    depth?: number
    compact?: boolean
  }>(),
  {
    depth: 0,
  },
)

const router = useRouter()
const permissionStore = usePermissionStore()

const filterVisibleMenus = (menus: MenuItem[]): MenuItem[] =>
  menus
    .filter((menu) => menu.visible !== 0)
    .map((menu) => ({ ...menu, children: menu.children ? filterVisibleMenus(menu.children) : undefined }))

const menuList = computed<MenuItem[]>(() => {
  const menus = filterVisibleMenus(props.menus ?? permissionStore.menuList)
  // 工作台是最常用的入口，固定在一级菜单第一位；其余菜单保留后端返回顺序。
  if (props.depth !== 0) return menus
  const isWorkbench = (menu: MenuItem) => {
    const normalizedPath = menu.path.replace(/^\//, '')
    return menu.name === 'home' || normalizedPath === 'home' || menu.title === '工作台' || menu.title === '首页'
  }
  const workbenchIndex = menus.findIndex(isWorkbench)
  if (workbenchIndex <= 0) return menus
  const workbench = menus[workbenchIndex]
  if (!workbench) return menus
  return [workbench, ...menus.slice(0, workbenchIndex), ...menus.slice(workbenchIndex + 1)]
})
</script>

<template>
  <el-scrollbar class="sidebar-scrollbar">
    <el-menu
      class="erp-menu"
      aria-label="业务菜单"
      :default-active="router.currentRoute.value.path"
      router
      :collapse="props.compact"
    >
      <SidebarItems :menus="menuList" :compact="props.compact" />
    </el-menu>
  </el-scrollbar>
</template>

<style>
.sidebar-scrollbar {
  flex: 1;
  min-height: 0;
}

.erp-menu,
.erp-menu-popper {
  --el-menu-bg-color: transparent;
  --el-menu-text-color: var(--text-secondary);
  --el-menu-active-color: var(--text-primary);
  --el-menu-hover-bg-color: var(--button-hover);
  --el-menu-item-height: 39px;
  --el-menu-sub-item-height: 37px;
  --el-menu-base-level-padding: 10px;
}

.erp-menu,
.erp-menu .el-menu {
  border-right: 0;
}

.erp-menu .el-menu-item,
.erp-menu .el-sub-menu__title,
.erp-menu-popper .el-menu-item,
.erp-menu-popper .el-sub-menu__title {
  margin-block: 2px;
  border-radius: var(--radius-control);
  font-size: 13px;
}

.erp-menu .el-menu-item.is-active,
.erp-menu-popper .el-menu-item.is-active {
  background: color-mix(in srgb, var(--el-color-primary) 12%, var(--surface-soft));
  color: var(--text-primary);
  font-weight: 650;
}

.erp-menu .el-sub-menu.is-active > .el-sub-menu__title {
  color: var(--text-primary);
}

.erp-menu .menu-icon,
.erp-menu-popper .menu-icon {
  width: 20px;
  margin-right: 8px;
  font-size: 17px;
  text-align: center;
  flex-shrink: 0;
}

.erp-menu.el-menu--collapse {
  width: 100%;
}

.erp-menu.el-menu--collapse > .el-menu-item .el-menu-tooltip__trigger,
.erp-menu.el-menu--collapse > .el-menu-item,
.erp-menu.el-menu--collapse > .el-sub-menu > .el-sub-menu__title {
  height: 56px;
  padding: 0 !important;
  flex-direction: column;
  justify-content: center;
  gap: 3px;
  line-height: normal;
}

.erp-menu.el-menu--collapse .el-sub-menu.is-active > .el-sub-menu__title {
  background: var(--surface-soft);
}

.erp-menu.el-menu--collapse .menu-icon {
  margin: 0;
}

.erp-menu.el-menu--collapse .compact-label {
  display: block;
  width: 100%;
  overflow: hidden;
  font-size: 11px;
  line-height: 16px;
  text-align: center;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.erp-menu-popper .el-menu--popup {
  --el-menu-bg-color: var(--panel-background);
  min-width: 180px;
  padding: 4px;
  border-radius: var(--radius-control);
}
</style>
