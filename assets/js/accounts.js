// accounts.js

let currentUser = null;

document.addEventListener('DOMContentLoaded', async () => {
    setTimeout(async () => {
        const { data: { session } } = await supabaseClient.auth.getSession();
        if (!session) return;
        currentUser = session.user;
        
        await loadAccounts();
        
        // Setup Modal
        const modal = document.getElementById('account-modal');
        const openBtn = document.getElementById('open-account-modal');
        const closeBtn = document.getElementById('close-account-modal');
        
        const openModal = () => {
            document.getElementById('account-modal-title').textContent = 'New Account';
            document.getElementById('a-id').value = '';
            const form = document.getElementById('account-form');
            if (form) form.reset();
            document.getElementById('a-balance').value = "0.00";
            modal.classList.remove('hidden');
        };
        if (openBtn) openBtn.addEventListener('click', openModal);
        if (closeBtn) closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
        
        // Form
        const form = document.getElementById('account-form');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                await saveAccount();
            });
        }
        
        // Empty state listener
        document.body.addEventListener('click', (e) => {
            const btn = e.target.closest('#create-first-account-btn');
            if(btn) openModal();
        });
        
    }, 100);
});

function getAccountIcon(type) {
    switch(type) {
        case 'credit_card': 
            return `<svg class="w-6 h-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>`;
        case 'bank': 
            return `<svg class="w-6 h-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" /></svg>`;
        case 'cash':
        case 'wallet':
        default: 
            return `<svg class="w-6 h-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>`;
    }
}

async function loadAccounts() {
    try {
        const listBody = document.getElementById('accounts-list');
        if (!listBody) return;
        
        const { data: accounts, error } = await supabaseClient
            .from('accounts')
            .select('*')
            .eq('user_id', currentUser.id)
            .order('created_at', { ascending: false });
            
        if (error || !accounts || accounts.length === 0) {
            listBody.innerHTML = `
                <div id="create-first-account-btn" class="col-span-1 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center p-10 hover:border-black hover:bg-gray-50 transition-colors duration-300 cursor-pointer text-gray-400 hover:text-black group">
                    <div class="h-12 w-12 rounded-full bg-gray-50 group-hover:bg-white border border-gray-100 flex items-center justify-center mb-3 shadow-[0_2px_10px_rgba(0,0,0,0.05)]">
                        <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4" />
                        </svg>
                    </div>
                    <h3 class="font-bold">Create an account</h3>
                    <p class="text-xs mt-1 text-center">Set up your main wallet or bank</p>
                </div>
            `;
            return;
        }
        
        let html = '';
        accounts.forEach(a => {
             const balance = parseFloat(a.balance);
             const typeStr = a.type.replace('_', ' ');
             
             html += `
                <div class="bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] transition-all duration-300 flex flex-col justify-between">
                    <div class="flex justify-between items-start mb-6">
                        <div class="flex items-center space-x-3">
                            <div class="h-12 w-12 rounded-xl bg-gray-50 flex items-center justify-center text-xl shadow-sm border border-gray-100">
                                ${getAccountIcon(a.type)}
                            </div>
                            <div>
                                <h3 class="font-bold text-gray-900 text-lg">${a.name}</h3>
                                <p class="text-xs font-semibold text-gray-500 uppercase tracking-widest mt-1">${typeStr}</p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="mt-auto">
                        <p class="text-sm font-semibold text-gray-500 mb-1">Current Balance</p>
                        <div class="text-3xl font-black tracking-tight text-gray-900">LKR ${balance.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits:2})}</div>
                        <div class="mt-4 pt-4 border-t border-gray-50 text-right">
                            <button onclick="editAccount('${a.id}', '${a.name}', '${a.type}', ${balance})" class="text-xs font-bold text-gray-500 hover:text-black transition-colors">Edit Account</button>
                        </div>
                    </div>
                </div>
             `;
        });
        
        // Always add the "New Account" card at the end of the list
        html += `
            <div id="create-first-account-btn" class="border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center p-10 hover:border-black hover:bg-gray-50 transition-colors duration-300 cursor-pointer text-gray-400 hover:text-black group min-h-[160px]">
                <div class="h-10 w-10 rounded-full bg-gray-50 group-hover:bg-white border border-gray-100 flex items-center justify-center mb-2 shadow-[0_2px_10px_rgba(0,0,0,0.05)]">
                    <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4" />
                    </svg>
                </div>
                <h3 class="text-sm font-bold">New wallet</h3>
            </div>
        `;
        
        listBody.innerHTML = html;
        
    } catch (e) {
        console.error("Error loading accounts", e);
    }
}

async function saveAccount() {
    const id = document.getElementById('a-id').value;
    const name = document.getElementById('a-name').value;
    const type = document.getElementById('a-type').value;
    const balance = parseFloat(document.getElementById('a-balance').value);
    
    const spinner = document.getElementById('a-spinner');
    const btnText = document.getElementById('a-btn-text');
    if (spinner) spinner.classList.remove('hidden');
    if (btnText) btnText.classList.add('hidden');
    
    try {
        if (id) {
            // Update existing account
            const { error } = await supabaseClient.from('accounts').update({
                name: name,
                type: type,
                balance: isNaN(balance) ? 0 : balance
            }).eq('id', id);
            
            if (error) throw error;
        } else {
            // Insert new account
            const { error } = await supabaseClient.from('accounts').insert([{
                user_id: currentUser.id,
                name: name,
                type: type,
                balance: isNaN(balance) ? 0 : balance
            }]);
            
            if (error) throw error;
        }
        
        document.getElementById('account-modal').classList.add('hidden');
        document.getElementById('account-form').reset();
        document.getElementById('a-balance').value = "0.00";
        document.getElementById('a-id').value = '';
        
        await loadAccounts();
        
    } catch(err) {
        alert("Error saving account: " + err.message);
    } finally {
        if (spinner) spinner.classList.add('hidden');
        if (btnText) btnText.classList.remove('hidden');
    }
}

window.editAccount = function(id, name, type, balance) {
    document.getElementById('account-modal-title').textContent = 'Edit Account';
    document.getElementById('a-id').value = id;
    document.getElementById('a-name').value = name;
    document.getElementById('a-type').value = type;
    document.getElementById('a-balance').value = parseFloat(balance).toFixed(2);
    
    const modal = document.getElementById('account-modal');
    modal.classList.remove('hidden');
};
