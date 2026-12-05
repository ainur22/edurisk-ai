import { useSyncExternalStore } from 'react'

const listeners = new Set()

function getTheme() {
  return localStorage.getItem('theme') === 'dark'
    ? 'dark'
    : 'light'
}

function subscribe(listener) {
  listeners.add(listener)

  return () => listeners.delete(listener)
}

function setTheme(value) {
  const theme = value === 'dark' ? 'dark' : 'light'

  localStorage.setItem('theme', theme)
  document.documentElement.dataset.theme = theme

  listeners.forEach(listener => listener())
}

document.documentElement.dataset.theme = getTheme()

window.addEventListener('storage', event => {
  if (event.key === 'theme' || event.key === null) {
    document.documentElement.dataset.theme = getTheme()
    listeners.forEach(listener => listener())
  }
})

export default function useTheme() {
  const theme = useSyncExternalStore(subscribe, getTheme)

  return [theme, setTheme]
}