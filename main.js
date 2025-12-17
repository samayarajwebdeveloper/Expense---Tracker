/**
 * Expense Tracker Logic V4.1
 * Features: Auth, CRUD, Filters, Search, Themes, Salary/Balance, PDF Export (High Contrast)
 */

// --- DOM Elements ---
const bodyEl = document.getElementById('body-el');
const themeToggleBtn = document.getElementById('theme-toggle');
const sunIcon = document.getElementById('sun-icon');
const moonIcon = document.getElementById('moon-icon');

// Auth Areas
const authSection = document.getElementById('auth-section');
const appSection = document.getElementById('app-section');
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const loginPassInput = document.getElementById('login-password');
const signupPassInput = document.getElementById('signup-password');
const signupConfirmInput = document.getElementById('signup-confirm');
const showSignupBtn = document.getElementById('show-signup');
const showLoginBtn = document.getElementById('show-login');
const logoutBtn = document.getElementById('logout-btn');

// App Inputs & Forms
const expenseForm = document.getElementById('expense-form');
const formTitle = document.getElementById('form-title');
const formModeBadge = document.getElementById('form-mode-badge');
const submitBtn = document.getElementById('submit-btn');
const submitBtnText = document.getElementById('submit-btn-text');
const cancelEditBtn = document.getElementById('cancel-edit-btn');

const expIdInput = document.getElementById('exp-id');
const expName = document.getElementById('exp-name');
const expAmount = document.getElementById('exp-amount');
const expCategory = document.getElementById('exp-category');
const otherDescContainer = document.getElementById('other-desc-container');
const expOtherDesc = document.getElementById('exp-other-desc');
const expDate = document.getElementById('exp-date');

// List & Filters
const expenseList = document.getElementById('expense-list');
const filterCategory = document.getElementById('filter-category');
const searchBar = document.getElementById('search-bar');
const clearAllBtn = document.getElementById('clear-all');
const downloadPdfBtn = document.getElementById('download-pdf');

// Stats: Salary & Balance
const salaryDisplay = document.getElementById('salary-display');
const editSalaryBtn = document.getElementById('edit-salary-btn');
const salaryInputContainer = document.getElementById('salary-input-container');
const salaryInput = document.getElementById('salary-input');
const saveSalaryBtn = document.getElementById('save-salary-btn');
const balanceDisplay = document.getElementById('balance-display');
const balanceBar = document.getElementById('balance-bar');

// Stats: General
const totalOverallEl = document.getElementById('total-overall');
const totalTodayEl = document.getElementById('total-today');
const totalMonthEl = document.getElementById('total-month');
const currentDateEl = document.getElementById('current-date');

// --- State ---
let expenses = [];
let userConfig = { password: '', salary: 0 };
let isAuthenticated = false;
let isEditMode = false;

// Constants
const STORAGE_KEY_DATA = 'expense_tracker_data_v3';
const STORAGE_KEY_USER = 'expense_tracker_user_v3';
const STORAGE_KEY_THEME = 'expense_tracker_theme';

// --- Initialization ---

function init() {
    expDate.valueAsDate = new Date();
    currentDateEl.innerText = new Date().toLocaleDateString('en-US', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });

    const storedTheme = localStorage.getItem(STORAGE_KEY_THEME);
    if (storedTheme === 'light') setTheme('light');
    else setTheme('dark');

    loadData();
    checkAuthStatus();
}

// --- Theme Management ---

function setTheme(mode) {
    if (mode === 'light') {
        bodyEl.classList.remove('dark');
        bodyEl.classList.add('light');
        sunIcon.classList.remove('hidden');
        moonIcon.classList.add('hidden');
    } else {
        bodyEl.classList.remove('light');
        bodyEl.classList.add('dark');
        sunIcon.classList.add('hidden');
        moonIcon.classList.remove('hidden');
    }
    localStorage.setItem(STORAGE_KEY_THEME, mode);
}

themeToggleBtn.addEventListener('click', () => {
    if (bodyEl.classList.contains('dark')) setTheme('light');
    else setTheme('dark');
});

// --- Authentication ---

function checkAuthStatus() {
    const storedUser = localStorage.getItem(STORAGE_KEY_USER);
    if (!storedUser) {
        showAuthView('signup');
    } else {
        userConfig = JSON.parse(storedUser);
        if (typeof userConfig.salary === 'undefined') userConfig.salary = 0;

        if (isAuthenticated) {
            showAppView();
        } else {
            showAuthView('login');
        }
    }
}

