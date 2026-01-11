<script setup>
import { ref } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useRouter } from 'vue-router';
import { useNotificationStore } from '../stores/notification';

const auth = useAuthStore();
const router = useRouter();
const notificationStore = useNotificationStore();

const isFlipped = ref(false);
const loading = ref(false);

const userForm = ref({ email: '', password: '' });
const adminForm = ref({ email: '', password: '' });
const error = ref(null);

const showUserPassword = ref(false);
const showAdminPassword = ref(false);

const toggleUserPassword = () => {
  showUserPassword.value = !showUserPassword.value;
};

const toggleAdminPassword = () => {
  showAdminPassword.value = !showAdminPassword.value;
};

const toggleFlip = () => {
  isFlipped.value = !isFlipped.value;
  error.value = null; // Clear errors on toggle
};

const handleLogin = async (type) => {
  const form = type === 'admin' ? adminForm.value : userForm.value;
  
  if (!form.email || !form.password) {
    error.value = 'Please enter both email and password';
    return;
  }

  try {
    loading.value = true;
    error.value = null;
    
    // Perform login
    await auth.login({
      email: form.email,
      password: form.password,
    });

    // Check Role Logic
    const role = auth.user.role.name;
    
    if (type === 'admin') {
      if (role !== 'admin') {
        throw new Error('Access Denied. You are not an administrator.');
      }
      notificationStore.add('Welcome back, Admin!', 'success');
      router.push('/admin/dashboard');
    } else {
      // User login (Admins can also log in as users if they want, or we can restrict it)
      notificationStore.add('Welcome back!', 'success');
      router.push('/feed');
    }

  } catch (err) {
    error.value = err.message || err.response?.data?.message || 'Invalid credentials.';
    console.error('Login error:', err);
    notificationStore.add(error.value, 'error');
    
    // If it was a role error (logged in but rejected), ensure we logout cleanup
    if (error.value.includes('Access Denied')) {
       // Ideally trigger a logout action here if your auth store supports it to clear the invalid session
       // auth.logout(); 
    }
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="page-container">
    <div class="flip-container" :class="{ 'flipped': isFlipped }">
      <div class="flipper">
        
        <!-- FRONT: USER LOGIN -->
        <div class="front" :style="{ zIndex: isFlipped ? 0 : 10, pointerEvents: isFlipped ? 'none' : 'auto' }">
          <div class="card-content">
            <div class="header">
              <h1 class="title">ContentFlux</h1>
              <p class="subtitle">User Login</p>
            </div>
            
            <form @submit.prevent="handleLogin('user')">
              <div class="form-group">
                <label>Email</label>
                <input v-model="userForm.email" type="email" placeholder="user@example.com" :disabled="loading" required />
              </div>
              <div class="form-group">
                <label>Password</label>
                <div class="password-wrapper">
                  <input 
                    v-model="userForm.password" 
                    :type="showUserPassword ? 'text' : 'password'" 
                    placeholder="••••••••" 
                    :disabled="loading" 
                    required 
                  />
                  <button 
                    type="button" 
                    class="toggle-password" 
                    @click.stop.prevent="toggleUserPassword"
                    :aria-label="showUserPassword ? 'Hide password' : 'Show password'"
                  >
                    <!-- Eye Icon (Show password when hidden) -->
                    <svg v-if="!showUserPassword" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                    <!-- Eye Off Icon (Hide password when visible) -->
                    <svg v-else xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7c.44 0 .87-.03 1.28-.09"/><line x1="2" x2="22" y1="2" y2="22"/></svg>
                  </button>
                </div>
                <div class="forgot-wrapper">
                  <a href="#" class="forgot-password">Forgot Password?</a>
                </div>
              </div>
              
              <div v-if="error && !isFlipped" class="error-msg">{{ error }}</div>
              
              <button type="submit" class="btn-primary" :disabled="loading">
                {{ loading ? 'Signing In...' : 'Sign In as User' }}
              </button>
            </form>
            
            <div class="footer">
              <p>Are you an Admin?</p>
              <button @click="toggleFlip" class="btn-link">Switch to Admin Login</button>
            </div>
          </div>
        </div>

        <!-- BACK: ADMIN LOGIN -->
        <div class="back" :style="{ zIndex: isFlipped ? 20 : 0, pointerEvents: isFlipped ? 'auto' : 'none' }">
          <div class="card-content">
            <div class="header">
              <h1 class="title text-admin">Admin Portal</h1>
              <p class="subtitle">Secure Access</p>
            </div>
            
            <form @submit.prevent="handleLogin('admin')">
              <div class="form-group">
                <label>Admin Email</label>
                <input v-model="adminForm.email" type="email" placeholder="admin@company.com" :disabled="loading" required />
              </div>
              <div class="form-group">
                <label>Password</label>
                <div class="password-wrapper">
                  <input 
                    v-model="adminForm.password" 
                    :type="showAdminPassword ? 'text' : 'password'" 
                    placeholder="••••••••" 
                    :disabled="loading" 
                    required 
                  />
                  <button 
                    type="button" 
                    class="toggle-password" 
                    @click.stop.prevent="toggleAdminPassword"
                    :aria-label="showAdminPassword ? 'Hide password' : 'Show password'"
                  >
                    <!-- Eye Icon (Show password when hidden) -->
                    <svg v-if="!showAdminPassword" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                    <!-- Eye Off Icon (Hide password when visible) -->
                    <svg v-else xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7c.44 0 .87-.03 1.28-.09"/><line x1="2" x2="22" y1="2" y2="22"/></svg>
                  </button>
                </div>
                 <div class="forgot-wrapper">
                  <a href="#" class="forgot-password">Forgot Password?</a>
                </div>
              </div>
              
              <div v-if="error && isFlipped" class="error-msg">{{ error }}</div>
              
              <button type="submit" class="btn-admin" :disabled="loading">
                {{ loading ? 'Access Dashboard...' : 'Access Dashboard' }}
              </button>
            </form>
            
            <div class="footer">
              <p>Not an Admin?</p>
              <button @click="toggleFlip" class="btn-link">Back to User Login</button>
            </div>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<style scoped>
.page-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f3f4f6;
  perspective: 1000px; /* Essential for 3D effect */
  padding: 1rem;
}

.flip-container {
  width: 100%;
  max-width: 400px;
  height: 550px; /* Fixed height for consistent flip */
}

/* FLIPPER Wrapper */
.flipper {
  width: 100%;
  height: 100%;
  transition: transform 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275); /* Bouncy transition */
  transform-style: preserve-3d;
  position: relative;
}

