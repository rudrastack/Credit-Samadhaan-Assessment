// DOM elements
const loanAmountInput = document.getElementById("loanAmountInput");
const loanAmountSlider = document.getElementById("loanAmountSlider");

const interestRateInput = document.getElementById("interestRateInput");
const interestRateSlider = document.getElementById("interestRateSlider");

const tenureInput = document.getElementById("tenureInput");
const tenureSlider = document.getElementById("tenureSlider");
const btnYears = document.getElementById("btnYears");
const btnMonths = document.getElementById("btnMonths");
const tenureMinLabel = document.getElementById("tenureMinLabel");
const tenureMaxLabel = document.getElementById("tenureMaxLabel");

const monthlyEmiEl = document.getElementById("monthlyEmi");
const totalPrincipalEl = document.getElementById("totalPrincipal");
const totalInterestEl = document.getElementById("totalInterest");
const totalPaymentEl = document.getElementById("totalPayment");
const principalBar = document.getElementById("principalBar");
const interestBar = document.getElementById("interestBar");

let tenureUnit = "years"; // "years" or "months"

// Format numbers in Indian Rupee style (e.g., ₹5,00,000)
function formatCurrency(amount) {
  return "₹" + Math.round(amount).toLocaleString("en-IN");
}

// Core EMI calculation:
// EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
// P = principal, r = monthly interest rate, n = total months
function calculateEmi(principal, annualRate, months) {
  if (principal <= 0 || months <= 0) {
    return { emi: 0, totalPayment: 0, totalInterest: 0 };
  }

  const monthlyRate = annualRate / 12 / 100;

  let emi;
  if (monthlyRate === 0) {
    emi = principal / months;
  } else {
    const factor = Math.pow(1 + monthlyRate, months);
    emi = (principal * monthlyRate * factor) / (factor - 1);
  }

  const totalPayment = emi * months;
  const totalInterest = totalPayment - principal;

  return { emi, totalPayment, totalInterest };
}

function updateCalculator() {
  const principal = Math.max(0, Number(loanAmountInput.value) || 0);
  const annualRate = Math.max(0, Number(interestRateInput.value) || 0);
  const rawTenure = Math.max(1, Number(tenureInput.value) || 1);

  const months = tenureUnit === "years" ? rawTenure * 12 : rawTenure;

  const { emi, totalPayment, totalInterest } = calculateEmi(
    principal,
    annualRate,
    months
  );

  // Update text outputs
  monthlyEmiEl.textContent = formatCurrency(emi);
  totalPrincipalEl.textContent = formatCurrency(principal);
  totalInterestEl.textContent = formatCurrency(totalInterest);
  totalPaymentEl.textContent = formatCurrency(totalPayment);

  // Update principal vs interest breakdown bar
  if (totalPayment > 0) {
    const principalPercent = (principal / totalPayment) * 100;
    const interestPercent = 100 - principalPercent;
    principalBar.style.width = `${principalPercent}%`;
    interestBar.style.width = `${interestPercent}%`;
  } else {
    principalBar.style.width = "100%";
    interestBar.style.width = "0%";
  }
}

// Sync a number input and its range slider
function bindInputAndSlider(numberInput, slider) {
  numberInput.addEventListener("input", () => {
    slider.value = numberInput.value;
    updateCalculator();
  });

  slider.addEventListener("input", () => {
    numberInput.value = slider.value;
    updateCalculator();
  });
}

// Switch between Years and Months for tenure
function setTenureUnit(unit) {
  if (unit === tenureUnit) return;

  const currentVal = Number(tenureInput.value) || 1;

  if (unit === "months") {
    tenureUnit = "months";
    const monthsVal = Math.min(360, Math.max(1, Math.round(currentVal * 12)));
    tenureInput.min = 1;
    tenureInput.max = 360;
    tenureSlider.min = 1;
    tenureSlider.max = 360;
    tenureInput.value = monthsVal;
    tenureSlider.value = monthsVal;
    tenureMinLabel.textContent = "1 Mo";
    tenureMaxLabel.textContent = "360 Mos";
    btnMonths.classList.add("active");
    btnYears.classList.remove("active");
  } else {
    tenureUnit = "years";
    const yearsVal = Math.min(30, Math.max(1, Math.round(currentVal / 12)));
    tenureInput.min = 1;
    tenureInput.max = 30;
    tenureSlider.min = 1;
    tenureSlider.max = 30;
    tenureInput.value = yearsVal;
    tenureSlider.value = yearsVal;
    tenureMinLabel.textContent = "1 Yr";
    tenureMaxLabel.textContent = "30 Yrs";
    btnYears.classList.add("active");
    btnMonths.classList.remove("active");
  }

  updateCalculator();
}

// Wire up events
bindInputAndSlider(loanAmountInput, loanAmountSlider);
bindInputAndSlider(interestRateInput, interestRateSlider);
bindInputAndSlider(tenureInput, tenureSlider);

btnYears.addEventListener("click", () => setTenureUnit("years"));
btnMonths.addEventListener("click", () => setTenureUnit("months"));

// Initial render
updateCalculator();
