<template>
  <div>
    <div class="text-h4 font-weight-bold mb-2">Dashboard</div>
    <div class="text-body-1 text-medium-emphasis mb-6">
      Welcome back, {{ authStore.fullName }}! Select an initiative from the sidebar to get started.
    </div>

    <v-row>
      <v-col cols="12" md="6" lg="4">
        <v-card>
          <v-card-item>
            <template #prepend>
              <v-avatar color="primary" variant="tonal">
                <v-icon icon="mdi-folder-multiple" />
              </v-avatar>
            </template>
            <v-card-title>Total Initiatives</v-card-title>
            <v-card-subtitle>Assigned to you</v-card-subtitle>
          </v-card-item>
          <v-card-text>
            <div class="text-h3 font-weight-bold">{{ initiatives.length }}</div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" md="6" lg="4">
        <v-card>
          <v-card-item>
            <template #prepend>
              <v-avatar color="success" variant="tonal">
                <v-icon icon="mdi-check-circle" />
              </v-avatar>
            </template>
            <v-card-title>Completed</v-card-title>
            <v-card-subtitle>Progress ≥ 90%</v-card-subtitle>
          </v-card-item>
          <v-card-text>
            <div class="text-h3 font-weight-bold">{{ completedCount }}</div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" md="6" lg="4">
        <v-card>
          <v-card-item>
            <template #prepend>
              <v-avatar color="warning" variant="tonal">
                <v-icon icon="mdi-progress-clock" />
              </v-avatar>
            </template>
            <v-card-title>In Progress</v-card-title>
            <v-card-subtitle>Progress &lt; 90%</v-card-subtitle>
          </v-card-item>
          <v-card-text>
            <div class="text-h3 font-weight-bold">{{ inProgressCount }}</div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-row class="mt-4">
      <v-col cols="12">
        <v-card>
          <v-card-title class="d-flex align-center">
            <v-icon icon="mdi-chart-timeline-variant" class="mr-2" />
            Initiative Progress Overview
          </v-card-title>
          <v-card-text>
            <v-list>
              <v-list-item
                v-for="initiative in initiatives"
                :key="initiative"
                :to="`/initiative/${initiative}`"
                class="mb-2"
              >
                <template #prepend>
                  <v-avatar color="primary" variant="tonal" size="40">
                    <span class="text-body-2 font-weight-bold">{{ initiative.split('-')[0] }}</span>
                  </v-avatar>
                </template>

                <v-list-item-title class="font-weight-medium">
                  {{ initiative }}
                </v-list-item-title>

                <template #append>
                  <div class="d-flex align-center" style="width: 200px;">
                    <v-progress-linear
                      :model-value="initiativesStore.initiatives[initiative]?.progress || 0"
                      :color="getProgressColor(initiativesStore.initiatives[initiative]?.progress || 0)"
                      height="8"
                      rounded
                      class="mr-3"
                    />
                    <span class="text-body-2" style="min-width: 40px;">
                      {{ initiativesStore.initiatives[initiative]?.progress || 0 }}%
                    </span>
                  </div>
                </template>
              </v-list-item>
            </v-list>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
})

const authStore = useAuthStore()
const initiativesStore = useInitiativesStore()

const initiatives = computed(() => authStore.user?.initiatives || [])

const completedCount = computed(() => {
  return initiatives.value.filter(
    (name) => (initiativesStore.initiatives[name]?.progress || 0) >= 90
  ).length
})

const inProgressCount = computed(() => {
  return initiatives.value.filter(
    (name) => (initiativesStore.initiatives[name]?.progress || 0) < 90
  ).length
})

const getProgressColor = (progress: number) => {
  if (progress < 30) return 'error'
  if (progress < 70) return 'warning'
  return 'success'
}
</script>
