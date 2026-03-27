// transactions.js

let currentUser = null;
let accounts = [];
let categories = [];

document.addEventListener('DOMContentLoaded', async () => {
    setTimeout(async () => {
        const { data: { session } } = await supabaseClient.auth.getSession();
        if (!session) return;
        currentUser = session.user;
        
        // Initial setup calls
        await ensureDefaults();
        await loadTransactions();
        
        // Setup modal
        const modal = document.getElementById('transaction-modal');
        const openBtn = document.getElementById('open-transaction-modal');
        const closeBtn = document.getElementById('close-transaction-modal');
        
        if (openBtn) openBtn.addEventListener('click', () => modal.classList.remove('hidden'));
        if (closeBtn) closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
        
        // Setup form submit
        const form = document.getElementById('transaction-form');
        if (form) {
            // Set default date to today
            document.getElementById('t-date').valueAsDate = new Date();
            
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                await saveTransaction();
            });
        }
    }, 100);
});

async function ensureDefaults() {
    try {
        // 1. Check if user has an account
        const { data: accs } = await supabaseClient.from('accounts').select('*').eq('user_id', currentUser.id);
        if (!accs || accs.length === 0) {
            // Create default account "Main Wallet"
            const { data: newAcc } = await supabaseClient.from('accounts').insert([{
                user_id: currentUser.id,
                name: 'Main Wallet',
                type: 'cash',
                balance: 0
            }]).select();
            accounts = newAcc;
        } else {
            accounts = accs;
        }
        
        // 2. Check categories
        const { data: cats } = await supabaseClient.from('categories').select('*').or(`user_id.eq.${currentUser.id},user_id.is.null`);
        if (!cats || cats.length === 0) {
            const defaultCats = [
                { user_id: currentUser.id, name: 'Food & Dining', type: 'expense', icon: '🍔' },
                { user_id: currentUser.id, name: 'Salary', type: 'income', icon: '💰' },
                { user_id: currentUser.id, name: 'Shopping', type: 'expense', icon: '🛍️' },
                { user_id: currentUser.id, name: 'Transport', type: 'expense', icon: '🚗' }
            ];
            const { data: newCats } = await supabaseClient.from('categories').insert(defaultCats).select();
            categories = newCats;
        } else {
            categories = cats;
        }
        
        // Populate Dropdowns in Modal
        const accSelect = document.getElementById('t-account');
        if (accSelect) {
            accSelect.innerHTML = accounts.map(a => `<option value="${a.id}">${a.name}</option>`).join('');
        }
        
        const catSelect = document.getElementById('t-category');
        if (catSelect) {
            const expenseCats = categories.filter(c => c.type === 'expense');
            const incomeCats = categories.filter(c => c.type === 'income');
            
            // Re-render categories based on type selection
            const renderCats = (typeFilter) => {
                const filtered = typeFilter === 'expense' ? expenseCats : incomeCats;
                catSelect.innerHTML = filtered.map(c => `<option value="${c.id}">${c.icon} ${c.name}</option>`).join('');
            };
            
            const typeSelect = document.getElementById('t-type');
            if(typeSelect) {
                renderCats(typeSelect.value);
                typeSelect.addEventListener('change', (e) => renderCats(e.target.value));
            }
        }
    } catch(err) {
        console.error("Error setting up defaults: ", err);
    }
}

async function loadTransactions() {
    try {
        const { data, error } = await supabaseClient
            .from('transactions')
            .select('*, categories(name, icon, color), accounts(name)')
            .eq('user_id', currentUser.id)
            .order('transaction_date', { ascending: false });
            
        const listBody = document.getElementById('transactions-list');
        if (!listBody) return;
        
        // Empty state check
        if (error || !data || data.length === 0) {
            listBody.innerHTML = `
                <div class="p-20 flex flex-col items-center justify-center text-center">
                    <div class="mb-5 p-4 bg-gray-50 rounded-full border border-gray-100 shadow-sm">
                        <svg class="h-10 w-10 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                        </svg>
                    </div>
                    <h3 class="text-base font-bold text-gray-900 mb-1">No transactions found</h3>
                    <p class="text-sm text-gray-500 max-w-sm mx-auto mb-6">Looks like you haven't made any transactions yet. Add your first one above!</p>
                </div>
            `;
            return;
        }
        
        // Render transactions list
        let html = '<div class="divide-y divide-gray-100">';
        data.forEach(t => {
            const isIncome = t.type === 'income';
            const amountColor = isIncome ? 'text-green-600' : 'text-gray-900';
            const sign = isIncome ? '+' : '-';
            const icon = t.categories?.icon || (isIncome ? '💰' : '📄');
            const catName = t.categories?.name || 'Uncategorized';
            
            html += `
                <div class="p-5 flex items-center justify-between hover:bg-gray-50 transition-colors">
                    <div class="flex items-center space-x-4 flex-1">
                        <div class="h-10 w-10 shrink-0 rounded-full bg-gray-50 flex items-center justify-center text-lg border border-gray-200 shadow-sm">
                            ${icon}
                        </div>
                        <div class="flex-1 min-w-0">
                            <p class="text-sm font-bold text-gray-900 truncate">${t.description ? t.description : catName}</p>
                            <p class="text-xs text-gray-500 font-medium truncate">${t.accounts?.name || 'Wallet'} • ${new Date(t.transaction_date).toLocaleDateString()}</p>
                        </div>
                    </div>
                    <div class="${amountColor} font-bold tracking-tight whitespace-nowrap pl-4">
                        ${sign}LKR ${parseFloat(t.amount).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                    </div>
                </div>
            `;
        });
        html += '</div>';
        listBody.innerHTML = html;
        
    } catch (e) {
        console.error("Load transactions error: ", e);
    }
}

async function saveTransaction() {
    const type = document.getElementById('t-type').value;
    const amount = parseFloat(document.getElementById('t-amount').value);
    const date = document.getElementById('t-date').value;
    const desc = document.getElementById('t-desc').value;
    const account_id = document.getElementById('t-account').value;
    const category_id = document.getElementById('t-category').value;
    
    // UI Loading state
    const spinner = document.getElementById('t-spinner');
    const btnText = document.getElementById('t-btn-text');
    if (spinner) spinner.classList.remove('hidden');
    if (btnText) btnText.classList.add('hidden');
    
    try {
        // Insert transaction into database
        const { error } = await supabaseClient.from('transactions').insert([{
            user_id: currentUser.id,
            account_id,
            category_id,
            type,
            amount,
            transaction_date: date,
            description: desc
        }]);
        
        if (error) throw error;
        
        // Update Account Balance
        const account = accounts.find(a => a.id === account_id);
        if (account) {
            const newBalance = type === 'income' 
                ? parseFloat(account.balance) + amount 
                : parseFloat(account.balance) - amount;
                
            await supabaseClient.from('accounts').update({ balance: newBalance }).eq('id', account_id);
        }
        
        // Success: Close modal, reset form, reload list
        document.getElementById('transaction-modal').classList.add('hidden');
        document.getElementById('transaction-form').reset();
        document.getElementById('t-date').valueAsDate = new Date(); // Restore date
        
        await ensureDefaults(); // Re-fetch updated account balances for memory
        await loadTransactions(); // Refresh UI
        
    } catch(err) {
        alert("Error saving transaction: " + err.message);
    } finally {
        if (spinner) spinner.classList.add('hidden');
        if (btnText) btnText.classList.remove('hidden');
    }
}
