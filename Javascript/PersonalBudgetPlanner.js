// Get HTML Elements
const form = document.getElementById("budgetForm");
const incomeInput = document.getElementById("income");
const expenseIds = [
    "rent",
    "food",
    "transport",
    "utilities",
    "education",
    "entertainment",
    "other"
];
const totalIncome = document.getElementById("totalIncome");
const totalExpenses = document.getElementById("totalExpenses");
const savings = document.getElementById("savings");
const percentage = document.getElementById("percentage");
const statusBox = document.getElementById("statusBox");
const statusTitle = document.getElementById("statusTitle");
const statusMessage = document.getElementById("statusMessage");

// Convert Rupees into Paise
function toPaise(amount) {
    return Math.round(amount * 100);
}

// Format Currency
function formatMoney(amount) {
    return "Rs. " + (amount / 100).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}
// Clear Previous Errors
function clearErrors() {
    document.querySelectorAll(".error").forEach(error => {
        error.textContent = "";
    });
    document.querySelectorAll("input").forEach(input => {
        input.classList.remove("invalid");
        input.removeAttribute("aria-invalid");
    });
}

// Show Error Message
function showError(input, message) {
    input.classList.add("invalid");
    input.setAttribute("aria-invalid", "true");
    const error = input.parentElement.querySelector(".error");
    error.textContent = message;
}

// Validate Input
function validateInput(input, required) {
    let value = input.value.trim();
    if (value === "") {
        if (required) {
            showError(input, "This field is required.");
            return null;
        }
        return 0;
    }
    let number = Number(value);
    if (!Number.isFinite(number)) {
        showError(input, "Enter a valid number.");
        return null;
    }

    if (number < 0) {
        showError(input, "Negative values are not allowed.");
        return null;
    }
    if (!/^\d+(\.\d{1,2})?$/.test(value)) {
        showError(input, "Maximum 2 decimal places allowed.");
        return null;
    }
    return toPaise(number);
}

// Calculate Budget
function calculateBudget(income, expenses) {
    let total = expenses.reduce((sum, value) => {
        return sum + value;
    }, 0);

    let saving = income - total;
    let savingPercentage = null;
    if (income > 0) {
        savingPercentage = (saving / income) * 100;
    }
    return {
        totalExpenses: total,
        savings: saving,
        percentage: savingPercentage
    };

}


// Display Results
function displayResults(income, result) {
    totalIncome.textContent = formatMoney(income);
    totalExpenses.textContent = formatMoney(result.totalExpenses);
    savings.textContent = formatMoney(result.savings);
    if (result.percentage === null) {
        percentage.textContent = "N/A";
    } else {
        percentage.textContent = result.percentage.toFixed(2) + "%";

    }


    // Check Budget Status
    if (result.savings < 0) {
        statusBox.className = "status danger";
        statusTitle.textContent = "Overspending";
        statusMessage.textContent =
            "Expenses exceed income by " +
            formatMoney(Math.abs(result.savings));
    }

    else if (result.savings === 0) {
        statusBox.className = "status warning";
        statusTitle.textContent = "Break-even";
        statusMessage.textContent =
            "No savings this month.";
    }

    else {
        statusBox.className = "status success";
        statusTitle.textContent = "Within Budget";
        statusMessage.textContent =
            "You saved " + formatMoney(result.savings);

    }
}

// Clear Results
function clearResults() {
    totalIncome.textContent = "—";
    totalExpenses.textContent = "—";
    savings.textContent = "—";
    percentage.textContent = "—";
    statusBox.className = "status neutral";
    statusTitle.textContent = "Please check your entries";
    statusMessage.textContent = "Correct the highlighted fields and calculate again.";

}

// Calculate Button Event
form.addEventListener("submit", function(event) {
    event.preventDefault();
    clearErrors();

    // Validate Income
    let income = validateInput(incomeInput, true);
    let expenses = [];
    let hasError = income === null;

    // Validate All Expenses
    expenseIds.forEach(function(id) {
        let input = document.getElementById(id);
        let amount = validateInput(input, false);
        if (amount === null) {
            hasError = true;
        } else {
            expenses.push(amount);

        }
    });


    // Stop Calculation if Error Exists
    if (hasError) {
        clearResults();
        const firstInvalid = document.querySelector(".invalid");
        if (firstInvalid) {
            firstInvalid.focus();
        }
        return;
    }

    // Calculate Budget
    let result = calculateBudget(income, expenses);

    // Display Final Results
    displayResults(income, result);
});

// Reset Button Event
form.addEventListener("reset", function() {
    setTimeout(function() {
        clearErrors();
        totalIncome.textContent = "—";
        totalExpenses.textContent = "—";
        savings.textContent = "—";
        percentage.textContent = "—";
        statusBox.className = "status neutral";
        statusTitle.textContent = "Ready when you are";
        statusMessage.textContent = "Enter amounts to calculate your budget.";
    }, 0);

});