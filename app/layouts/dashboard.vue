<template>
  <v-app>
    <!-- Top App Bar -->
    <v-app-bar color="primary" density="comfortable">
      <template #prepend>
        <v-app-bar-nav-icon @click="drawer = !drawer" />
      </template>

      <v-app-bar-title>
        <div class="d-flex align-center">
          <v-icon icon="mdi-clipboard-text" class="mr-2" />
          <span class="font-weight-bold">Transcription Portal</span>
        </div>
      </v-app-bar-title>

      <template #append>
        <!-- User Menu -->
        <v-menu>
          <template #activator="{ props }">
            <v-btn
              v-bind="props"
              variant="text"
              class="text-none"
            >
              <v-avatar color="secondary" size="32" class="mr-2">
                <span class="text-body-2">{{ userInitials }}</span>
              </v-avatar>
              <span class="d-none d-sm-inline">{{ authStore.fullName }}</span>
              <v-icon icon="mdi-chevron-down" size="small" class="ml-1" />
            </v-btn>
          </template>

          <v-list min-width="200">
            <v-list-item>
              <v-list-item-title class="font-weight-medium">
                {{ authStore.fullName }}
              </v-list-item-title>
              <v-list-item-subtitle>
                {{ authStore.user?.email }}
              </v-list-item-subtitle>
            </v-list-item>

            <v-divider />

            <v-list-item @click="toggleTheme">
              <template #prepend>
                <v-icon :icon="isDark ? 'mdi-weather-sunny' : 'mdi-weather-night'" />
              </template>
              <v-list-item-title>
                {{ isDark ? 'Light Mode' : 'Dark Mode' }}
              </v-list-item-title>
            </v-list-item>

            <v-divider />

            <v-list-item @click="handleLogout" class="text-error">
              <template #prepend>
                <v-icon icon="mdi-logout" color="error" />
              </template>
              <v-list-item-title>Logout</v-list-item-title>
            </v-list-item>
          </v-list>
        </v-menu>
      </template>
    </v-app-bar>

    <!-- Left Navigation Drawer -->
    <v-navigation-drawer v-model="drawer" width="280">
      <v-list-item class="pa-4">
        <v-list-item-title class="text-h6 font-weight-bold">
          My Initiatives
        </v-list-item-title>
        <v-list-item-subtitle>
          {{ initiatives.length }} active
        </v-list-item-subtitle>
      </v-list-item>

      <v-divider />

      <v-list nav density="compact" class="pa-2">
        <v-list-item
          v-for="initiative in initiatives"
          :key="initiative"
          :to="`/initiative/${initiative}`"
          :active="route.params.name === initiative"
          rounded="lg"
          class="mb-2"
        >
          <template #prepend>
            <v-icon icon="mdi-folder-outline" />
          </template>

          <v-list-item-title class="font-weight-medium">
            {{ initiative }}
          </v-list-item-title>

          <template #append>
            <v-chip size="x-small" :color="getProgressColor(initiativesStore.initiatives[initiative]?.progress || 0)">
              {{ initiativesStore.initiatives[initiative]?.progress || 0 }}%
            </v-chip>
          </template>

          <template #subtitle>
            <v-progress-linear
              :model-value="initiativesStore.initiatives[initiative]?.progress || 0"
              :color="getProgressColor(initiativesStore.initiatives[initiative]?.progress || 0)"
              height="4"
              rounded
              class="mt-1"
            />
          </template>
        </v-list-item>
      </v-list>
    </v-navigation-drawer>

    <!-- Main Content -->
    <v-main>
      <v-container fluid class="pa-4">
        <slot />
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup lang="ts">
import { useTheme } from 'vuetify'

const authStore = useAuthStore()
const initiativesStore = useInitiativesStore()
const route = useRoute()
const theme = useTheme()

const drawer = ref(true)

const isDark = computed(() => theme.global.name.value === 'dark')

const userInitials = computed(() => {
  if (!authStore.user) return ''
  return `${authStore.user.firstName[0]}${authStore.user.lastName[0]}`
})

const initiatives = computed(() => authStore.user?.initiatives || [])

const toggleTheme = () => {
  const newTheme = isDark.value ? 'light' : 'dark'
  theme.global.name.value = newTheme
  localStorage.setItem('theme', newTheme)
}

const handleLogout = () => {
  authStore.logout()
}

const getProgressColor = (progress: number) => {
  if (progress < 30) return 'error'
  if (progress < 70) return 'warning'
  return 'success'
}
</script>
