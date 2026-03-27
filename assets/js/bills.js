// bills.js

let currentUser = null;

document.addEventListener('DOMContentLoaded', async () => {
    setTimeout(async () => {
        const { data: { session } } = await supabaseClient.auth.getSession();
        if (!session) return;
        currentUser = session.user;
        
        await loadBills();
        
        // Setup Modal
        const modal = document.getElementById('bill-modal');
        const openBtn = document.getElementById('open-bill-modal');
        const closeBtn = document.getElementById('close-bill-modal');
        
        const openModal = () => {
            document.getElementById('bill-modal-title').textContent = 'New Bill';
            document.getElementById('b-id').value = '';
            document.getElementById('bill-form').reset();
            modal.classList.remove('hidden');
        }
        
        if (openBtn) openBtn.addEventListener('click', openModal);
        if (closeBtn) closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
        
        // Form
        const form = document.getElementById('bill-form');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                await saveBill();
            });
        }
        
        // Empty state listener
        document.body.addEventListener('click', (e) => {
            const btn = e.target.closest('#create-first-bill-btn');
            if(btn) openModal();
        });
        
    }, 100);
});

async function loadBills() {
    try {
        const listBody = document.getElementById('bills-list');
        if (!listBody) return;
        
        const { data: bills, error } = await supabaseClient
            .from('bills')
            .select('*')
            .eq('user_id', currentUser.id)
            .order('due_date', { ascending: true });
            
        if (error || !bills || bills.length === 0) {
            listBody.innerHTML = `
                <div id="create-first-bill-btn" class="col-span-1 md:col-span-2 bg-white shadow-[0_8px_30px_rgb(0,0,0,0.03)] rounded-2xl border border-gray-100 p-12 hover:border-black cursor-pointer group transition-all duration-300 md:p-20 flex flex-col items-center justify-center text-center">
                    <div class="mb-5 p-4 bg-gray-50 rounded-full border border-gray-100 shadow-sm group-hover:bg-black group-hover:text-white transition-colors">
                        <svg class="h-10 w-10 text-gray-300 group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                    </div>
                    <h3 class="text-xl font-bold text-gray-900 mb-2 group-hover:text-black transition-colors">Track your utilities</h3>
                    <p class="text-sm text-gray-500 max-w-sm mx-auto">Never miss a payment for CEB, Water Board, Internet, and more.</p>
                </div>
            `;
            return;
        }
        
        let html = '';
        bills.forEach(b => {
             const amount = parseFloat(b.amount);
             
             const dateParts = b.due_date.split('-'); // YYYY-MM-DD
             const dueDate = new Date(dateParts[0], dateParts[1] - 1, dateParts[2]);
             
             // Calculate days left
             const now = new Date();
             now.setHours(0,0,0,0);
             const timeDiff = dueDate.getTime() - now.getTime();
             const daysLeft = Math.ceil(timeDiff / (1000 * 3600 * 24));
             
             let dateText = `${daysLeft} days until due`;
             let statusColor = "text-gray-500";
             let badgeColor = "bg-gray-50";
             
             // Status logic
             if (b.is_paid) {
                 dateText = 'Paid';
                 statusColor = 'text-green-600';
                 badgeColor = 'bg-green-50';
             } else if (daysLeft < 0) {
                 dateText = `${Math.abs(daysLeft)} days overdue`;
                 statusColor = 'text-red-500';
                 badgeColor = 'bg-red-50';
             } else if (daysLeft <= 3) {
                 statusColor = 'text-orange-500';
                 badgeColor = 'bg-orange-50';
             }
             
             html += `
                <div class="bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] transition-all duration-300 relative overflow-hidden flex flex-col justify-between">
                    
                    ${b.is_paid ? '<div class="absolute top-0 right-0 w-16 h-16"><div class="absolute transform rotate-45 bg-green-500 text-center text-white font-bold py-1 right-[-35px] top-[32px] w-[170px] text-[10px] tracking-widest uppercase">PAID</div></div>' : ''}
                    
                    <div class="flex justify-between items-start mb-6">
                        <div class="flex items-center space-x-3">
                            <div class="h-12 w-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-500 shadow-sm border border-blue-100">
                                <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                            </div>
                            <div>
                                <h3 class="font-bold text-gray-900 text-lg w-[160px] truncate">${b.biller_name}</h3>
                                <p class="text-xs font-semibold ${statusColor} ${badgeColor} px-2 py-0.5 rounded-md inline-block mt-1">${dateText}</p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="mt-auto">
                        <p class="text-xs font-semibold text-gray-400 mb-1 uppercase tracking-widest">Amount Due</p>
                        <div class="text-3xl font-black tracking-tight ${b.is_paid ? 'text-gray-400' : 'text-gray-900'}">LKR ${amount.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits:2})}</div>
                        
                        <div class="mt-4 pt-4 border-t border-gray-50 flex justify-between items-center">
                            <button onclick="editBill('${b.id}', '${b.biller_name.replace(/'/g, "\\'")}', ${amount}, '${b.due_date}', ${b.is_paid})" class="text-xs font-bold text-gray-500 hover:text-black transition-colors">Edit Bill</button>
                            
                            ${!b.is_paid ? `<button onclick="markAsPaid('${b.id}')" class="text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors bg-blue-50 px-3 py-1.5 rounded-md">Mark Paid</button>` : ''}
                        </div>
                    </div>
                </div>
             `;
        });
        
        listBody.innerHTML = html;
        
    } catch (e) {
        console.error("Error loading bills", e);
    }
}