function showAuthView(view) {
    authSection.classList.remove('hidden');
    appSection.classList.add('hidden');
    authSection.classList.remove('animate-fade-in-up');
    void authSection.offsetWidth;
    authSection.classList.add('animate-fade-in-up');

    if (view === 'signup') {
        signupForm.classList.remove('hidden');
        loginForm.classList.add('hidden');
    } else {
        loginForm.classList.remove('hidden');
        signupForm.classList.add('hidden');
    }
}

function showAppView() {
    authSection.classList.add('hidden');
    appSection.classList.remove('hidden');
    appSection.classList.remove('animate-fade-in');
    void appSection.offsetWidth;
    appSection.classList.add('animate-fade-in');

    renderExpenses();
    updateStats();
}

function simpleHash(str) {
    let hash = 0;
    for (let i = 0, len = str.length; i < len; i++) {
        let chr = str.charCodeAt(i);
        hash = (hash << 5) - hash + chr;
        hash |= 0;
    }
    return hash.toString();
}

showSignupBtn.addEventListener('click', (e) => { e.preventDefault(); showAuthView('signup'); });
showLoginBtn.addEventListener('click', (e) => { e.preventDefault(); showAuthView('login'); });

signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const p1 = signupPassInput.value;
    const p2 = signupConfirmInput.value;
    if (p1 !== p2) { alert("Passwords do not match!"); return; }
    if (p1.length < 4) { alert("Password too short."); return; }
    userConfig = { password: simpleHash(p1), salary: 0 };
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(userConfig));
    alert("Account created! Please log in.");
    signupForm.reset();
    showAuthView('login');
});

loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const inputHash = simpleHash(loginPassInput.value);
    if (userConfig && inputHash === userConfig.password) {
        isAuthenticated = true;
        showAppView();
        loginForm.reset();
    } else {
        alert("Incorrect password!");
        loginPassInput.value = '';
    }
});

logoutBtn.addEventListener('click', () => { isAuthenticated = false; checkAuthStatus(); });

// --- Data Operations ---

function loadData() {
    const data = localStorage.getItem(STORAGE_KEY_DATA);
    if (data) expenses = JSON.parse(data);
}

function saveData() {
    localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(expenses));
    updateStats();
}

function saveUserConfig() {
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(userConfig));
    updateStats();
}

editSalaryBtn.addEventListener('click', () => {
    salaryInputContainer.classList.remove('hidden');
    salaryInput.value = userConfig.salary;
    salaryInput.focus();
});

saveSalaryBtn.addEventListener('click', () => {
    const newSalary = parseFloat(salaryInput.value);
    if (isNaN(newSalary) || newSalary < 0) { alert("Enter valid salary."); return; }
    userConfig.salary = newSalary;
    saveUserConfig();
    salaryInputContainer.classList.add('hidden');
});

function upsertExpense(e) {
    e.preventDefault();
    const name = expName.value.trim();
    const amount = parseFloat(expAmount.value);
    const category = expCategory.value;
    const date = expDate.value;
    let otherDesc = category === 'Other' ? expOtherDesc.value.trim() || 'Unspecified' : '';

    if (!name || isNaN(amount) || !date) { alert("Fill all fields."); return; }

    if (isEditMode) {
        const id = parseInt(expIdInput.value);
        const index = expenses.findIndex(ex => ex.id === id);
        if (index > -1) expenses[index] = { id, name, amount, category, otherDesc, date };
        resetForm();
    } else {
        const newExpense = { id: Date.now(), name, amount, category, otherDesc, date };
        expenses.push(newExpense);
        const currDate = expDate.value;
        expenseForm.reset();
        expDate.value = currDate;
        toggleOtherInput();
    }
    saveData();
    renderExpenses();
}

function setEditMode(id) {
    const expense = expenses.find(e => e.id === id);
    if (!expense) return;
    isEditMode = true;
    formTitle.innerText = "Edit Expense";
    formModeBadge.classList.remove('hidden');
    submitBtnText.innerText = "Update Expense";
    cancelEditBtn.classList.remove('hidden');
    expIdInput.value = expense.id;
    expName.value = expense.name;
    expAmount.value = expense.amount;
    expCategory.value = expense.category;
    expDate.value = expense.date;
    toggleOtherInput();
    if (expense.category === 'Other') expOtherDesc.value = expense.otherDesc || '';
    window.scrollTo({ top: expenseForm.offsetTop - 100, behavior: 'smooth' });
}

