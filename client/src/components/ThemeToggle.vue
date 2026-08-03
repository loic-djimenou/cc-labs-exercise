<template>
  <button
    type="button"
    class="theme-toggle"
    :aria-label="isDark ? t('theme.switchToLight') : t('theme.switchToDark')"
    :title="isDark ? t('theme.switchToLight') : t('theme.switchToDark')"
    :aria-pressed="isDark"
    @click="toggleTheme"
  >
    <svg
      v-if="isDark"
      width="18"
      height="18"
      viewBox="0 0 20 20"
      fill="none"
      class="theme-icon"
    >
      <path
        d="M17 10.5C16.4 14.1 13.2 17 9.4 17C5.1 17 1.6 13.5 1.6 9.2C1.6 5.4 4.5 2.2 8.1 1.6C6.9 3.1 6.3 4.9 6.3 6.9C6.3 11.1 9.7 14.5 13.9 14.5C15 14.5 16 14.2 17 13.7"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
    <svg
      v-else
      width="18"
      height="18"
      viewBox="0 0 20 20"
      fill="none"
      class="theme-icon"
    >
      <circle cx="10" cy="10" r="3.5" stroke="currentColor" stroke-width="1.5"/>
      <path d="M10 1.5V3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M10 16.5V18.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M18.5 10H16.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M3.5 10H1.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M15.8 4.2L14.4 5.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M5.6 14.4L4.2 15.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M15.8 15.8L14.4 14.4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M5.6 5.6L4.2 4.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    </svg>
  </button>
</template>

<script setup>
import { useI18n } from '../composables/useI18n'
import { useTheme } from '../composables/useTheme'

const { t } = useI18n()
const { isDark, toggleTheme } = useTheme()
</script>

<style scoped>
.theme-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background: transparent;
  border: 1px solid var(--border);
  border-radius: 6px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.theme-toggle:hover {
  background: var(--bg-muted);
  color: var(--text-primary);
}

.theme-toggle:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.theme-icon {
  flex-shrink: 0;
}
</style>
