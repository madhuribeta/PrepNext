/**
 * ExamPrep Hub - Auth Page Scripts
 * 
 * Handles login and registration form submissions.
 * Validates inputs, communicates with the API, and manages redirects.
 */

document.addEventListener('DOMContentLoaded', () => {
  // If already logged in, redirect to dashboard
  redirectIfLoggedIn();

  // Student login form (roll number)
  const loginForm = getEl('loginForm');
  if (loginForm) {
    initStudentLoginForm(loginForm);
  }

  // Admin login form (email)
  const adminLoginForm = getEl('adminLoginForm');
  if (adminLoginForm) {
    initAdminLoginForm(adminLoginForm);
  }

  // Initialize register form if present
  const registerForm = getEl('registerForm');
  if (registerForm) {
    initRegisterForm(registerForm);
  }

  // Initialize password visibility toggles
  initPasswordToggles();
});

// ---------------------
// Student Login Form Handler (Roll Number)
// ---------------------

function initStudentLoginForm(form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = form.querySelector('button[type="submit"]');
    const rollNumber = getEl('loginRollNumber').value.trim();
    const password = getEl('loginPassword').value;

    if (!rollNumber) {
      showToast('Please enter your Roll Number.', 'warning');
      getEl('loginRollNumber').focus();
      return;
    }

    if (!password) {
      showToast('Please enter your password.', 'warning');
      getEl('loginPassword').focus();
      return;
    }

    setButtonLoading(submitBtn, true);

    try {
      const response = await apiRequest('/auth/login', {
        method: 'POST',
        body: { rollNumber, password }
      });

      if (response.success) {
        saveAuth(response.data.token, {
          _id: response.data._id,
          name: response.data.name,
          email: response.data.email,
          rollNumber: response.data.rollNumber,
          role: response.data.role
        });

        showToast('Login successful! Redirecting...', 'success');
        setTimeout(() => redirectToDashboard(response.data), 800);
      } else {
        showToast(response.message || 'Login failed. Please try again.', 'error');
        setButtonLoading(submitBtn, false);
      }
    } catch (error) {
      showToast('Something went wrong. Please try again.', 'error');
      setButtonLoading(submitBtn, false);
    }
  });
}

// ---------------------
// Admin Login Form Handler (Email)
// ---------------------

function initAdminLoginForm(form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = form.querySelector('button[type="submit"]');
    const email = getEl('adminEmail').value.trim();
    const password = getEl('adminPassword').value;

    if (!email || !isValidEmail(email)) {
      showToast('Please enter a valid Email.', 'warning');
      getEl('adminEmail').focus();
      return;
    }

    if (!password) {
      showToast('Please enter your password.', 'warning');
      getEl('adminPassword').focus();
      return;
    }

    setButtonLoading(submitBtn, true);

    try {
      const response = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email, password }
      });

      if (response.success) {
        if (response.data.role !== 'admin') {
          showToast('Access denied. You are not an admin.', 'error');
          setButtonLoading(submitBtn, false);
          return;
        }
        saveAuth(response.data.token, response.data);
        showToast('Admin login successful!', 'success');
        setTimeout(() => redirectToDashboard(response.data), 800);
      } else {
        showToast(response.message || 'Login failed. Please try again.', 'error');
        setButtonLoading(submitBtn, false);
      }
    } catch (error) {
      showToast('Something went wrong. Please try again.', 'error');
      setButtonLoading(submitBtn, false);
    }
  });
}

// ---------------------
// Register Form Handler
// ---------------------

function initRegisterForm(form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = form.querySelector('button[type="submit"]');
    const name = getEl('registerName').value.trim();
    const rollNumber = getEl('registerRollNumber') ? getEl('registerRollNumber').value.trim() : '';
    const email = getEl('registerEmail').value.trim();
    const password = getEl('registerPassword').value;
    const confirmPassword = getEl('registerConfirmPassword').value;

    // Client-side validation
    if (!name) {
      showToast('Please enter your full name.', 'warning');
      getEl('registerName').focus();
      return;
    }

    if (name.length < 2) {
      showToast('Name must be at least 2 characters long.', 'warning');
      getEl('registerName').focus();
      return;
    }

    if (!rollNumber) {
      showToast('Please enter your Roll Number.', 'warning');
      getEl('registerRollNumber').focus();
      return;
    }

    if (!email) {
      showToast('Please enter your email address.', 'warning');
      getEl('registerEmail').focus();
      return;
    }

    if (!isValidEmail(email)) {
      showToast('Please enter a valid email address.', 'warning');
      getEl('registerEmail').focus();
      return;
    }

    if (!password) {
      showToast('Please enter a password.', 'warning');
      getEl('registerPassword').focus();
      return;
    }

    if (password.length < 6) {
      showToast('Password must be at least 6 characters long.', 'warning');
      getEl('registerPassword').focus();
      return;
    }

    if (password !== confirmPassword) {
      showToast('Passwords do not match.', 'warning');
      getEl('registerConfirmPassword').focus();
      return;
    }

    // Show loading state
    setButtonLoading(submitBtn, true);

    try {
      const response = await apiRequest('/auth/register', {
        method: 'POST',
        body: { name, email, password, rollNumber, role: 'student' }
      });

      if (response.success) {
        // Save auth data
        saveAuth(response.data.token, {
          _id: response.data._id,
          name: response.data.name,
          email: response.data.email,
          rollNumber: response.data.rollNumber,
          role: response.data.role
        });

        showToast('Registration successful! Redirecting...', 'success');

        // Redirect after short delay
        setTimeout(() => {
          redirectToDashboard(response.data);
        }, 800);
      } else {
        showToast(response.message || 'Registration failed. Please try again.', 'error');
        setButtonLoading(submitBtn, false);
      }
    } catch (error) {
      showToast('Something went wrong. Please try again.', 'error');
      setButtonLoading(submitBtn, false);
    }
  });
}

// ---------------------
// Password Visibility Toggle
// ---------------------

function initPasswordToggles() {
  const toggleBtns = document.querySelectorAll('.password-toggle');

  toggleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = btn.parentElement.querySelector('input');
      const icon = btn.querySelector('i');

      if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('bi-eye');
        icon.classList.add('bi-eye-slash');
      } else {
        input.type = 'password';
        icon.classList.remove('bi-eye-slash');
        icon.classList.add('bi-eye');
      }
    });
  });
}

// ---------------------
// Validation Helpers
// ---------------------

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean}
 */
function isValidEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}
