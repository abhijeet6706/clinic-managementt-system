// Import Firebase functions
import { signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/9.17.1/firebase-auth.js';
import { auth } from './firebase.js';

// DOM Elements
const logoutButton = document.getElementById('logoutButton');
const cancelLogoutButton = document.getElementById('cancelLogout');
const confirmLogoutButton = document.getElementById('confirmLogout');
const currentUserSpan = document.getElementById('currentUser');

// Check if we're on the logout confirmation page
const isLogoutPage = window.location.pathname.includes('logout.html');

// Show alert notification function
function showAlert(message, type = 'info', duration = 5000) {
  const alertContainer = document.getElementById('alertContainer');
  if (!alertContainer) return;
  
  // Remove existing alerts
  const existingAlerts = alertContainer.querySelectorAll('.alert');
  existingAlerts.forEach(alert => alert.remove());

  // Create alert element
  const alertDiv = document.createElement('div');
  alertDiv.className = `alert mb-4 px-6 py-4 rounded-lg shadow-2xl transform translate-x-full transition-all duration-300 max-w-sm`;
  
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

  // Add to container
  alertContainer.appendChild(alertDiv);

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
}

// Loading state management
function setLoading(button, isLoading) {
  if (isLoading) {
    button.disabled = true;
    button.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Processing...';
    button.classList.add('opacity-75', 'cursor-not-allowed');
  } else {
    button.disabled = false;
    if (button.id === 'confirmLogout') {
      button.innerHTML = '<i class="fas fa-sign-out-alt mr-2"></i>Logout';
    } else if (button.id === 'logoutButton') {
      button.innerHTML = '<i class="fas fa-sign-out-alt mr-2"></i>Logout';
    }
    button.classList.remove('opacity-75', 'cursor-not-allowed');
  }
}

// Logout functionality
async function performLogout() {
  try {
    setLoading(confirmLogoutButton || logoutButton, true);
    showAlert('Logging out...', 'info');
    
    await signOut(auth);
    
    showAlert('Logged out successfully!', 'success');
    
    // Redirect to login page after a short delay
    setTimeout(() => {
      window.location.href = 'auth.html';
    }, 1500);
    
  } catch (error) {
    console.error('Error logging out:', error.message);
    showAlert('Failed to logout. Please try again.', 'error');
    setLoading(confirmLogoutButton || logoutButton, false);
  }
}

// Handle logout button click (from other pages)
if (logoutButton && !isLogoutPage) {
  logoutButton.addEventListener('click', () => {
    // Redirect to logout confirmation page
    window.location.href = 'logout.html';
  });
}

// Handle logout confirmation page
if (isLogoutPage) {
  // Check authentication state
  onAuthStateChanged(auth, (user) => {
    if (user) {
      // User is signed in, show user info
      currentUserSpan.textContent = user.email;
    } else {
      // No user is signed in, redirect to login
      window.location.href = 'auth.html';
    }
  });

  // Cancel logout - go back to previous page
  if (cancelLogoutButton) {
    cancelLogoutButton.addEventListener('click', () => {
      // Try to go back to previous page, or redirect to auth
      if (document.referrer && !document.referrer.includes('logout.html')) {
        window.history.back();
      } else {
        window.location.href = 'auth.html';
      }
    });
  }

  // Confirm logout
  if (confirmLogoutButton) {
    confirmLogoutButton.addEventListener('click', performLogout);
  }

  // Handle keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      // Escape key cancels logout
      cancelLogoutButton.click();
    } else if (e.key === 'Enter') {
      // Enter key confirms logout
      confirmLogoutButton.click();
    }
  });
}
