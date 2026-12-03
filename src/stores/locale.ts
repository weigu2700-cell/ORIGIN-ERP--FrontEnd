import { defineStore } from 'pinia'
import { computed } from 'vue'
import type { Language } from 'element-plus/es/locale'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import en from 'element-plus/es/locale/lang/en'
import ja from 'element-plus/es/locale/lang/ja'
import { getLocalStorage, setLocalStorage } from '@/utils/storage'
import i18n, { DEFAULT_LOCALE, isAppLocale, LOCALE_STORAGE_KEY, type AppLocale } from '@/locales'

const elementPlusLocales: Record<AppLocale, Language> = {
  'zh-CN': zhCn,
  'en-US': en,
  'ja-JP': ja,
}

export const useLocaleStore = defineStore('locale', () => {
  const stored = getLocalStorage(LOCALE_STORAGE_KEY)
  if (isAppLocale(stored)) {
    i18n.global.locale.value = stored
  } else {
    i18n.global.locale.value = DEFAULT_LOCALE
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = i18n.global.locale.value
  }

  const locale = computed<AppLocale>(() => i18n.global.locale.value as AppLocale)
  const elementPlusLocale = computed<Language>(() => elementPlusLocales[locale.value])

  const setLocale = (next: AppLocale) => {
    if (!elementPlusLocales[next]) return
    i18n.global.locale.value = next
    setLocalStorage(LOCALE_STORAGE_KEY, next)
    if (typeof document !== 'undefined') {
      document.documentElement.lang = next
    }
  }

  return { locale, elementPlusLocale, setLocale }
})
