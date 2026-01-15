<template>
  <div>
    <!-- Header -->
    <div class="d-flex align-center mb-6">
      <v-btn icon variant="text" @click="navigateTo('/')" class="mr-2">
        <v-icon icon="mdi-arrow-left" />
      </v-btn>
      <div>
        <div class="text-h4 font-weight-bold">Initiative {{ name }}</div>
        <div class="text-body-2 text-medium-emphasis">
          Complete all steps to submit this initiative
        </div>
      </div>
      <v-spacer />
      <v-chip
        :color="getProgressColor(initiative?.progress || 0)"
        size="large"
      >
        <v-icon icon="mdi-percent" start />
        {{ initiative?.progress || 0 }}% Complete
      </v-chip>
    </div>

    <!-- Stepper -->
    <v-stepper
      v-model="currentStep"
      :items="stepItems"
      alt-labels
      editable
    >
      <!-- Step 1: Metadata -->
      <template #item.1>
        <MetadataStep
          :initiative-name="name"
          @update="handleMetadataUpdate"
        />
      </template>

      <!-- Step 2: Consent Form -->
      <template #item.2>
        <FileUploadStep
          title="Consent Forms"
          description="Upload consent forms in PDF or image format. You can drag and drop files or click to browse."
          :files="initiative?.consentForms || []"
          accept=".pdf,image/*"
          :accept-types="['application/pdf', 'image/']"
          icon="mdi-file-document-check"
          @add="(files) => handleAddFiles('consentForms', files)"
          @remove="(index) => handleRemoveFile('consentForms', index)"
        />
      </template>

      <!-- Step 3: Interview Video -->
      <template #item.3>
        <FileUploadStep
          title="Interview Videos"
          description="Upload one or more video files of the interview recordings."
          :files="initiative?.interviewVideos || []"
          accept="video/*"
          :accept-types="['video/']"
          icon="mdi-video"
          multiple
          @add="(files) => handleAddFiles('interviewVideos', files)"
          @remove="(index) => handleRemoveFile('interviewVideos', index)"
        />
      </template>

      <!-- Step 4: Interview Audio -->
      <template #item.4>
        <FileUploadStep
          title="Interview Audio"
          description="Upload one or more audio files of the interview recordings."
          :files="initiative?.interviewAudios || []"
          accept="audio/*"
          :accept-types="['audio/']"
          icon="mdi-microphone"
          multiple
          @add="(files) => handleAddFiles('interviewAudios', files)"
          @remove="(index) => handleRemoveFile('interviewAudios', index)"
        />
      </template>

      <!-- Step 5: Supplementary Materials -->
      <template #item.5>
        <FileUploadStep
          title="Supplementary Materials"
          description="Upload any additional materials (audio, video, PDF, or images) that support the initiative."
          :files="initiative?.supplementaryMaterials || []"
          accept="audio/*,video/*,.pdf,image/*"
          :accept-types="['audio/', 'video/', 'application/pdf', 'image/']"
          icon="mdi-paperclip"
          multiple
          @add="(files) => handleAddFiles('supplementaryMaterials', files)"
          @remove="(index) => handleRemoveFile('supplementaryMaterials', index)"
        />
      </template>

      <!-- Step 6: Debriefing Guide -->
      <template #item.6>
        <DebriefingGuideStep
          :text="initiative?.debriefingGuide || ''"
          :initiative-name="name"
          @update="handleDebriefingGuideUpdate"
        />
      </template>

      <!-- Step 7: Debriefing -->
      <template #item.7>
        <FileUploadStep
          title="Debriefing Recording"
          description="Upload audio or video recordings of the debriefing session."
          :files="initiative?.debriefingFiles || []"
          accept="audio/*,video/*"
          :accept-types="['audio/', 'video/']"
          icon="mdi-account-voice"
          multiple
          @add="(files) => handleAddFiles('debriefingFiles', files)"
          @remove="(index) => handleRemoveFile('debriefingFiles', index)"
        />
      </template>

      <!-- Step 8: Summary -->
      <template #item.8>
        <SummaryStep
          :initiative-name="name"
          @submit="handleSubmit"
        />
      </template>

      <!-- Navigation Actions -->
      <template #actions>
        <v-stepper-actions
          @click:prev="currentStep--"
          @click:next="currentStep++"
          :disabled="currentStep === 1 ? 'prev' : currentStep === 8 ? 'next' : undefined"
        />
      </template>
    </v-stepper>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
})

const route = useRoute()
const initiativesStore = useInitiativesStore()

const name = computed(() => route.params.name as string)
const currentStep = ref(1)

const initiative = computed(() => initiativesStore.initiatives[name.value])

// Initialize the initiative in the store
onMounted(() => {
  initiativesStore.setCurrentInitiative(name.value)
})

const stepItems = [
  { title: 'Metadata', value: 1 },
  { title: 'Consent Form', value: 2 },
  { title: 'Interview Video', value: 3 },
  { title: 'Interview Audio', value: 4 },
  { title: 'Supplementary', value: 5 },
  { title: 'Debrief Guide', value: 6 },
  { title: 'Debriefing', value: 7 },
  { title: 'Summary', value: 8 },
]

const handleMetadataUpdate = (metadata: any) => {
  initiativesStore.updateMetadata(name.value, metadata)
}

const handleAddFiles = (field: 'consentForms' | 'interviewVideos' | 'interviewAudios' | 'supplementaryMaterials' | 'debriefingFiles', files: File[]) => {
  initiativesStore.addFiles(name.value, field, files)
}

const handleRemoveFile = (field: 'consentForms' | 'interviewVideos' | 'interviewAudios' | 'supplementaryMaterials' | 'debriefingFiles', index: number) => {
  initiativesStore.removeFile(name.value, field, index)
}

const handleDebriefingGuideUpdate = (text: string) => {
  initiativesStore.updateDebriefingGuide(name.value, text)
}

const handleSubmit = () => {
  initiativesStore.submitInitiative(name.value)
  navigateTo('/')
}

const getProgressColor = (progress: number) => {
  if (progress < 30) return 'error'
  if (progress < 70) return 'warning'
  return 'success'
}
</script>