async function saveBill() {
    const id = document.getElementById('b-id').value;
    const name = document.getElementById('b-name').value;
    const amount = parseFloat(document.getElementById('b-amount').value);
    const date = document.getElementById('b-date').value;
    const isPaid = document.getElementById('b-paid').checked;
    
    const spinner = document.getElementById('b-spinner');
    const btnText = document.getElementById('b-btn-text');
    if (spinner) spinner.classList.remove('hidden');
    if (btnText) btnText.classList.add('hidden');
    
    try {
        if (id) {
            const { error } = await supabaseClient.from('bills').update({
                biller_name: name,
                amount: isNaN(amount) ? 0 : amount,
                due_date: date,
                is_paid: isPaid
            }).eq('id', id);
            
            if (error) throw error;
        } else {
            const { error } = await supabaseClient.from('bills').insert([{
                user_id: currentUser.id,
                biller_name: name,
                amount: isNaN(amount) ? 0 : amount,
                due_date: date,
                is_paid: isPaid
            }]);
            
            if (error) throw error;
        }
        
        document.getElementById('bill-modal').classList.add('hidden');
        document.getElementById('bill-form').reset();
        document.getElementById('b-id').value = '';
        
        await loadBills();
        
    } catch(err) {
        alert("Error saving bill: " + err.message);
    } finally {
        if (spinner) spinner.classList.add('hidden');
        if (btnText) btnText.classList.remove('hidden');
    }
}

window.editBill = function(id, name, amount, date, isPaid) {
    document.getElementById('bill-modal-title').textContent = 'Edit Bill';
    document.getElementById('b-id').value = id;
    document.getElementById('b-name').value = name;
    document.getElementById('b-amount').value = parseFloat(amount).toFixed(2);
    document.getElementById('b-date').value = date;
    document.getElementById('b-paid').checked = isPaid;
    
    const modal = document.getElementById('bill-modal');
    modal.classList.remove('hidden');
};

window.markAsPaid = async function(id) {
    try {
        const { error } = await supabaseClient.from('bills').update({ is_paid: true }).eq('id', id);
        if (error) throw error;
        await loadBills();
    } catch(e) {
        alert("Error updating bill: " + e.message);
    }
};
