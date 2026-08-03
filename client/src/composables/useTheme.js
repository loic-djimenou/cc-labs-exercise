import { computed, ref } from 'vue'

const STORAGE_KEY = 'app-theme'
const THEMES = ['light', 'dark']

const systemPrefersDark = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-color-scheme: dark)').matches

const readStoredTheme = () => {
  const saved = localStorage.getItem(STORAGE_KEY)
  return THEMES.includes(saved) ? saved : null
}

// Explicit user choice wins; otherwise follow the OS preference.
const currentTheme = ref(readStoredTheme() || (systemPrefersDark() ? 'dark' : 'light'))

// Whether the user has pinned a theme. While false we keep tracking the OS.
const hasExplicitChoice = ref(readStoredTheme() !== null)

const applyTheme = (theme) => {
  document.documentElement.setAttribute('data-theme', theme)
}

// Applied at module load so the correct palette is in place before first paint.
applyTheme(currentTheme.value)

if (typeof window !== 'undefined' && window.matchMedia) {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (hasExplicitChoice.value) return
    currentTheme.value = e.matches ? 'dark' : 'light'
    applyTheme(currentTheme.value)
  })
}

export function useTheme() {
  const isDark = computed(() => currentTheme.value === 'dark')

  const setTheme = (theme) => {
    if (!THEMES.includes(theme) || theme === currentTheme.value) return

    currentTheme.value = theme
    hasExplicitChoice.value = true
    localStorage.setItem(STORAGE_KEY, theme)

    // Enable colour transitions only for the duration of the flip, so the
    // initial page load and unrelated animations stay snappy.
    const root = document.documentElement
    root.classList.add('theme-transition')
    applyTheme(theme)
    window.setTimeout(() => root.classList.remove('theme-transition'), 250)
  }

  const toggleTheme = () => setTheme(isDark.value ? 'light' : 'dark')

  return {
    currentTheme: computed(() => currentTheme.value),
    isDark,
    setTheme,
    toggleTheme
  }
}
