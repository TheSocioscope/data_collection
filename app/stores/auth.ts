import { defineStore } from 'pinia'

export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  initiatives: string[]
}

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    user: null,
    token: null,
    isAuthenticated: false,
  }),

  getters: {
    fullName: (state) => {
      if (!state.user) return ''
      return `${state.user.firstName} ${state.user.lastName}`
    },
  },

  actions: {
    async login(email: string, password: string): Promise<boolean> {
      // Simulated login - replace with actual API call
      if (email && password) {
        // Mock successful login
        this.user = {
          id: '1',
          email,
          firstName: 'John',
          lastName: 'Doe',
          initiatives: ['FR-001', 'FR-002', 'US-001', 'DE-003', 'UK-005'],
        }
        this.token = 'mock-jwt-token'
        this.isAuthenticated = true
        return true
      }
      return false
    },

    async forgotPassword(email: string): Promise<boolean> {
      // Simulated forgot password - replace with actual API call
      console.log('Password reset requested for:', email)
      return true
    },

    logout() {
      this.user = null
      this.token = null
      this.isAuthenticated = false
      navigateTo('/login')
    },

    // Check if user is authenticated on app load
    checkAuth() {
      // In a real app, you'd validate the token here
      const token = useCookie('auth_token')
      if (token.value) {
        // Restore session - in real app, validate token and fetch user
        this.token = token.value
        this.isAuthenticated = true
        this.user = {
          id: '1',
          email: 'john@example.com',
          firstName: 'John',
          lastName: 'Doe',
          initiatives: ['FR-001', 'FR-002', 'US-001', 'DE-003', 'UK-005'],
        }
      }
    },
  },
})