function resetForm() {
    isEditMode = false;
    formTitle.innerText = "Add Expense";
    formModeBadge.classList.add('hidden');
    submitBtnText.innerText = "Add Expense";
    cancelEditBtn.classList.add('hidden');
    expenseForm.reset();
    expDate.valueAsDate = new Date();
    toggleOtherInput();
}

window.deleteExpense = function (id) {
    if (confirm('Delete this expense forever?')) {
        expenses = expenses.filter(exp => exp.id !== id);
        if (isEditMode && parseInt(expIdInput.value) === id) resetForm();
        saveData();
        renderExpenses();
    }
};

window.editExpense = function (id) { setEditMode(id); };

function toggleOtherInput() {
    if (expCategory.value === 'Other') otherDescContainer.classList.remove('hidden');
    else otherDescContainer.classList.add('hidden');
}

expCategory.addEventListener('change', toggleOtherInput);
cancelEditBtn.addEventListener('click', resetForm);
expenseForm.addEventListener('submit', upsertExpense);

// --- Stats & Rendering ---

function updateStats() {
    const salary = userConfig.salary || 0;
    salaryDisplay.innerText = formatCurrency(salary);

    const todayStr = new Date().toISOString().split('T')[0];
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    let totalAll = 0, totalDay = 0, totalMo = 0;

    expenses.forEach(exp => {
        const val = exp.amount;
        const d = new Date(exp.date);
        totalAll += val;
        if (exp.date === todayStr) totalDay += val;
        if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) totalMo += val;
    });

    totalOverallEl.innerText = formatCurrency(totalAll);
    totalTodayEl.innerText = formatCurrency(totalDay);
    totalMonthEl.innerText = formatCurrency(totalMo);

    const balance = salary - totalMo;
    balanceDisplay.innerText = formatCurrency(balance);

    let percentage = 100;
    if (salary > 0) {
        percentage = (balance / salary) * 100;
        if (percentage < 0) percentage = 0;
        if (percentage > 100) percentage = 100;
    } else {
        percentage = 0;
    }

    balanceBar.style.width = `${percentage}%`;
    balanceBar.className = `h-2 rounded-full transition-all duration-1000 ${percentage < 20 ? 'bg-red-500' : percentage < 50 ? 'bg-yellow-400' : 'bg-green-500'
        }`;

    if (balance < 0) {
        balanceDisplay.classList.add('text-red-500', 'dark:text-red-400');
        balanceDisplay.classList.remove('text-yellow-600', 'dark:text-yellow-400');
    } else {
        balanceDisplay.classList.remove('text-red-500', 'dark:text-red-400');
        balanceDisplay.classList.add('text-yellow-600', 'dark:text-yellow-400');
    }
}

function renderExpenses() {
    const filter = filterCategory.value;
    const search = searchBar.value.toLowerCase();

    expenseList.innerHTML = '';
    const filtered = expenses.filter(exp => {
        const catMatch = (filter === 'All') || (exp.category === filter);
        const searchMatch = exp.name.toLowerCase().includes(search) || (exp.otherDesc && exp.otherDesc.toLowerCase().includes(search));
        return catMatch && searchMatch;
    });

    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

    // Empty state
    if (filtered.length === 0) {
        expenseList.innerHTML = `<tr><td colspan="4" class="p-8 text-center opacity-50">No expenses found.</td></tr>`;
        return;
    }

    filtered.forEach(exp => {
        const row = document.createElement('tr');
        row.className = 'hover:bg-black/5 dark:hover:bg-white/5 transition duration-150 group border-b border-gray-200 dark:border-white/5 last:border-0';
        const icons = { 'Food': '🍔', 'Grocery': '🛒', 'Travel': '🚌', 'Shopping': '🛍️', 'Cinema': '🎬', 'Bills': '💡', 'Other': '📦' };
        row.innerHTML = `
            <td class="p-5 whitespace-nowrap opacity-80 font-medium text-sm text-gray-700 dark:text-gray-300">
                ${new Date(exp.date).toLocaleDateString()}
            </td>
            <td class="p-5">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center text-xl flex-shrink-0">
                        ${icons[exp.category] || '📦'}
                    </div>
                    <div class="min-w-0">
                        <div class="font-bold text-base truncate text-gray-800 dark:text-white">${exp.name}</div>
                        <div class="text-xs opacity-60 uppercase tracking-wide truncate text-gray-600 dark:text-gray-400">${exp.category === 'Other' ? exp.otherDesc : exp.category}</div>
                    </div>
                </div>
            </td>
            <td class="p-5 text-right font-bold text-lg ${exp.category === 'Bills' ? 'text-red-500 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'}">
                ${formatCurrency(exp.amount)}
            </td>
            <td class="p-5 action-col">
                <div class="flex justify-center gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onclick="editExpense(${exp.id})" class="p-2 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-500 hover:bg-blue-500/20 transition">✏️</button>
                    <button onclick="deleteExpense(${exp.id})" class="p-2 rounded-lg bg-red-500/10 text-red-600 dark:text-red-500 hover:bg-red-500/20 transition">🗑️</button>
                </div>
            </td>
        `;
        expenseList.appendChild(row);
    });
}

