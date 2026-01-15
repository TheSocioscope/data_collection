import { defineStore } from 'pinia'

export interface Contact {
  firstName: string
  lastName: string
  email: string
  phone: string
}

export interface Initiative {
  name: string
  progress: number
  metadata: {
    contacts: Contact[]
    country: string
    geography: string
    date: string
    description: string
    websites: string[]
  }
  consentForms: File[]
  interviewVideos: File[]
  interviewAudios: File[]
  supplementaryMaterials: File[]
  debriefingGuide: string
  debriefingFiles: File[]
  isSubmitted: boolean
}

interface InitiativesState {
  initiatives: Record<string, Initiative>
  currentInitiative: string | null
}

const createDefaultInitiative = (name: string): Initiative => ({
  name,
  progress: 0,
  metadata: {
    contacts: [{ firstName: '', lastName: '', email: '', phone: '' }],
    country: '',
    geography: '',
    date: '',
    description: '',
    websites: [''],
  },
  consentForms: [],
  interviewVideos: [],
  interviewAudios: [],
  supplementaryMaterials: [],
  debriefingGuide: '',
  debriefingFiles: [],
  isSubmitted: false,
})

export const useInitiativesStore = defineStore('initiatives', {
  state: (): InitiativesState => ({
    initiatives: {
      'FR-001': { ...createDefaultInitiative('FR-001'), progress: 75 },
      'FR-002': { ...createDefaultInitiative('FR-002'), progress: 30 },
      'US-001': { ...createDefaultInitiative('US-001'), progress: 90 },
      'DE-003': { ...createDefaultInitiative('DE-003'), progress: 10 },
      'UK-005': { ...createDefaultInitiative('UK-005'), progress: 50 },
    },
    currentInitiative: null,
  }),

  getters: {
    getInitiative: (state) => (name: string) => {
      return state.initiatives[name] || createDefaultInitiative(name)
    },

    currentInitiativeData: (state) => {
      if (!state.currentInitiative) return null
      return state.initiatives[state.currentInitiative]
    },

    calculateQualityScore: (state) => (name: string) => {
      const initiative = state.initiatives[name]
      if (!initiative) return 0

      let score = 0
      let maxScore = 100

      // Metadata completeness (20 points)
      const meta = initiative.metadata
      if (meta.contacts.some(c => c.firstName && c.lastName && c.email)) score += 5
      if (meta.country) score += 3
      if (meta.geography) score += 3
      if (meta.date) score += 3
      if (meta.description && meta.description.length > 50) score += 6

      // Consent forms (15 points)
      if (initiative.consentForms.length > 0) score += 15

      // Interview videos (20 points)
      if (initiative.interviewVideos.length > 0) score += 20

      // Interview audios (15 points)
      if (initiative.interviewAudios.length > 0) score += 15

      // Supplementary materials (10 points)
      if (initiative.supplementaryMaterials.length > 0) score += 10

      // Debriefing guide (10 points)
      if (initiative.debriefingGuide && initiative.debriefingGuide.length > 100) score += 10

      // Debriefing files (10 points)
      if (initiative.debriefingFiles.length > 0) score += 10

      return Math.round((score / maxScore) * 100)
    },

    getImprovementSuggestions: (state) => (name: string) => {
      const initiative = state.initiatives[name]
      if (!initiative) return []

      const suggestions: string[] = []
      const meta = initiative.metadata

      if (!meta.contacts.some(c => c.firstName && c.lastName && c.email)) {
        suggestions.push('Add at least one complete contact with name and email')
      }
      if (!meta.country) suggestions.push('Specify the country')
      if (!meta.geography) suggestions.push('Add geographical information')
      if (!meta.date) suggestions.push('Set a date for the initiative')
      if (!meta.description || meta.description.length < 50) {
        suggestions.push('Provide a more detailed description (at least 50 characters)')
      }
      if (initiative.consentForms.length === 0) {
        suggestions.push('Upload consent forms (PDF or images)')
      }
      if (initiative.interviewVideos.length === 0) {
        suggestions.push('Upload interview video(s)')
      }
      if (initiative.interviewAudios.length === 0) {
        suggestions.push('Upload interview audio file(s)')
      }
      if (initiative.supplementaryMaterials.length === 0) {
        suggestions.push('Consider adding supplementary materials')
      }
      if (!initiative.debriefingGuide || initiative.debriefingGuide.length < 100) {
        suggestions.push('Write a more comprehensive debriefing guide')
      }
      if (initiative.debriefingFiles.length === 0) {
        suggestions.push('Upload debriefing recording(s)')
      }

      return suggestions
    },
  },

  actions: {
    setCurrentInitiative(name: string) {
      this.currentInitiative = name
      if (!this.initiatives[name]) {
        this.initiatives[name] = createDefaultInitiative(name)
      }
    },

    updateMetadata(name: string, metadata: Initiative['metadata']) {
      if (this.initiatives[name]) {
        this.initiatives[name].metadata = metadata
        this.updateProgress(name)
      }
    },

    addFiles(name: string, field: keyof Pick<Initiative, 'consentForms' | 'interviewVideos' | 'interviewAudios' | 'supplementaryMaterials' | 'debriefingFiles'>, files: File[]) {
      if (this.initiatives[name]) {
        this.initiatives[name][field] = [...this.initiatives[name][field], ...files]
        this.updateProgress(name)
      }
    },

    removeFile(name: string, field: keyof Pick<Initiative, 'consentForms' | 'interviewVideos' | 'interviewAudios' | 'supplementaryMaterials' | 'debriefingFiles'>, index: number) {
      if (this.initiatives[name]) {
        this.initiatives[name][field].splice(index, 1)
        this.updateProgress(name)
      }
    },

    updateDebriefingGuide(name: string, text: string) {
      if (this.initiatives[name]) {
        this.initiatives[name].debriefingGuide = text
        this.updateProgress(name)
      }
    },

    updateProgress(name: string) {
      const score = this.calculateQualityScore(name)
      if (this.initiatives[name]) {
        this.initiatives[name].progress = score
      }
    },

    submitInitiative(name: string) {
      if (this.initiatives[name]) {
        this.initiatives[name].isSubmitted = true
      }
    },
  },
})