.flip-container.flipped .flipper {
  transform: rotateY(180deg);
}

/* FRONT & BACK FACES */
.front, .back {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
  backface-visibility: hidden; 
  background: white;
  border-radius: 1rem;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  border: 1px solid #e5e7eb;
  transition: z-index 0s 0.2s; /* Delay z-index switch to half of flip time */
}

.back {
  transform: rotateY(180deg);
  background: #1e1e2e; /* Dark theme for Admin */
  color: white;
  border: 1px solid #313144;
}


.card-content {
  padding: 2.5rem;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

/* TYPOGRAPHY */
.header { text-align: center; margin-bottom: 2rem; }
.title { font-size: 1.75rem; font-weight: 800; color: #4f46e5; margin: 0; }
.text-admin { color: #818cf8; } /* Lighter purple for dark mode */
.subtitle { font-size: 0.875rem; color: #6b7280; margin-top: 0.5rem; }
.back .subtitle { color: #9ca3af; }

/* FORMS */
.form-group { margin-bottom: 1.25rem; text-align: left; }
.form-group label { display: block; font-size: 0.875rem; font-weight: 500; margin-bottom: 0.5rem; color: #374151; }
.back .form-group label { color: #d1d5db; }

input {
  width: 100%;
  padding: 0.75rem;
  border-radius: 0.5rem;
  border: 1px solid #d1d5db;
  font-size: 1rem;
  transition: all 0.2s;
}

input:focus { outline: none; border-color: #4f46e5; box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1); }

/* Input styles for Dark Admin Mode */
.back input {
  background: #2a2a3c;
  border-color: #3f3f5a;
  color: white;
}
.back input:focus { border-color: #818cf8; box-shadow: 0 0 0 3px rgba(129, 140, 248, 0.2); }

/* BUTTONS */
.btn-primary, .btn-admin {
  width: 100%;
  padding: 0.75rem;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  border: none;
  font-size: 1rem;
  transition: transform 0.1s;
  margin-top: 1rem;
}

.btn-primary { background-color: #4f46e5; color: white; }
.btn-primary:hover { background-color: #4338ca; }

.btn-admin { background-color: #6366f1; color: white; } /* Slightly different purle for Admin */
.btn-admin:hover { background-color: #4f46e5; }

.btn-primary:disabled, .btn-admin:disabled { opacity: 0.7; cursor: not-allowed; }

/* FOOTER & LINKS */
.footer { margin-top: auto; text-align: center; font-size: 0.875rem; color: #6b7280; padding-top: 1.5rem; }
.back .footer { color: #9ca3af; }

.btn-link {
  background: none;
  border: none;
  font-weight: 600;
  cursor: pointer;
  text-decoration: underline;
  padding: 0;
  margin-left: 0.5rem;
}

.front .btn-link { color: #4f46e5; }
.back .btn-link { color: #818cf8; }

.error-msg {
  color: #dc2626;
  background: #fef2f2;
  padding: 0.5rem;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  margin-bottom: 1rem;
  text-align: center;
  border: 1px solid #fee2e2;
}
.back .error-msg { background: #450a0a; color: #fca5a5; border-color: #7f1d1d; }

/* Password Visibility & Forgot Password */
.password-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.password-wrapper input {
  padding-right: 2.5rem; /* Space for the eye icon */
}

.toggle-password {
  position: absolute;
  right: 0.75rem;
  background: none;
  border: none;
  cursor: pointer;
  color: #6b7280;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.25rem;
  z-index: 10; /* Ensure button is above input */
  transition: color 0.2s;
  outline: none;
}

.toggle-password:focus {
  outline: 2px solid #4f46e5;
  outline-offset: 2px;
  border-radius: 0.25rem;
}

.toggle-password svg {
  pointer-events: none; /* Let clicks pass through to the button */
  display: block;
}

.toggle-password:hover {
  color: #4f46e5;
}

.toggle-password:active {
  transform: scale(0.95);
}

.back .toggle-password {
  color: #9ca3af;
}

.back .toggle-password:hover {
  color: #818cf8;
}

.back .toggle-password:focus {
  outline-color: #818cf8;
}

.forgot-wrapper {
  text-align: right;
  margin-top: 0.25rem;
}

.forgot-password {
  font-size: 0.75rem;
  color: #6b7280;
  text-decoration: none;
  transition: color 0.2s;
}

.forgot-password:hover {
  color: #4f46e5;
  text-decoration: underline;
}

.back .forgot-password {
  color: #9ca3af;
}

.back .forgot-password:hover {
  color: #818cf8;
}


</style>
