<script setup lang="ts">
import useAppStore from '@/stores/app.ts'
import { useLocaleStore } from '@/stores/locale'

// 预先应用已保存的主题，保证登录页和业务页刷新后保持一致。
useAppStore()
// 预先应用已保存的语言，保证 Element Plus 组件与业务文案的语言一致。
const localeStore = useLocaleStore()
</script>

<template>
  <el-config-provider :locale="localeStore.elementPlusLocale">
    <router-view />
  </el-config-provider>
</template>
