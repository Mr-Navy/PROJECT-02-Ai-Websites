// goals.js

let currentUser = null;

document.addEventListener('DOMContentLoaded', async () => {
    setTimeout(async () => {
        const { data: { session } } = await supabaseClient.auth.getSession();
        if (!session) return;
        currentUser = session.user;
        
        await loadGoals();
        
        // Setup Modal
        const modal = document.getElementById('goal-modal');
        const openBtn = document.getElementById('open-goal-modal');
        const closeBtn = document.getElementById('close-goal-modal');
        
        const openModal = () => modal.classList.remove('hidden');
        if (openBtn) openBtn.addEventListener('click', openModal);
        if (closeBtn) closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
        
        // Form
        const form = document.getElementById('goal-form');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                await saveGoal();
            });
        }
        
        // Empty state listener
        document.body.addEventListener('click', (e) => {
            const btn = e.target.closest('#create-first-goal-btn');
            if(btn) openModal();
        });
        
    }, 100);
});

async function loadGoals() {
    try {
        const listBody = document.getElementById('goals-list');
        if (!listBody) return;
        
        const { data: goals, error } = await supabaseClient
            .from('goals')
            .select('*')
            .eq('user_id', currentUser.id)
            .order('deadline', { ascending: true });
            
        if (error || !goals || goals.length === 0) {
            listBody.innerHTML = `
                <div id="create-first-goal-btn" class="col-span-1 md:col-span-2 bg-white shadow-[0_8px_30px_rgb(0,0,0,0.03)] rounded-2xl border border-gray-100 p-12 hover:border-black cursor-pointer group transition-all duration-300 md:p-20 flex flex-col items-center justify-center text-center">
                    <div class="mb-5 p-4 bg-gray-50 rounded-full border border-gray-100 shadow-sm group-hover:bg-black group-hover:text-white transition-colors">
                        <svg class="h-10 w-10 text-gray-300 group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                    </div>
                    <h3 class="text-xl font-bold text-gray-900 mb-2 group-hover:text-black transition-colors">Build your dreams</h3>
                    <p class="text-sm text-gray-500 max-w-sm mx-auto">Save for a vacation, car, or emergency fund. Click to set up your first saving goal today.</p>
                </div>
            `;
            return;
        }
        
        let html = '';
        goals.forEach(g => {
             const target = parseFloat(g.target_amount);
             const current = parseFloat(g.current_amount);
             const percentage = Math.min((current / target) * 100, 100);
             
             const targetDateParts = g.deadline.split('-'); // YYYY-MM-DD
             const targetDate = new Date(targetDateParts[0], targetDateParts[1] - 1, targetDateParts[2]);
             
             // Calculate days left
             const now = new Date();
             const timeDiff = targetDate.getTime() - now.getTime();
             const daysLeft = Math.ceil(timeDiff / (1000 * 3600 * 24));
             
             let dateText = `${daysLeft} days left`;
             if (daysLeft < 0) dateText = 'Past due';
             if (percentage >= 100) dateText = 'Goal Reached! 🎉';
             
             html += `
                <div class="bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] transition-all duration-300">
                    <div class="flex justify-between items-start mb-4">
                        <div class="flex items-center space-x-3">
                            <div class="h-12 w-12 rounded-xl bg-purple-50 flex items-center justify-center text-purple-500 shadow-sm border border-purple-100">
                                <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                                </svg>
                            </div>
                            <div>
                                <h3 class="font-bold text-gray-900 text-lg">${g.name}</h3>
                                <p class="text-xs font-semibold ${daysLeft < 0 && percentage < 100 ? 'text-red-500' : 'text-gray-500'} bg-gray-50 px-2 py-0.5 rounded-md inline-block mt-1">${dateText}</p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="mt-8">
                        <div class="w-full bg-gray-100 rounded-full h-2.5 mb-2 overflow-hidden shadow-inner">
                            <div class="${percentage >= 100 ? 'bg-green-500' : 'bg-black'} h-2.5 rounded-full transition-all duration-1000 ease-out" style="width: ${percentage}%"></div>
                        </div>
                        <div class="flex justify-between items-end mt-1">
                            <div>
                                <span class="text-xl font-bold tracking-tight text-gray-900">LKR ${current.toLocaleString()}</span>
                                <span class="text-sm font-semibold text-gray-400"> of LKR ${target.toLocaleString()}</span>
                            </div>
                            <span class="text-sm font-bold text-gray-900">${percentage.toFixed(0)}%</span>
                        </div>
                    </div>
                    
                    <!-- Only show Add Funds button if not reached -->
                    ${percentage >= 100 ? '' : `
                    <div class="mt-6 pt-4 border-t border-gray-50">
                        <button onclick="addFundsToGoal('${g.id}', '${g.name}')" class="w-full flex justify-center items-center py-2.5 px-4 border border-gray-200 rounded-xl shadow-sm text-sm font-semibold text-gray-900 bg-white hover:bg-gray-50 hover:border-gray-300 transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black">
                            <svg class="-ml-1 mr-2 h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                            Add Funds
                        </button>
                    </div>
                    `}
                </div>
             `;
        });
        
        listBody.innerHTML = html;
        
    } catch (e) {
        console.error("Error loading goals", e);
    }
}

async function saveGoal() {
    const name = document.getElementById('g-name').value;
    const target = parseFloat(document.getElementById('g-target').value);
    const date = document.getElementById('g-date').value;
    
    const spinner = document.getElementById('g-spinner');
    const btnText = document.getElementById('g-btn-text');
    if (spinner) spinner.classList.remove('hidden');
    if (btnText) btnText.classList.add('hidden');
    
    try {
        const { error } = await supabaseClient.from('goals').insert([{
            user_id: currentUser.id,
            name: name,
            target_amount: target,
            current_amount: 0,
            deadline: date
        }]);
        
        if (error) throw error;
        
        document.getElementById('goal-modal').classList.add('hidden');
        document.getElementById('goal-form').reset();
        
        await loadGoals();
        
    } catch(err) {
        alert("Error saving goal: " + err.message);
    } finally {
        if (spinner) spinner.classList.add('hidden');
        if (btnText) btnText.classList.remove('hidden');
    }
}

window.addFundsToGoal = async function(goalId, goalName) {
    const amountStr = prompt(`Enter amount to add to your goal "${goalName}":`);
    if (!amountStr) return;
    
    const amount = parseFloat(amountStr);
    if (isNaN(amount) || amount <= 0) {
        alert("Please enter a valid amount.");
        return;
    }
    
    try {
        // Fetch current goal first to append
        const { data: goalData, error: fetchErr } = await supabaseClient.from('goals').select('current_amount').eq('id', goalId).single();
        if (fetchErr) throw fetchErr;
        
        const newTotal = parseFloat(goalData.current_amount) + amount;
        
        const { error } = await supabaseClient.from('goals').update({ current_amount: newTotal }).eq('id', goalId);
        if (error) throw error;
        
        await loadGoals();
        
    } catch (e) {
        alert("Error adding funds: " + e.message);
    }
};
