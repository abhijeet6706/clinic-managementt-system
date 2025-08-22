import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  updateDoc,
} from 'https://www.gstatic.com/firebasejs/9.17.1/firebase-firestore.js';
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-auth.js";
import { auth, db } from './firebase.js';

const patientsCollection = collection(db, 'patients');
const billsCollection = collection(db, 'bills');

// DOM Elements
const billSelect = document.getElementById('billSelect');
const symptomsInput = document.getElementById('symptomsInput');
const prescriptionInput = document.getElementById('prescriptionInput');
const addPrescriptionButton = document.getElementById('addPrescriptionButton');

// DOM Elements for Patient History
const doctorHistorySelect = document.getElementById('patientHistorySelect');
const doctorPatientHistoryDiv = document.getElementById('patientHistory');

// Alert notification function
function showAlert(message, type = 'info', duration = 5000) {
  const alertContainer = document.getElementById('alertContainer');
  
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
    button.innerHTML = '<i class="fas fa-save mr-2"></i>Add Prescription';
    button.classList.remove('opacity-75', 'cursor-not-allowed');
  }
}

onAuthStateChanged(auth, (user) => {
  if (user) {
    // User is signed in, get user details
    console.log("Email:", user.email);	  
    document.getElementById('user_email').innerHTML = user.email;
    showAlert(`Welcome back, Dr. ${user.email.split('@')[0]}!`, 'success');
  } else {
    // No user is signed in
    console.log("No user is currently logged in.");
    window.location.href = 'auth.html';
  }
});

// Initialize data
document.addEventListener('DOMContentLoaded', () => {
  loadPatientHistoryDropdowns();
  loadBills();
  showAlert('Loading patient data...', 'info');
});

// Load bills into dropdown
async function loadBills() {
  try {
    billSelect.innerHTML = `<option value="">Select Patient</option>`;
    const querySnapshot = await getDocs(billsCollection);
    
    if (querySnapshot.empty) {
      showAlert('No patients found. Please check back later.', 'warning');
      return;
    }
    
    querySnapshot.forEach((doc) => {
      const bill = doc.data();
      billSelect.innerHTML += `<option value="${doc.id}">Token no=${bill.patientId}, Name : ${bill.patientName}, Amount : ₹${bill.amount}</option>`;
    });
    
    showAlert(`Loaded ${querySnapshot.size} patient records`, 'success');
  } catch (error) {
    console.error('Error loading bills:', error);
    showAlert('Failed to load patient data. Please try again.', 'error');
  }
}

// Add prescription to the bill
addPrescriptionButton.addEventListener('click', async () => {
  const billId = billSelect.value;
  const symptoms = symptomsInput.value.trim();
  const prescription = prescriptionInput.value.trim();

  if (!billId) {
    showAlert('Please select a patient first.', 'warning');
    return;
  }

  if (!symptoms) {
    showAlert('Please enter patient symptoms.', 'warning');
    return;
  }

  if (!prescription) {
    showAlert('Please enter prescription details.', 'warning');
    return;
  }

  try {
    setLoading(addPrescriptionButton, true);
    showAlert('Adding prescription...', 'info');
    
    const billDoc = doc(db, 'bills', billId);
    await updateDoc(billDoc, { 
      symptoms, 
      prescription,
      updatedAt: new Date().toISOString(),
      updatedBy: auth.currentUser.email
    });    
    
    // Clear form
    symptomsInput.value = '';
    prescriptionInput.value = '';
    
    showAlert('Prescription added successfully!', 'success');
    loadBills();
  } catch (error) {
    console.error('Error adding prescription:', error);
    showAlert('Failed to add prescription. Please try again.', 'error');
  } finally {
    setLoading(addPrescriptionButton, false);
  }
});

// Load patients into history dropdowns (both receptionist and doctor)
async function loadPatientHistoryDropdowns() {
  try {
    const querySnapshot = await getDocs(patientsCollection);
    const options = `<option value="">Select Patient</option>`;
    const dropdownOptions = [...querySnapshot.docs]
      .map((doc) => {
        const patient = doc.data();
        return `<option value="${doc.id}">Token no=${patient.tokenNumber} ${patient.name} (${patient.age})</option>`;
      })
      .join('');

    doctorHistorySelect.innerHTML = options + dropdownOptions;
  } catch (error) {
    console.error('Error loading patient history dropdowns:', error);
    showAlert('Failed to load patient list. Please try again.', 'error');
  }
}

// Load patient history with bill amounts
async function loadPatientHistory(patientId, historyDiv) {
  if (!patientId) {
    historyDiv.innerHTML = `
      <div class="text-center text-gray-500">
        <i class="fas fa-user-injured text-4xl mb-4"></i>
        <p>Please select a patient to view their medical history</p>
      </div>
    `;
    return;
  }

  try {
    showAlert('Loading patient history...', 'info');
    
    const querySnapshot = await getDocs(billsCollection);
    const historyItems = [];
    
    querySnapshot.forEach((doc) => {
      const bill = doc.data();
      if (bill.patientId === patientId) {
        historyItems.push(`
          <div class="bg-white rounded-lg p-6 shadow-md mb-4 border-l-4 border-blue-500">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p class="text-sm text-gray-600"><strong>Token No:</strong> ${bill.patientId}</p>
                <p class="text-sm text-gray-600"><strong>Amount:</strong> ₹${bill.amount}</p>
                <p class="text-sm text-gray-600"><strong>Date:</strong> ${new Date(bill.createdAt).toLocaleString()}</p>
              </div>
              <div>
                <p class="text-sm text-gray-600"><strong>Symptoms:</strong> ${bill.symptoms || 'N/A'}</p>
                <p class="text-sm text-gray-600"><strong>Prescription:</strong> ${bill.prescription || 'N/A'}</p>
                ${bill.updatedBy ? `<p class="text-sm text-gray-600"><strong>Updated by:</strong> ${bill.updatedBy}</p>` : ''}
              </div>
            </div>
          </div>
        `);
      }
    });

    if (historyItems.length > 0) {
      historyDiv.innerHTML = `
        <div class="space-y-4">
          <h4 class="text-lg font-semibold text-gray-800 mb-4">Medical History (${historyItems.length} records)</h4>
          ${historyItems.join('')}
        </div>
      `;
      showAlert(`Found ${historyItems.length} medical records`, 'success');
    } else {
      historyDiv.innerHTML = `
        <div class="text-center text-gray-500">
          <i class="fas fa-file-medical text-4xl mb-4"></i>
          <p>No medical history available for this patient.</p>
        </div>
      `;
      showAlert('No medical history found for this patient', 'warning');
    }
  } catch (error) {
    console.error('Error loading patient history:', error);
    showAlert('Failed to load patient history. Please try again.', 'error');
    historyDiv.innerHTML = `
      <div class="text-center text-red-500">
        <i class="fas fa-exclamation-triangle text-4xl mb-4"></i>
        <p>Error loading patient history</p>
      </div>
    `;
  }
}

doctorHistorySelect.addEventListener('change', (e) => {
  console.log(e.target.value);
  loadPatientHistory(e.target.value, doctorPatientHistoryDiv);
}); 