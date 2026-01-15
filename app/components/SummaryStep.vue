<template>
  <v-card flat>
    <v-card-title class="d-flex align-center">
      <v-icon icon="mdi-clipboard-check" class="mr-2" />
      Summary & Quality Assessment
    </v-card-title>
    <v-card-subtitle>
      Review the quality of your submission and submit when ready
    </v-card-subtitle>

    <v-card-text>
      <!-- Quality Score -->
      <v-card variant="outlined" class="mb-6">
        <v-card-text>
          <div class="text-center mb-4">
            <div class="text-h3 font-weight-bold" :style="{ color: scoreColor }">
              {{ qualityScore }}%
            </div>
            <div class="text-subtitle-1 text-medium-emphasis">
              Quality Score
            </div>
          </div>

          <!-- Gradient Bar -->
          <div class="quality-gradient mb-2">
            <div
              class="quality-indicator"
              :style="{ left: `${qualityScore}%` }"
            >
              <v-icon
                icon="mdi-triangle"
                size="16"
                :color="scoreColor"
                style="position: absolute; top: -4px; left: -6px;"
              />
            </div>
          </div>

          <div class="d-flex justify-space-between text-caption text-medium-emphasis">
            <span>Poor</span>
            <span>Average</span>
            <span>Excellent</span>
          </div>
        </v-card-text>
      </v-card>

      <!-- Checklist -->
      <div class="text-subtitle-1 font-weight-medium mb-3">
        <v-icon icon="mdi-format-list-checks" class="mr-1" />
        Completion Checklist
      </div>

      <v-list>
        <v-list-item
          v-for="(item, index) in checklistItems"
          :key="index"
        >
          <template #prepend>
            <v-icon
              :icon="item.complete ? 'mdi-check-circle' : 'mdi-circle-outline'"
              :color="item.complete ? 'success' : 'grey'"
            />
          </template>
          <v-list-item-title :class="{ 'text-medium-emphasis': !item.complete }">
            {{ item.label }}
          </v-list-item-title>
          <template #append>
            <v-chip
              :color="item.complete ? 'success' : 'grey'"
              size="small"
              variant="tonal"
            >
              {{ item.complete ? 'Complete' : 'Incomplete' }}
            </v-chip>
          </template>
        </v-list-item>
      </v-list>

      <!-- Improvement Suggestions -->
      <div v-if="suggestions.length > 0" class="mt-6">
        <div class="text-subtitle-1 font-weight-medium mb-3">
          <v-icon icon="mdi-lightbulb" class="mr-1" color="warning" />
          Suggestions for Improvement
        </div>

        <v-alert
          v-for="(suggestion, index) in suggestions"
          :key="index"
          type="warning"
          variant="tonal"
          class="mb-2"
          density="compact"
        >
          {{ suggestion }}
        </v-alert>
      </div>

      <v-alert
        v-else
        type="success"
        variant="tonal"
        class="mt-6"
      >
        <v-icon icon="mdi-check-decagram" start />
        Great job! Your submission meets all quality requirements.
      </v-alert>

      <!-- Submit Button -->
      <div class="mt-8 text-center">
        <v-btn
          color="primary"
          size="x-large"
          :disabled="qualityScore < 30"
          @click="handleSubmit"
        >
          <v-icon icon="mdi-send" start />
          Submit Initiative
        </v-btn>

        <div v-if="qualityScore < 30" class="text-caption text-error mt-2">
          Quality score must be at least 30% to submit
        </div>
      </div>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
const props = defineProps<{
  initiativeName: string
}>()

const emit = defineEmits<{
  submit: []
}>()

const initiativesStore = useInitiativesStore()

const initiative = computed(() => initiativesStore.initiatives[props.initiativeName])

const qualityScore = computed(() => {
  return initiativesStore.calculateQualityScore(props.initiativeName)
})

const suggestions = computed(() => {
  return initiativesStore.getImprovementSuggestions(props.initiativeName)
})

const scoreColor = computed(() => {
  if (qualityScore.value < 30) return '#f44336'
  if (qualityScore.value < 50) return '#ff9800'
  if (qualityScore.value < 70) return '#ffeb3b'
  if (qualityScore.value < 90) return '#8bc34a'
  return '#4caf50'
})

const checklistItems = computed(() => {
  if (!initiative.value) return []

  const meta = initiative.value.metadata

  return [
    {
      label: 'Metadata (contacts, location, description)',
      complete: meta.contacts.some(c => c.firstName && c.lastName && c.email) &&
                meta.country &&
                meta.description &&
                meta.description.length > 50,
    },
    {
      label: 'Consent forms uploaded',
      complete: initiative.value.consentForms.length > 0,
    },
    {
      label: 'Interview video(s) uploaded',
      complete: initiative.value.interviewVideos.length > 0,
    },
    {
      label: 'Interview audio file(s) uploaded',
      complete: initiative.value.interviewAudios.length > 0,
    },
    {
      label: 'Supplementary materials',
      complete: initiative.value.supplementaryMaterials.length > 0,
    },
    {
      label: 'Debriefing guide written',
      complete: initiative.value.debriefingGuide &&
                initiative.value.debriefingGuide.length > 100,
    },
    {
      label: 'Debriefing recording(s) uploaded',
      complete: initiative.value.debriefingFiles.length > 0,
    },
  ]
})

const handleSubmit = () => {
  emit('submit')
}
</script>
