// dashboard.js

document.addEventListener('DOMContentLoaded', async () => {
    // Wait slightly to ensure components and supabase auth have run
    setTimeout(async () => {
        const { data: { session } } = await supabaseClient.auth.getSession();
        if (!session) return;
        
        await loadDashboardData(session.user);
    }, 100);
});

async function loadDashboardData(user) {
    try {
        // 1. Get Accounts for Total Balance
        const { data: accounts } = await supabaseClient.from('accounts').select('balance').eq('user_id', user.id);
        let totalBalance = 0;
        if (accounts && accounts.length > 0) {
            totalBalance = accounts.reduce((sum, acc) => sum + parseFloat(acc.balance), 0);
        }
        const balEl = document.getElementById('dash-total-balance');
        if (balEl) balEl.innerHTML = `LKR ${totalBalance.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
        
        // 2. Get Income and Expenses for this month
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
        
        const { data: transactions } = await supabaseClient
            .from('transactions')
            .select('amount, type, description, transaction_date, categories(icon, name), accounts(name)')
            .eq('user_id', user.id)
            .gte('transaction_date', startOfMonth)
            .order('transaction_date', { ascending: false });
            
        let income = 0;
        let expense = 0;
        let recentHtml = '<div class="divide-y divide-gray-100">';
        
        if (transactions && transactions.length > 0) {
            transactions.forEach((t, index) => {
                if (t.type === 'income') income += parseFloat(t.amount);
                if (t.type === 'expense') expense += parseFloat(t.amount);
                
                // Show only top 5 in recent
                if (index < 5) {
                    const isInc = t.type === 'income';
                    const icon = t.categories?.icon || (isInc ? '💰' : '💸');
                    
                    recentHtml += `
                        <div class="p-5 flex items-center justify-between hover:bg-gray-50 transition-colors">
                            <div class="flex items-center space-x-4 flex-1">
                                <div class="h-10 w-10 shrink-0 rounded-full bg-gray-50 flex items-center justify-center text-lg border border-gray-100 shadow-sm">${icon}</div>
                                <div class="min-w-0 flex-1">
                                    <p class="text-sm font-bold text-gray-900 truncate">${t.description || t.categories?.name || 'Uncategorized'}</p>
                                    <p class="text-xs text-gray-500 font-medium truncate">${t.accounts?.name || 'Wallet'} • ${new Date(t.transaction_date).toLocaleDateString()}</p>
                                </div>
                            </div>
                            <div class="${isInc ? 'text-green-600' : 'text-gray-900'} font-bold tracking-tight whitespace-nowrap pl-4">
                                ${isInc ? '+' : '-'}LKR ${parseFloat(t.amount).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                            </div>
                        </div>
                    `;
                }
            });
            recentHtml += '</div>';
            
            // Add view all link if there are more transactions
            if(transactions.length > 5) {
                recentHtml += `
                    <div class="p-3 bg-gray-50 border-t border-gray-100 text-center">
                        <a href="transactions.html" class="text-xs font-bold text-gray-500 hover:text-black transition-colors uppercase tracking-wider">View all ${transactions.length} transactions</a>
                    </div>
                `;
            }
            
            const recEl = document.getElementById('dash-recent-transactions');
            if(recEl) recEl.innerHTML = recentHtml;
        } else {
            const recEl = document.getElementById('dash-recent-transactions');
            if(recEl) {
                recEl.innerHTML = `
                    <div class="p-16 flex flex-col items-center justify-center text-center">
                        <div class="mb-5 p-4 bg-gray-50 rounded-full border border-gray-100 shadow-sm">
                            <svg class="h-10 w-10 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                            </svg>
                        </div>
                        <h3 class="text-base font-bold text-gray-900 mb-1">No transactions yet</h3>
                        <p class="text-sm text-gray-500 max-w-sm mx-auto mb-6">Financial tracking begins with a single entry.</p>
                        <a href="transactions.html" class="inline-flex items-center px-5 py-2.5 border border-transparent shadow-[0_4px_14px_0_rgba(0,0,0,0.1)] text-sm font-semibold rounded-xl text-white bg-black hover:bg-gray-800 transition-all duration-300">New Transaction</a>
                    </div>
                `;
            }
        }
        
        const incEl = document.getElementById('dash-monthly-income');
        if(incEl) incEl.innerHTML = `LKR ${income.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
        
        const expEl = document.getElementById('dash-monthly-expense');
        if(expEl) expEl.innerHTML = `LKR ${expense.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
        
    } catch (e) {
        console.error("Dashboard Load Error: ", e);
    }
}
