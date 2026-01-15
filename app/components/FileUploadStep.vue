<template>
  <v-card flat>
    <v-card-title class="d-flex align-center">
      <v-icon :icon="icon" class="mr-2" />
      {{ title }}
    </v-card-title>
    <v-card-subtitle>
      {{ description }}
    </v-card-subtitle>

    <v-card-text>
      <!-- Dropzone -->
      <div
        class="dropzone"
        :class="{ 'drag-over': isDragOver }"
        @dragenter.prevent="handleDragEnter"
        @dragover.prevent="handleDragOver"
        @dragleave.prevent="handleDragLeave"
        @drop.prevent="handleDrop"
        @click="openFileDialog"
      >
        <input
          ref="fileInput"
          type="file"
          :accept="accept"
          :multiple="multiple"
          hidden
          @change="handleFileSelect"
        />

        <v-icon
          :icon="isDragOver ? 'mdi-upload' : 'mdi-cloud-upload'"
          size="64"
          :color="isDragOver ? 'primary' : 'grey'"
          class="mb-4"
        />

        <div class="text-h6 mb-2">
          {{ isDragOver ? 'Drop files here' : 'Drag & drop files here' }}
        </div>
        <div class="text-body-2 text-medium-emphasis mb-4">
          or click to browse
        </div>

        <v-chip variant="outlined" size="small">
          Accepted: {{ acceptLabel }}
        </v-chip>
      </div>

      <!-- File List -->
      <div v-if="files.length > 0" class="mt-6">
        <div class="text-subtitle-1 font-weight-medium mb-3">
          Uploaded Files ({{ files.length }})
        </div>

        <v-list>
          <v-list-item
            v-for="(file, index) in files"
            :key="index"
            class="mb-2"
            rounded
            variant="outlined"
          >
            <template #prepend>
              <v-avatar :color="getFileColor(file)" variant="tonal">
                <v-icon :icon="getFileIcon(file)" />
              </v-avatar>
            </template>

            <v-list-item-title>{{ file.name }}</v-list-item-title>
            <v-list-item-subtitle>
              {{ formatFileSize(file.size) }}
            </v-list-item-subtitle>

            <template #append>
              <v-btn
                icon
                size="small"
                color="error"
                variant="text"
                @click.stop="emit('remove', index)"
              >
                <v-icon icon="mdi-delete" />
              </v-btn>
            </template>
          </v-list-item>
        </v-list>
      </div>

      <!-- Empty State -->
      <v-alert
        v-else
        type="info"
        variant="tonal"
        class="mt-4"
      >
        No files uploaded yet. Drag and drop or click the area above to add files.
      </v-alert>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  title: string
  description: string
  files: File[]
  accept: string
  acceptTypes: string[]
  icon: string
  multiple?: boolean
}>(), {
  multiple: true,
})

const emit = defineEmits<{
  add: [files: File[]]
  remove: [index: number]
}>()

const fileInput = ref<HTMLInputElement>()
const isDragOver = ref(false)

const acceptLabel = computed(() => {
  const types: string[] = []
  if (props.accept.includes('image')) types.push('Images')
  if (props.accept.includes('video')) types.push('Video')
  if (props.accept.includes('audio')) types.push('Audio')
  if (props.accept.includes('pdf')) types.push('PDF')
  return types.join(', ')
})

const handleDragEnter = () => {
  isDragOver.value = true
}

const handleDragOver = () => {
  isDragOver.value = true
}

const handleDragLeave = () => {
  isDragOver.value = false
}

const handleDrop = (event: DragEvent) => {
  isDragOver.value = false
  const droppedFiles = event.dataTransfer?.files
  if (droppedFiles) {
    const validFiles = filterValidFiles(Array.from(droppedFiles))
    if (validFiles.length > 0) {
      emit('add', props.multiple ? validFiles : [validFiles[0]])
    }
  }
}

const openFileDialog = () => {
  fileInput.value?.click()
}

const handleFileSelect = (event: Event) => {
  const input = event.target as HTMLInputElement
  if (input.files) {
    const validFiles = filterValidFiles(Array.from(input.files))
    if (validFiles.length > 0) {
      emit('add', props.multiple ? validFiles : [validFiles[0]])
    }
    input.value = '' // Reset input
  }
}

const filterValidFiles = (files: File[]): File[] => {
  return files.filter((file) => {
    return props.acceptTypes.some((type) => {
      if (type.endsWith('/')) {
        // Match type prefix (e.g., 'image/', 'video/')
        return file.type.startsWith(type)
      }
      return file.type === type
    })
  })
}

const getFileIcon = (file: File): string => {
  if (file.type.startsWith('image/')) return 'mdi-image'
  if (file.type.startsWith('video/')) return 'mdi-video'
  if (file.type.startsWith('audio/')) return 'mdi-music'
  if (file.type === 'application/pdf') return 'mdi-file-pdf-box'
  return 'mdi-file'
}

const getFileColor = (file: File): string => {
  if (file.type.startsWith('image/')) return 'purple'
  if (file.type.startsWith('video/')) return 'blue'
  if (file.type.startsWith('audio/')) return 'green'
  if (file.type === 'application/pdf') return 'red'
  return 'grey'
}

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}
</script>
