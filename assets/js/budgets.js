// budgets.js

let currentUser = null;
let categories = [];

document.addEventListener('DOMContentLoaded', async () => {
    setTimeout(async () => {
        const { data: { session } } = await supabaseClient.auth.getSession();
        if (!session) return;
        currentUser = session.user;
        
        await loadDependencies();
        await loadBudgets();
        
        // Setup Modal
        const modal = document.getElementById('budget-modal');
        const openBtn = document.getElementById('open-budget-modal');
        const closeBtn = document.getElementById('close-budget-modal');
        const emptyStateBtn = document.getElementById('create-first-budget-btn'); // Only exists if not overwritten by JS
        
        const openModal = () => modal.classList.remove('hidden');
        if (openBtn) openBtn.addEventListener('click', openModal);
        if (closeBtn) closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
        
        // Form
        const form = document.getElementById('budget-form');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                await saveBudget();
            });
        }
        
        // Add listener to the body in case the empty state button is clicked and it's not removed
        document.body.addEventListener('click', (e) => {
            const btn = e.target.closest('#create-first-budget-btn');
            if(btn) openModal();
        });
        
    }, 100);
});

async function loadDependencies() {
     // Fetch Categories for the dropdown
     const { data: cats } = await supabaseClient.from('categories').select('*').or(`user_id.eq.${currentUser.id},user_id.is.null`).eq('type', 'expense');
     categories = cats || [];
     
     const catSelect = document.getElementById('b-category');
     if (catSelect) {
         catSelect.innerHTML = categories.map(c => `<option value="${c.id}">${c.icon} ${c.name}</option>`).join('');
     }
}

async function loadBudgets() {
    try {
        const listBody = document.getElementById('budgets-list');
        if (!listBody) return;
        
        // Fetch budgets
        const { data: budgets, error } = await supabaseClient
            .from('budgets')
            .select('*, categories(name, icon)')
            .eq('user_id', currentUser.id)
            .order('created_at', { ascending: false });
            
        // Fetch transactions for the current month to calculate spent amount
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59).toISOString();
        
        const { data: transactions } = await supabaseClient
            .from('transactions')
            .select('amount, category_id')
            .eq('user_id', currentUser.id)
            .eq('type', 'expense')
            .gte('transaction_date', startOfMonth)
            .lte('transaction_date', endOfMonth);
            
        if (error || !budgets || budgets.length === 0) {
            listBody.innerHTML = `
                <div id="create-first-budget-btn" class="border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center p-10 hover:border-black hover:bg-gray-50 transition-colors duration-300 cursor-pointer text-gray-400 hover:text-black group">
                    <div class="h-12 w-12 rounded-full bg-gray-50 group-hover:bg-white border border-gray-100 flex items-center justify-center mb-3 shadow-[0_2px_10px_rgba(0,0,0,0.05)]">
                        <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4" />
                        </svg>
                    </div>
                    <h3 class="font-bold">Create new budget</h3>
                    <p class="text-xs mt-1">E.g. Food, Rent, Entertainment</p>
                </div>
            `;
            return;
        }
        
        let html = '';
        budgets.forEach(b => {
             // Calculate spent amount
             let spent = 0;
             if (transactions) {
                 spent = transactions
                    .filter(t => t.category_id === b.category_id)
                    .reduce((sum, t) => sum + parseFloat(t.amount), 0);
             }
             
             const limit = parseFloat(b.amount);
             const percentage = Math.min((spent / limit) * 100, 100);
             
             // Dynamic styling based on usage
             let colorClass = 'bg-black';
             let textClass = 'text-gray-900';
             let bgClass = 'bg-white';
             
             if (percentage >= 90) {
                 colorClass = 'bg-red-500';
                 textClass = 'text-red-700';
                 bgClass = 'bg-red-50 border-red-100';
             } else if (percentage >= 75) {
                 colorClass = 'bg-yellow-500';
             }
             
             const icon = b.categories?.icon || '📦';
             const categoryName = b.categories?.name || 'Uncategorized';
             
             html += `
                <div class="${bgClass} rounded-2xl p-6 border border-gray-100 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] transition-all duration-300 group">
                    <div class="flex justify-between items-start mb-4">
                        <div class="flex items-center space-x-3">
                            <div class="h-10 w-10 rounded-full bg-white flex items-center justify-center text-lg shadow-sm border border-gray-100 group-hover:scale-110 transition-transform">
                                ${icon}
                            </div>
                            <div>
                                <h3 class="font-bold text-gray-900">${categoryName}</h3>
                                <p class="text-xs text-gray-500 font-medium">Monthly limit</p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="mt-6">
                        <div class="flex justify-between items-end mb-2">
                            <div>
                                <span class="text-2xl font-bold tracking-tight ${textClass}">LKR ${spent.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                                <span class="text-sm font-semibold text-gray-400"> / LKR ${limit.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                            </div>
                        </div>
                        <div class="w-full bg-gray-100 rounded-full h-2 mb-1 overflow-hidden">
                            <div class="${colorClass} h-2 rounded-full transition-all duration-500" style="width: ${percentage}%"></div>
                        </div>
                        <p class="text-xs font-semibold text-gray-500 mt-2">${percentage.toFixed(0)}% spent</p>
                    </div>
                </div>
             `;
        });
        
        listBody.innerHTML = html;
        
    } catch (e) {
        console.error("Error loading budgets", e);
    }
}

async function saveBudget() {
    const category_id = document.getElementById('b-category').value;
    const amount = parseFloat(document.getElementById('b-amount').value);
    
    const spinner = document.getElementById('b-spinner');
    const btnText = document.getElementById('b-btn-text');
    if (spinner) spinner.classList.remove('hidden');
    if (btnText) btnText.classList.add('hidden');
    
    try {
        const { error } = await supabaseClient.from('budgets').insert([{
            user_id: currentUser.id,
            category_id: category_id,
            amount: amount,
            period: 'monthly'
        }]);
        
        if (error) throw error;
        
        document.getElementById('budget-modal').classList.add('hidden');
        document.getElementById('budget-form').reset();
        
        await loadBudgets();
        
    } catch(err) {
        alert("Error saving budget: " + err.message);
    } finally {
        if (spinner) spinner.classList.add('hidden');
        if (btnText) btnText.classList.remove('hidden');
    }
}
