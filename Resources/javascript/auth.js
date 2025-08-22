// Import Firebase SDK and necessary services
import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    sendPasswordResetEmail,
    sendEmailVerification,
  } from 'https://www.gstatic.com/firebasejs/9.17.1/firebase-auth.js';
  import {
    doc,
    setDoc,
    getDoc,
  } from 'https://www.gstatic.com/firebasejs/9.17.1/firebase-firestore.js';
  import { db, auth } from './firebase.js';
  
  // DOM Elements
  const loginSection = document.getElementById('loginSection');
  const registrationSection = document.getElementById('registrationSection');
  const forgotPasswordSection = document.getElementById('forgotPasswordSection');
  const emailVerificationSection = document.getElementById('emailVerificationSection');
  
  const loginEmail = document.getElementById('loginEmail');
  const loginPassword = document.getElementById('loginPassword');
  const loginButton = document.getElementById('loginButton');
  const loginError = document.getElementById('loginError');
  
  const registerEmail = document.getElementById('registerEmail');
  const registerPassword = document.getElementById('registerPassword');
  const registerRole = document.getElementById('registerRole');
  const registerButton = document.getElementById('registerButton');
  const registerError = document.getElementById('registerError');
  
  const forgotPasswordEmail = document.getElementById('forgotPasswordEmail');
  const resetPasswordButton = document.getElementById('resetPasswordButton');
  const forgotPasswordError = document.getElementById('forgotPasswordError');
  
  const resendVerificationBtn = document.getElementById('resendVerificationBtn');
  const backToSignUpBtn = document.getElementById('backToSignUpBtn');
  
  const switchToRegisterButton = document.getElementById('switchToRegisterButton');
  const switchToLoginButton = document.getElementById('switchToLoginButton');
  const forgotPasswordBtn = document.getElementById('forgotPasswordBtn');
  const backToLoginBtn = document.getElementById('backToLoginBtn');

  // Form switching functionality
  function showForm(formId) {
    // Hide all forms
    loginSection.classList.add('hidden');
    registrationSection.classList.add('hidden');
    forgotPasswordSection.classList.add('hidden');
    emailVerificationSection.classList.add('hidden');
    
    // Show the requested form
    document.getElementById(formId).classList.remove('hidden');
    
    // Add entrance animation
    const form = document.getElementById(formId);
    form.style.opacity = '0';
    form.style.transform = 'translateY(20px)';
    setTimeout(() => {
      form.style.opacity = '1';
      form.style.transform = 'translateY(0)';
    }, 50);
  }

  // Show alert notification function
  function showAlert(message, type = 'info', duration = 5000) {
    // Remove existing alerts
    const existingAlerts = document.querySelectorAll('.alert-notification');
    existingAlerts.forEach(alert => alert.remove());

    // Create alert element
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert-notification fixed top-4 right-4 px-6 py-4 rounded-lg shadow-2xl transform translate-x-full transition-all duration-300 z-50 max-w-sm`;
    
    // Set alert styles based on type
    switch(type) {
      case 'success':
        alertDiv.className += ' bg-green-500 text-white border-l-4 border-green-600';
        break;
      case 'error':
        alertDiv.className += ' bg-red-500 text-white border-l-4 border-red-600';
        break;
      case 'warning':
        alertDiv.className += ' bg-yellow-500 text-white border-l-4 border-yellow-600';
        break;
      case 'info':
      default:
        alertDiv.className += ' bg-blue-500 text-white border-l-4 border-blue-600';
        break;
    }

    // Add icon based on type
    let icon = '';
    switch(type) {
      case 'success':
        icon = '<i class="fas fa-check-circle mr-3 text-lg"></i>';
        break;
      case 'error':
        icon = '<i class="fas fa-exclamation-circle mr-3 text-lg"></i>';
        break;
      case 'warning':
        icon = '<i class="fas fa-exclamation-triangle mr-3 text-lg"></i>';
        break;
      case 'info':
      default:
        icon = '<i class="fas fa-info-circle mr-3 text-lg"></i>';
        break;
    }

    alertDiv.innerHTML = `
      <div class="flex items-center justify-between">
        <div class="flex items-center">
          ${icon}
          <span class="font-medium">${message}</span>
        </div>
        <button class="ml-4 text-white hover:text-gray-200 transition-colors duration-200" onclick="this.parentElement.parentElement.remove()">
          <i class="fas fa-times"></i>
        </button>
      </div>
    `;

    // Add to body
    document.body.appendChild(alertDiv);

    // Show alert with animation
    setTimeout(() => {
      alertDiv.style.transform = 'translateX(0)';
    }, 100);

    // Auto-hide after duration
    setTimeout(() => {
      alertDiv.style.transform = 'translateX(full)';
      setTimeout(() => {
        if (alertDiv.parentElement) {
          alertDiv.remove();
        }
      }, 300);
    }, duration);

    // Add click to dismiss
    alertDiv.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      alertDiv.style.transform = 'translateX(full)';
      setTimeout(() => {
        if (alertDiv.parentElement) {
          alertDiv.remove();
        }
      }, 300);
    });
  }

  // Show error message function
  function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    errorElement.textContent = message;
    errorElement.classList.remove('hidden');
    errorElement.style.transform = 'translateX(0)';
    
    // Also show alert notification
    showAlert(message, 'error');
    
    setTimeout(() => {
      errorElement.style.transform = 'translateX(full)';
      setTimeout(() => {
        errorElement.classList.add('hidden');
      }, 300);
    }, 5000);
  }

  // Show success message function
  function showSuccess(message) {
    showAlert(message, 'success');
  }

  // Show warning message function
  function showWarning(message) {
    showAlert(message, 'warning');
  }

  // Show info message function
  function showInfo(message) {
    showAlert(message, 'info');
  }

  // Loading state management
  function setLoading(button, isLoading) {
    if (isLoading) {
      button.disabled = true;
      button.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Processing...';
      button.classList.add('opacity-75', 'cursor-not-allowed');
    } else {
      button.disabled = false;
      if (button.id === 'loginButton') {
        button.innerHTML = '<i class="fas fa-sign-in-alt mr-2"></i>Sign In';
      } else if (button.id === 'registerButton') {
        button.innerHTML = '<i class="fas fa-user-plus mr-2"></i>Create Account';
      } else if (button.id === 'resetPasswordButton') {
        button.innerHTML = '<i class="fas fa-paper-plane mr-2"></i>Send Reset Link';
      } else if (button.id === 'resendVerificationBtn') {
        button.innerHTML = '<i class="fas fa-redo mr-2"></i>Resend Verification Email';
      }
      button.classList.remove('opacity-75', 'cursor-not-allowed');
    }
  }

  // Event listeners for form switching
  switchToRegisterButton.addEventListener('click', () => {
    showForm('registrationSection');
  });

  switchToLoginButton.addEventListener('click', () => {
    showForm('loginSection');
  });

  forgotPasswordBtn.addEventListener('click', () => {
    showForm('forgotPasswordSection');
  });

  backToLoginBtn.addEventListener('click', () => {
    showForm('loginSection');
  });

  backToSignUpBtn.addEventListener('click', () => {
    showForm('registrationSection');
  });
  
  // Login User
  loginButton.addEventListener('click', async (e) => {
    e.preventDefault();
    const email = loginEmail.value.trim();
    const password = loginPassword.value;
  
    if (!email || !password) {
      showError('loginError', 'Both email and password are required.');
      return;
    }

    if (!email.includes('@')) {
      showError('loginError', 'Please enter a valid email address.');
      return;
    }
  
    try {
      setLoading(loginButton, true);
      showInfo('Signing you in...');
      
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;
  
      // Check if email is verified
      if (!user.emailVerified) {
        showError('loginError', 'Please verify your email before signing in. Check your inbox for the verification link.');
        return;
      }

      // Check user's role from Firestore
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        const userData = userDoc.data();
        const role = userData.role;
  
        showSuccess('Login successful! Redirecting...');
        
        // Redirect based on role
        setTimeout(() => {
          if (role === 'receptionist') {
            window.location.href = 'receptionist.html';
          } else if (role === 'doctor') {
            window.location.href = 'doctor.html';
          }
        }, 1500);
      } else {
        showError('loginError', 'User role not found. Please contact support.');
      }
    } catch (error) {
      let errorMessage = 'An error occurred during login.';
      
      if (error.code === 'auth/user-not-found') {
        errorMessage = 'No account found with this email address.';
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = 'Incorrect password. Please try again.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address format.';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = 'Too many failed attempts. Please try again later.';
      } else if (error.code === 'auth/user-disabled') {
        errorMessage = 'This account has been disabled. Please contact support.';
      }
      
      showError('loginError', errorMessage);
    } finally {
      setLoading(loginButton, false);
    }
  });
  
  // Register User
  registerButton.addEventListener('click', async (e) => {
    e.preventDefault();
    const email = registerEmail.value.trim();
    const password = registerPassword.value;
    const role = registerRole.value;
  
    if (!email || !password || !role) {
      showError('registerError', 'All fields are required.');
      return;
    }

    if (!email.includes('@')) {
      showError('registerError', 'Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      showError('registerError', 'Password must be at least 6 characters long.');
      return;
    }
  
    try {
      setLoading(registerButton, true);
      showInfo('Creating your account...');
      
      // Register with Firebase Authentication
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;
  
      // Send email verification
      await sendEmailVerification(user);
  
      // Save role in Firestore
      await setDoc(doc(db, 'users', user.uid), {
        email: user.email,
        role: role,
        createdAt: new Date().toISOString(),
        emailVerified: false,
      });
  
      showSuccess('Account created successfully! Please check your email for verification.');
      
      // Clear form
      registerEmail.value = '';
      registerPassword.value = '';
      registerRole.value = '';
      
      // Show email verification section
      setTimeout(() => {
        showForm('emailVerificationSection');
      }, 2000);
      
    } catch (error) {
      let errorMessage = 'An error occurred during registration.';
      
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'An account with this email already exists.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address format.';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'Password is too weak. Please choose a stronger password.';
      }
      
      showError('registerError', errorMessage);
    } finally {
      setLoading(registerButton, false);
    }
  });

  // Forgot Password
  resetPasswordButton.addEventListener('click', async (e) => {
    e.preventDefault();
    const email = forgotPasswordEmail.value.trim();
  
    if (!email) {
      showError('forgotPasswordError', 'Please enter your email address.');
      return;
    }

    if (!email.includes('@')) {
      showError('forgotPasswordError', 'Please enter a valid email address.');
      return;
    }
  
    try {
      setLoading(resetPasswordButton, true);
      showInfo('Sending password reset link...');
      
      await sendPasswordResetEmail(auth, email);
      
      showSuccess('Password reset link sent! Please check your email.');
      
      // Clear form
      forgotPasswordEmail.value = '';
      
      // Return to login form after a delay
      setTimeout(() => {
        showForm('loginSection');
      }, 2000);
      
    } catch (error) {
      let errorMessage = 'An error occurred while sending reset link.';
      
      if (error.code === 'auth/user-not-found') {
        errorMessage = 'No account found with this email address.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address format.';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = 'Too many requests. Please try again later.';
      }
      
      showError('forgotPasswordError', errorMessage);
    } finally {
      setLoading(resetPasswordButton, false);
    }
  });

  // Resend Verification Email
  resendVerificationBtn.addEventListener('click', async () => {
    try {
      setLoading(resendVerificationBtn, true);
      showInfo('Sending verification email...');
      
      const user = auth.currentUser;
      if (user) {
        await sendEmailVerification(user);
        showSuccess('Verification email sent! Please check your inbox.');
      } else {
        showError('registerError', 'No user found. Please try registering again.');
      }
      
    } catch (error) {
      showError('registerError', 'Failed to send verification email. Please try again.');
    } finally {
      setLoading(resendVerificationBtn, false);
    }
  });

  // Add input focus effects
  const inputs = document.querySelectorAll('input, select');
  inputs.forEach(input => {
    input.addEventListener('focus', () => {
      input.parentElement.classList.add('ring-2', 'ring-blue-500');
    });
    
    input.addEventListener('blur', () => {
      input.parentElement.classList.remove('ring-2', 'ring-blue-500');
    });
  });

  // Add form validation on input
  loginEmail.addEventListener('input', () => {
    if (loginError.textContent) {
      loginError.textContent = '';
      loginError.classList.add('hidden');
    }
  });

  loginPassword.addEventListener('input', () => {
    if (loginError.textContent) {
      loginError.textContent = '';
      loginError.classList.add('hidden');
    }
  });

  registerEmail.addEventListener('input', () => {
    if (registerError.textContent) {
      registerError.textContent = '';
      registerError.classList.add('hidden');
    }
  });

  registerPassword.addEventListener('input', () => {
    if (registerError.textContent) {
      registerError.textContent = '';
      registerError.classList.add('hidden');
    }
  });

  registerRole.addEventListener('change', () => {
    if (registerError.textContent) {
      registerError.textContent = '';
      registerError.classList.add('hidden');
    }
  });

  forgotPasswordEmail.addEventListener('input', () => {
    if (forgotPasswordError.textContent) {
      forgotPasswordError.textContent = '';
      forgotPasswordError.classList.add('hidden');
    }
  });

  // Initialize form display
  document.addEventListener('DOMContentLoaded', () => {
    // Show login form by default
    showForm('loginSection');
    
    // Add entrance animations
    loginSection.style.opacity = '1';
    loginSection.style.transform = 'translateY(0)';
    
    // Show welcome message
    setTimeout(() => {
      showInfo('Welcome to Clinic Management System! Please sign in to continue.');
    }, 1000);
  });
  
