<template>
  <v-card flat>
    <v-card-title class="d-flex align-center">
      <v-icon icon="mdi-form-textbox" class="mr-2" />
      Initiative Metadata
    </v-card-title>
    <v-card-subtitle>
      Enter the basic information about this initiative
    </v-card-subtitle>

    <v-card-text>
      <v-form ref="form" v-model="valid">
        <!-- Initiative Name -->
        <v-text-field
          v-model="metadata.name"
          label="Initiative Name"
          :model-value="initiativeName"
          disabled
          prepend-inner-icon="mdi-identifier"
          class="mb-4"
        />

        <!-- Contacts Section -->
        <div class="text-subtitle-1 font-weight-medium mb-3">
          <v-icon icon="mdi-account-group" class="mr-1" />
          Contacts
        </div>

        <v-card
          v-for="(contact, index) in metadata.contacts"
          :key="index"
          variant="outlined"
          class="mb-4 pa-4"
        >
          <div class="d-flex justify-end mb-2" v-if="metadata.contacts.length > 1">
            <v-btn
              icon
              size="small"
              color="error"
              variant="text"
              @click="removeContact(index)"
            >
              <v-icon icon="mdi-close" />
            </v-btn>
          </div>

          <v-row>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="contact.firstName"
                label="First Name"
                :rules="[v => !!v || 'First name is required']"
                @update:model-value="emitUpdate"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="contact.lastName"
                label="Last Name"
                :rules="[v => !!v || 'Last name is required']"
                @update:model-value="emitUpdate"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="contact.email"
                label="Email"
                type="email"
                :rules="emailRules"
                @update:model-value="emitUpdate"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="contact.phone"
                label="Phone"
                @update:model-value="emitUpdate"
              />
            </v-col>
          </v-row>
        </v-card>

        <v-btn
          variant="outlined"
          color="primary"
          class="mb-6"
          @click="addContact"
        >
          <v-icon icon="mdi-plus" start />
          Add Contact
        </v-btn>

        <!-- Location Information -->
        <div class="text-subtitle-1 font-weight-medium mb-3">
          <v-icon icon="mdi-map-marker" class="mr-1" />
          Location
        </div>

        <v-row>
          <v-col cols="12" sm="6">
            <v-text-field
              v-model="metadata.country"
              label="Country"
              prepend-inner-icon="mdi-flag"
              @update:model-value="emitUpdate"
            />
          </v-col>
          <v-col cols="12" sm="6">
            <v-text-field
              v-model="metadata.geography"
              label="Geography / Region"
              prepend-inner-icon="mdi-earth"
              @update:model-value="emitUpdate"
            />
          </v-col>
        </v-row>

        <!-- Date -->
        <v-text-field
          v-model="metadata.date"
          label="Date"
          type="date"
          prepend-inner-icon="mdi-calendar"
          class="mb-4"
          @update:model-value="emitUpdate"
        />

        <!-- Description -->
        <v-textarea
          v-model="metadata.description"
          label="Description"
          prepend-inner-icon="mdi-text"
          rows="4"
          counter
          class="mb-4"
          @update:model-value="emitUpdate"
        />

        <!-- Websites Section -->
        <div class="text-subtitle-1 font-weight-medium mb-3">
          <v-icon icon="mdi-web" class="mr-1" />
          Websites
        </div>

        <div v-for="(website, index) in metadata.websites" :key="index" class="d-flex align-center mb-3">
          <v-text-field
            v-model="metadata.websites[index]"
            label="Website URL"
            prepend-inner-icon="mdi-link"
            hide-details
            class="flex-grow-1"
            @update:model-value="emitUpdate"
          />
          <v-btn
            v-if="metadata.websites.length > 1"
            icon
            size="small"
            color="error"
            variant="text"
            class="ml-2"
            @click="removeWebsite(index)"
          >
            <v-icon icon="mdi-close" />
          </v-btn>
        </div>

        <v-btn
          variant="outlined"
          color="primary"
          size="small"
          @click="addWebsite"
        >
          <v-icon icon="mdi-plus" start />
          Add Website
        </v-btn>
      </v-form>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import type { Contact } from '~/stores/initiatives'

const props = defineProps<{
  initiativeName: string
}>()

const emit = defineEmits<{
  update: [metadata: any]
}>()

const initiativesStore = useInitiativesStore()

const form = ref()
const valid = ref(false)

const metadata = reactive({
  name: props.initiativeName,
  contacts: [{ firstName: '', lastName: '', email: '', phone: '' }] as Contact[],
  country: '',
  geography: '',
  date: '',
  description: '',
  websites: [''] as string[],
})

// Initialize from store
onMounted(() => {
  const stored = initiativesStore.initiatives[props.initiativeName]?.metadata
  if (stored) {
    metadata.contacts = stored.contacts.length > 0 ? [...stored.contacts] : [{ firstName: '', lastName: '', email: '', phone: '' }]
    metadata.country = stored.country
    metadata.geography = stored.geography
    metadata.date = stored.date
    metadata.description = stored.description
    metadata.websites = stored.websites.length > 0 ? [...stored.websites] : ['']
  }
})

const emailRules = [
  (v: string) => !!v || 'Email is required',
  (v: string) => /.+@.+\..+/.test(v) || 'Email must be valid',
]

const addContact = () => {
  metadata.contacts.push({ firstName: '', lastName: '', email: '', phone: '' })
  emitUpdate()
}

const removeContact = (index: number) => {
  metadata.contacts.splice(index, 1)
  emitUpdate()
}

const addWebsite = () => {
  metadata.websites.push('')
  emitUpdate()
}

const removeWebsite = (index: number) => {
  metadata.websites.splice(index, 1)
  emitUpdate()
}

const emitUpdate = () => {
  emit('update', { ...metadata })
}
</script>
