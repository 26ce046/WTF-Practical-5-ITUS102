/* =========================================================
   Practical 5 – CityCare Hospital | script.js
   Client-side validation with Regular Expressions (RegEx),
   HTML5 attributes, secure input handling and password
   strength checking. Submission is blocked until every
   validation rule passes.
   ========================================================= */

const form = document.getElementById('reg-form');
const statusBox = document.getElementById('form-status');

// ---------- Regular Expressions ----------
const REGEX = {
  name: /^[A-Za-z\s.'-]{2,60}$/,                                  // letters & spaces only
  email: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/,      // standard email
  mobile: /^[6-9]\d{9}$/,                                          // 10-digit Indian mobile
  password: /^(?=.*[A-Z])(?=.*\d)(?=.*[^\A-Za-z0-9]).{8,32}$/      // strong password
};

// =========================================================
// Helper: set field state + message
// =========================================================
function setField(inputId, isValid, message, showOk = true) {
  const input = document.getElementById(inputId);
  const msg = document.getElementById(inputId + '-msg');

  if (input) {
    input.classList.toggle('valid', isValid);
    input.classList.toggle('invalid', !isValid);
  }

  if (msg) {
    msg.textContent = isValid ? (showOk ? '✓ Looks good' : '') : message;
    msg.classList.toggle('ok', isValid && showOk);
  }
  return isValid;
}

// =========================================================
// Individual validators (each returns true/false)
// =========================================================
function validateName() {
  const value = document.getElementById('fullname').value.trim();   // trim spaces
  if (!value) return setField('fullname', false, 'Full name is required.');
  if (!REGEX.name.test(value)) {
    return setField('fullname', false, 'Use letters, spaces, dots and hyphens only (2–60 chars).');
  }
  return setField('fullname', true, '');
}

function validateEmail() {
  const value = document.getElementById('email').value.trim().toLowerCase();
  if (!value) return setField('email', false, 'Email address is required.');
  if (!REGEX.email.test(value)) {
    return setField('email', false, 'Enter a valid email e.g. name@example.com');
  }
  return setField('email', true, '');
}

function validateMobile() {
  const value = document.getElementById('mobile').value.replace(/\s/g, '');
  document.getElementById('mobile').value = value;                  // strip spaces
  if (!value) return setField('mobile', false, 'Mobile number is required.');
  if (!REGEX.mobile.test(value)) {
    return setField('mobile', false, 'Enter a valid 10-digit number starting with 6–9.');
  }
  return setField('mobile', true, '');
}

function validateDOB() {
  const value = document.getElementById('dob').value;
  if (!value) return setField('dob', false, 'Date of birth is required.');
  const dob = new Date(value);
  const now = new Date();
  if (isNaN(dob.getTime()) || dob > now) {
    return setField('dob', false, 'Date of birth must be a valid past date.');
  }
  const age = (now - dob) / (365.25 * 24 * 3600 * 1000);
  if (age > 120) return setField('dob', false, 'Please enter a realistic date of birth.');
  return setField('dob', true, '');
}

function validateGender() {
  const selected = form.querySelector('input[name="gender"]:checked');
  const msg = document.getElementById('gender-msg');
  if (!selected) {
    msg.textContent = 'Please select a gender option.';
    msg.classList.remove('ok');
    return false;
  }
  msg.textContent = '✓ Selected';
  msg.classList.add('ok');
  return true;
}

function validateAddress() {
  const value = document.getElementById('address').value.trim();
  if (value.length < 10) {
    return setField('address', false, 'Please enter a complete address (min 10 characters).');
  }
  return setField('address', true, '');
}

function passwordStrength(value) {
  let score = 0;
  if (value.length >= 8) score++;
  if (value.length >= 12) score++;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score++;
  if (/\d/.test(value)) score++;
  if (/[^A-Za-z0-9]/.test(value)) score++;
  return Math.min(score, 4);                                        // 0–4
}

function validatePassword() {
  const value = document.getElementById('password').value;
  const bar = document.getElementById('strength-bar');
  const score = passwordStrength(value);

  const labels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['#ef4444', '#ef4444', '#f59e0b', '#84cc16', '#16a34a'];
  bar.style.width = (score * 25) + '%';
  bar.style.background = colors[score];

  if (!value) {
    return setField('password', false, 'Password is required.');
  }
  if (!REGEX.password.test(value)) {
    return setField('password', false,
      'Min 8 chars with at least 1 uppercase letter, 1 digit and 1 special character.');
  }
  const msg = document.getElementById('password-msg');
  msg.textContent = '✓ Strong password (' + labels[score] + ')';
  msg.classList.add('ok');
  document.getElementById('password').classList.add('valid');
  document.getElementById('password').classList.remove('invalid');
  return true;
}

function validateConfirm() {
  const pass = document.getElementById('password').value;
  const confirm = document.getElementById('confirm').value;
  if (!confirm) return setField('confirm', false, 'Please re-enter your password.');
  if (pass !== confirm) return setField('confirm', false, 'Passwords do not match.');
  return setField('confirm', true, '');
}

function validateFile() {
  const file = document.getElementById('idproof').files[0];
  if (!file) return setField('idproof', false, 'ID proof is required.');

  const allowed = ['application/pdf', 'image/jpeg', 'image/png'];
  if (!allowed.includes(file.type)) {
    return setField('idproof', false, 'Only PDF, JPG or PNG files are accepted.');
  }
  if (file.size > 2 * 1024 * 1024) {
    return setField('idproof', false, 'File must be smaller than 2 MB.');
  }
  return setField('idproof', true, '✓ ' + file.name + ' (' + (file.size / 1024).toFixed(0) + ' KB)');
}

function validateConsent() {
  const checked = document.getElementById('consent').checked;
  return setField('consent', checked, 'You must agree to continue.', false);
}

// =========================================================
// Attach live validation (blur + input events)
// =========================================================
const liveRules = {
  fullname: validateName,
  email: validateEmail,
  mobile: validateMobile,
  dob: validateDOB,
  address: validateAddress,
  password: validatePassword,
  confirm: validateConfirm,
  idproof: validateFile,
  consent: validateConsent
};

Object.keys(liveRules).forEach(id => {
  const el = document.getElementById(id);
  const eventName = (el.type === 'file' || el.type === 'checkbox' || el.type === 'date') ? 'change' : 'blur';
  el.addEventListener(eventName, liveRules[id]);
  el.addEventListener('input', function () {                        // live while typing
    if (el.classList.contains('invalid') || id === 'password') liveRules[id]();
  });
});

form.querySelectorAll('input[name="gender"]').forEach(radio => {
  radio.addEventListener('change', validateGender);
});

// ---------- Reset button ----------
document.getElementById('reset-btn').addEventListener('click', function () {
  form.querySelectorAll('.valid, .invalid').forEach(el => {
    el.classList.remove('valid', 'invalid');
  });
  form.querySelectorAll('.msg').forEach(m => { m.textContent = ''; m.classList.remove('ok'); });
  document.getElementById('strength-bar').style.width = '0';
  statusBox.className = 'status';
  statusBox.textContent = '';
});

// =========================================================
// Submit handler – BLOCK submission until all rules pass
// =========================================================
form.addEventListener('submit', function (e) {
  e.preventDefault();                                                // prevent default submit

  // Trim all text inputs securely before validating
  form.querySelectorAll('input[type="text"], input[type="tel"], textarea').forEach(el => {
    el.value = el.value.trim();
  });

  const results = [
    validateName(), validateEmail(), validateMobile(), validateDOB(),
    validateGender(), validateAddress(), validatePassword(),
    validateConfirm(), validateFile(), validateConsent()
  ];

  const firstFailure = results.indexOf(false);

  if (firstFailure !== -1) {
    statusBox.className = 'status fail show';
    statusBox.textContent = '⚠ Form not submitted – please fix the highlighted field(s).';
    // Focus the first invalid control
    const invalidEl = form.querySelector('.invalid, input[name="gender"]:not(:checked)');
    if (invalidEl) invalidEl.focus();
    return;                                                          // submission blocked
  }

  // All validations passed → show success summary (no server in this demo)
  const name = document.getElementById('fullname').value;
  const email = document.getElementById('email').value;
  const mobile = document.getElementById('mobile').value;
  const blood = document.getElementById('blood').value || 'Not specified';

  statusBox.className = 'status ok show';
  statusBox.innerHTML =
    '✅ Registration successful! A confirmation will be sent to <strong>' + email + '</strong>.<br>' +
    'Patient: <strong>' + name + '</strong> &bull; Mobile: <strong>' + mobile +
    '</strong> &bull; Blood group: <strong>' + blood + '</strong>';

  // In a real application the form data would be sent to a server here,
  // e.g. fetch('/api/register', { method: 'POST', body: new FormData(form) })
});

console.log('%cCityCare validation module ready 🏥', 'color:#0f766e;font-weight:bold;font-size:14px;');
