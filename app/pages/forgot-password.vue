<template>
  <v-container class="fill-height" fluid>
    <v-row align="center" justify="center">
      <v-col cols="12" sm="8" md="5" lg="4">
        <v-card class="elevation-12">
          <v-toolbar color="primary" dark flat>
            <v-btn icon @click="navigateTo('/login')">
              <v-icon icon="mdi-arrow-left" />
            </v-btn>
            <v-toolbar-title>Reset Password</v-toolbar-title>
          </v-toolbar>

          <v-card-text class="pa-6">
            <template v-if="!emailSent">
              <v-form ref="form" v-model="valid" @submit.prevent="handleForgotPassword">
                <div class="text-h5 font-weight-bold mb-1">Forgot Password?</div>
                <div class="text-body-2 text-medium-emphasis mb-6">
                  Enter your email address and we'll send you a link to reset your password.
                </div>

                <v-text-field
                  v-model="email"
                  label="Email"
                  prepend-inner-icon="mdi-email"
                  type="email"
                  :rules="emailRules"
                  required
                />

                <v-alert
                  v-if="error"
                  type="error"
                  variant="tonal"
                  class="mb-4"
                  closable
                  @click:close="error = ''"
                >
                  {{ error }}
                </v-alert>

                <v-btn
                  type="submit"
                  color="primary"
                  size="large"
                  block
                  :loading="loading"
                  :disabled="!valid"
                  class="mt-4"
                >
                  Send Reset Link
                </v-btn>

                <div class="text-center mt-4">
                  <NuxtLink to="/login" class="text-decoration-none text-primary">
                    Back to Sign In
                  </NuxtLink>
                </div>
              </v-form>
            </template>

            <template v-else>
              <div class="text-center py-4">
                <v-icon icon="mdi-email-check" size="64" color="success" class="mb-4" />
                <div class="text-h5 font-weight-bold mb-2">Check your email</div>
                <div class="text-body-2 text-medium-emphasis mb-6">
                  We've sent a password reset link to<br />
                  <strong>{{ email }}</strong>
                </div>
                <v-btn
                  color="primary"
                  variant="outlined"
                  @click="navigateTo('/login')"
                >
                  Back to Sign In
                </v-btn>
              </div>
            </template>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'default',
})

const authStore = useAuthStore()

const form = ref()
const valid = ref(false)
const email = ref('')
const loading = ref(false)
const error = ref('')
const emailSent = ref(false)

const emailRules = [
  (v: string) => !!v || 'Email is required',
  (v: string) => /.+@.+\..+/.test(v) || 'Email must be valid',
]

const handleForgotPassword = async () => {
  if (!valid.value) return

  loading.value = true
  error.value = ''

  try {
    const success = await authStore.forgotPassword(email.value)
    if (success) {
      emailSent.value = true
    } else {
      error.value = 'Failed to send reset email. Please try again.'
    }
  } catch (e) {
    error.value = 'An error occurred. Please try again.'
  } finally {
    loading.value = false
  }
}
</script>