function formatCurrency(amount) {
    return '₹' + amount.toLocaleString('en-IN', { minimumFractionDigits: 2 });
}

filterCategory.addEventListener('change', renderExpenses);
searchBar.addEventListener('input', renderExpenses);

clearAllBtn.addEventListener('click', () => {
    if (confirm('Delete ALL expenses?')) {
        expenses = [];
        saveData();
        renderExpenses();
    }
});

// --- PDF Generate Logic (High Contrast) ---
downloadPdfBtn.addEventListener('click', () => {
    const tableContainer = document.getElementById('expense-table-container');

    // Create a clone element for the PDF to manage content separately
    // The <style> block enforces High Contrast (Black text, Bold Weights)
    const element = document.createElement('div');
    element.innerHTML = `
        <style>
            body { border: 0 !important; margin: 0 !important; padding: 0 !important; }
            div, table, h1, p, th, td, span { color: #000000 !important; font-family: sans-serif !important; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; border: 1px solid #000; }
            th { background-color: #f0f0f0 !important; font-weight: 800 !important; text-transform: uppercase; padding: 10px; border-bottom: 2px solid #000; font-size: 13px; }
            td { padding: 10px; border-bottom: 1px solid #ccc; font-weight: 700 !important; font-size: 14px; opacity: 1 !important; }
            .text-right { text-align: right; }
            .header-info { margin-bottom: 30px; padding: 15px; border: 2px solid #000; border-radius: 8px; background: white; }
            .header-info p { margin: 5px 0; font-size: 16px; font-weight: bold; }
        </style>
        
        <div style="padding: 20px; background: white;">
            <h1 style="text-align: center; font-size: 26px; margin-bottom: 10px; font-weight: 900; text-transform: uppercase;">Expense Report</h1>
            <p style="text-align: center; color: #000; font-size: 14px; margin-bottom: 30px; font-style: italic;">Generated on ${new Date().toLocaleDateString()}</p>
            
            <div class="header-info">
                <p>Total Expenses: ${totalOverallEl.innerText}</p>
                <p>Remaining Balance: ${balanceDisplay.innerText} / ${salaryDisplay.innerText}</p>
            </div>
            
            ${tableContainer.innerHTML}
        </div>
    `;

    // Remove "Actions" Column Header
    const ths = element.querySelectorAll('th.action-col');
    ths.forEach(th => th.remove());

    // Process Rows: Remove Action Cell & Fix Styles
    const rows = element.querySelectorAll('tbody tr');
    rows.forEach(row => {
        // Remove the last cell (Actions)
        if (row.cells.length > 3) row.deleteCell(-1);

        // Force reset any classes that might cause lightness
        const cells = row.querySelectorAll('td');
        cells.forEach(cell => {
            cell.removeAttribute('class'); // Remove Tailwind classes like opacity-80
            cell.style.color = '#000000'; // Inline override
            cell.style.opacity = '1';
            cell.style.fontWeight = '700'; // Make it bold
        });
    });

    const opt = {
        margin: 0.5,
        filename: `Expense_Report_${new Date().toISOString().split('T')[0]}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(element).save();
});

init();
