const passwordBox = document.getElementById("password");
const lengthSlider = document.getElementById("lengthSlider");
const lengthVal = document.getElementById("lengthVal");
const upperCheck = document.getElementById("uppercase");
const lowerCheck = document.getElementById("lowercase");
const numberCheck = document.getElementById("numbers");
const symbolCheck = document.getElementById("symbols");
const strengthBar = document.getElementById("strengthBar");
const strengthText = document.getElementById("strengthText");
const historyList = document.getElementById("historyList");

let passwordHistory = JSON.parse(localStorage.getItem("cipherHistory")) || [];

const chars = {
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lower: "abcdefghijklmnopqrstuvwxyz",
  number: "0123456789",
  symbol: "!@#$%^&*()_+~`|}{[]:;?><,./-="
};

// Update length display
lengthSlider.addEventListener("input", () => {
  lengthVal.textContent = lengthSlider.value;
});

function createPassword() {
  let charset = "";
  if (upperCheck.checked) charset += chars.upper;
  if (lowerCheck.checked) charset += chars.lower;
  if (numberCheck.checked) charset += chars.number;
  if (symbolCheck.checked) charset += chars.symbol;

  if (charset === "") {
    passwordBox.value = "SELECT OPTIONS";
    updateStrength(0);
    return;
  }

  let password = "";
  const length = parseInt(lengthSlider.value);

  // Ensure at least one of each selected type is included
  if (upperCheck.checked) password += chars.upper[Math.floor(Math.random() * chars.upper.length)];
  if (lowerCheck.checked) password += chars.lower[Math.floor(Math.random() * chars.lower.length)];
  if (numberCheck.checked) password += chars.number[Math.floor(Math.random() * chars.number.length)];
  if (symbolCheck.checked) password += chars.symbol[Math.floor(Math.random() * chars.symbol.length)];

  while (password.length < length) {
    password += charset[Math.floor(Math.random() * charset.length)];
  }

  // Shuffle the password
  password = password.split('').sort(() => Math.random() - 0.5).join('');
  
  passwordBox.value = password;
  calculateStrength(password);
  addToHistory(password);
}

function calculateStrength(password) {
  let strength = 0;
  if (password.length > 8) strength += 1;
  if (password.length > 12) strength += 1;
  if (/[A-Z]/.test(password)) strength += 1;
  if (/[0-9]/.test(password)) strength += 1;
  if (/[^A-Za-z0-9]/.test(password)) strength += 1;

  updateStrength(strength);
}

function updateStrength(score) {
  const levels = [
    { text: "Very Weak", color: "#ff4d4d", width: "20%" },
    { text: "Weak", color: "#ffa64d", width: "40%" },
    { text: "Fair", color: "#ffcc00", width: "60%" },
    { text: "Strong", color: "#00ff88", width: "80%" },
    { text: "Ultra", color: "#00f2ff", width: "100%" }
  ];

  const level = levels[Math.min(score, 4)];
  strengthBar.style.width = level.width;
  strengthBar.style.backgroundColor = level.color;
  strengthText.textContent = level.text;
  strengthText.style.color = level.color;
  strengthBar.style.boxShadow = `0 0 10px ${level.color}`;
}

function addToHistory(password) {
  passwordHistory.unshift(password);
  if (passwordHistory.length > 5) passwordHistory.pop();
  localStorage.setItem("cipherHistory", JSON.stringify(passwordHistory));
  renderHistory();
}

function renderHistory() {
  historyList.innerHTML = passwordHistory.map(pw => `
    <div class="history-item">
      <span class="history-val">${pw.substring(0, 15)}${pw.length > 15 ? "..." : ""}</span>
      <span class="history-copy" onclick="copyValue('${pw}')">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
      </span>
    </div>
  `).join("");
}

function clearHistory() {
  passwordHistory = [];
  localStorage.removeItem("cipherHistory");
  renderHistory();
  showToast("LOGS WIPED");
}

async function copyValue(val) {
  try {
    await navigator.clipboard.writeText(val);
    showToast("COPIED TO VAULT");
  } catch (err) {
    console.error("Failed to copy!", err);
  }
}

async function copyPassword() {
  if (passwordBox.value === "" || passwordBox.value === "GENERATE PASSWORD" || passwordBox.value === "SELECT OPTIONS") return;
  copyValue(passwordBox.value);
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.style.opacity = "1";
  setTimeout(() => {
    toast.style.opacity = "0";
  }, 2000);
}

function generateQR() {
  const val = passwordBox.value;
  if (val === "" || val === "GENERATE PASSWORD" || val === "SELECT OPTIONS") {
    showToast("GENERATE FIRST");
    return;
  }

  const qrContainer = document.getElementById("qrCodeContainer");
  const modal = document.getElementById("qrModal");
  
  // Use GoQR API
  const size = 180;
  qrContainer.innerHTML = `<img src="https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(val)}" alt="QR Code" />`;
  
  modal.style.display = "flex";
}

function closeQR() {
  document.getElementById("qrModal").style.display = "none";
}

// Close modal on outside click
window.onclick = function(event) {
  const modal = document.getElementById("qrModal");
  if (event.target == modal) {
    closeQR();
  }
}

// Initial setup
renderHistory();
createPassword();



