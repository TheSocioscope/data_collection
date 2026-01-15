<template>
  <v-card flat>
    <v-card-title class="d-flex align-center">
      <v-icon icon="mdi-file-document-edit" class="mr-2" />
      Debriefing Guide
    </v-card-title>
    <v-card-subtitle>
      Write the debriefing guide content. You can download it as a PDF when complete.
    </v-card-subtitle>

    <v-card-text>
      <v-textarea
        v-model="localText"
        label="Debriefing Guide Content"
        placeholder="Enter the debriefing guide content here..."
        rows="15"
        counter
        auto-grow
        @update:model-value="handleUpdate"
      />

      <div class="d-flex justify-end mt-4">
        <v-btn
          color="primary"
          variant="outlined"
          :disabled="!localText || localText.length < 10"
          @click="downloadAsPdf"
        >
          <v-icon icon="mdi-download" start />
          Download as PDF
        </v-btn>
      </div>

      <v-alert
        v-if="localText && localText.length < 100"
        type="info"
        variant="tonal"
        class="mt-4"
      >
        <v-icon icon="mdi-information" start />
        Consider adding more detail to your debriefing guide for a higher quality score.
        Current: {{ localText.length }} characters (recommended: 100+)
      </v-alert>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { jsPDF } from 'jspdf'

const props = defineProps<{
  text: string
  initiativeName: string
}>()

const emit = defineEmits<{
  update: [text: string]
}>()

const localText = ref(props.text)

// Sync with prop changes
watch(() => props.text, (newText) => {
  localText.value = newText
})

const handleUpdate = (value: string) => {
  emit('update', value)
}

const downloadAsPdf = () => {
  const doc = new jsPDF()

  // Add title
  doc.setFontSize(18)
  doc.setFont('helvetica', 'bold')
  doc.text(`Debriefing Guide - ${props.initiativeName}`, 20, 20)

  // Add date
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 30)

  // Add content
  doc.setFontSize(12)
  const splitText = doc.splitTextToSize(localText.value, 170)
  doc.text(splitText, 20, 45)

  // Save
  doc.save(`debriefing-guide-${props.initiativeName}.pdf`)
}
</script>
