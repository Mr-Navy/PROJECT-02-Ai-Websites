// Simple JS script to dynamically load repeatable components without Node.js

const SIDEBAR_TEMPLATE = `
<!-- Modern Monochrome Sidebar Template -->
<div class="h-full bg-white border-r border-gray-100 min-w-[280px] w-72 flex flex-col pt-8 pb-6 shadow-[0_0_50px_rgba(0,0,0,0.03)] selection:bg-black selection:text-white">
    <!-- Brand -->
    <div class="flex items-center px-8 mb-10 group cursor-pointer transition-transform duration-300 hover:scale-[1.02]">
        <div class="h-10 w-10 bg-black rounded-xl shadow-lg flex items-center justify-center mr-3 text-white">
            <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
        </div>
        <div>
            <span class="text-2xl font-bold tracking-tight text-gray-900 leading-none">FundFlow</span>
            <span class="block text-xs font-semibold tracking-wider text-gray-400 uppercase mt-0.5">Finance</span>
        </div>
    </div>
    
    <!-- Navigation Links -->
    <div class="flex-1 px-5 space-y-2 overflow-y-auto">
        <span class="px-3 text-xs font-bold text-gray-400 uppercase tracking-widest block mb-4 mt-2">Menu</span>
        
        <!-- Dashboard Link -->
        <a href="dashboard.html" class="group flex items-center px-4 py-3 text-sm font-semibold rounded-xl text-gray-500 hover:text-black hover:bg-gray-50 transition-all duration-300">
            <div class="h-8 w-8 rounded-lg flex items-center justify-center mr-3 transition-colors duration-300 group-hover:bg-white group-hover:shadow-[0_4px_10px_rgba(0,0,0,0.08)]">
                <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
                </svg>
            </div>
            Overview
        </a>

        <!-- Transactions Link -->
        <a href="transactions.html" class="group flex items-center px-4 py-3 text-sm font-semibold rounded-xl text-gray-500 hover:text-black hover:bg-gray-50 transition-all duration-300">
            <div class="h-8 w-8 rounded-lg flex items-center justify-center mr-3 transition-colors duration-300 group-hover:bg-white group-hover:shadow-[0_4px_10px_rgba(0,0,0,0.08)]">
                <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"/>
                </svg>
            </div>
            Transactions
        </a>

        <!-- Accounts Link -->
        <a href="accounts.html" class="group flex items-center px-4 py-3 text-sm font-semibold rounded-xl text-gray-500 hover:text-black hover:bg-gray-50 transition-all duration-300">
            <div class="h-8 w-8 rounded-lg flex items-center justify-center mr-3 transition-colors duration-300 group-hover:bg-white group-hover:shadow-[0_4px_10px_rgba(0,0,0,0.08)]">
                <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/>
                </svg>
            </div>
            Accounts
        </a>

        <!-- Budgets Link -->
        <a href="budgets.html" class="group flex items-center px-4 py-3 text-sm font-semibold rounded-xl text-gray-500 hover:text-black hover:bg-gray-50 transition-all duration-300">
            <div class="h-8 w-8 rounded-lg flex items-center justify-center mr-3 transition-colors duration-300 group-hover:bg-white group-hover:shadow-[0_4px_10px_rgba(0,0,0,0.08)]">
                 <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
            </div>
            Budgets
        </a>
        
        <!-- Bills Link -->
        <a href="bills.html" class="group flex items-center px-4 py-3 text-sm font-semibold rounded-xl text-gray-500 hover:text-black hover:bg-gray-50 transition-all duration-300">
            <div class="h-8 w-8 rounded-lg flex items-center justify-center mr-3 transition-colors duration-300 group-hover:bg-white group-hover:shadow-[0_4px_10px_rgba(0,0,0,0.08)]">
                <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                </svg>
            </div>
            Bills & Utilities
        </a>
        
        <!-- Goals Link -->
        <a href="goals.html" class="group flex items-center px-4 py-3 text-sm font-semibold rounded-xl text-gray-500 hover:text-black hover:bg-gray-50 transition-all duration-300">
            <div class="h-8 w-8 rounded-lg flex items-center justify-center mr-3 transition-colors duration-300 group-hover:bg-white group-hover:shadow-[0_4px_10px_rgba(0,0,0,0.08)]">
                <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            </div>
            Saving Goals
        </a>
    </div>

    <!-- Bottom actions -->
    <div class="flex-shrink-0 px-5 mt-auto">
        <div class="bg-gray-50 rounded-2xl p-4 mb-4 border border-gray-100">
            <h4 class="text-sm font-bold text-gray-900">Need help?</h4>
            <p class="text-xs text-gray-500 mt-1 mb-3">Check our docs for tips to manage your funds.</p>
            <a href="docs.html" class="block text-center w-full bg-white border border-gray-200 text-black py-2 rounded-lg text-xs font-semibold shadow-sm hover:shadow transition-all duration-200">View Docs</a>
        </div>

        <a href="#" id="sidebar-logout-btn" class="group w-full flex items-center px-4 py-3 text-sm font-semibold rounded-xl text-red-500 hover:text-white hover:bg-black transition-all duration-300">
            <svg class="h-5 w-5 mr-3 transition-colors duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
            </svg>
            Sign Out
        </a>
    </div>
</div>
`;

const HEADER_TEMPLATE = `
<!-- Modern Minimal Header Template -->
<header class="bg-white/80 backdrop-blur-xl border-b border-gray-100 flex-shrink-0 z-20 w-full h-[72px] flex items-center px-6 transition-all duration-300 shadow-[0_4px_30px_rgba(0,0,0,0.03)] justify-between sticky top-0">
    <div class="flex-1 flex justify-between items-center">
        <!-- Search -->
        <div class="flex-1 flex max-w-md w-full">
            <label for="search_field" class="sr-only">Search</label>
            <div class="relative w-full group">
                <div class="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none transition-colors duration-300 group-focus-within:text-black text-gray-400">
                    <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </div>
                <input id="search_field" autocomplete="off" class="block w-full h-[42px] pl-11 pr-4 bg-gray-50/50 border border-transparent rounded-full text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:border-gray-200 focus:ring-4 focus:ring-gray-100 transition-all duration-300" placeholder="Search transactions, categories..." type="search" name="search">
                <div id="search_results" class="hidden absolute top-full left-0 right-0 mt-3 bg-white rounded-2xl shadow-[0_15px_40px_rgba(0,0,0,0.12)] border border-gray-100 max-h-96 overflow-y-auto z-[9999]"></div>
            </div>
        </div>
    </div>

    <!-- Actions & Profile -->
    <div class="ml-6 flex items-center space-x-5">
        
        <!-- Notifications -->
        <button id="header-notify-btn" class="relative p-2 rounded-full text-gray-400 hover:text-black hover:bg-gray-100 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-black">
            <span class="absolute top-2 right-2.5 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>
            <span class="sr-only">View notifications</span>
            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
        </button>

        <!-- Profile Dropdown (Hover/Click) -->
        <div class="relative group cursor-pointer pl-2 border-l border-gray-200 flex items-center space-x-3">
            <div class="hidden md:flex flex-col items-end mr-1">
                <span class="text-sm font-semibold text-gray-900 leading-tight" id="header-user-name">Loading...</span>
                <span class="text-xs text-gray-500 font-medium" id="header-user-role">...</span>
            </div>
            <div class="relative">
                <button class="flex items-center justify-center text-sm rounded-full overflow-hidden focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black ring-1 ring-gray-200 transition-transform duration-300 hover:scale-105" id="user-menu" aria-haspopup="true">
                    <img class="h-9 w-9 object-cover" src="https://ui-avatars.com/api/?name=User&background=111&color=fff" alt="User avatar" id="header-avatar">
                </button>
                <!-- Dropdown menu -->
                <div id="user-dropdown" class="hidden absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.08)] py-2 border border-gray-100 origin-top-right transition-all duration-200 z-50">
                    <a href="#" id="header-logout-btn" class="block px-4 py-2 text-sm text-red-600 hover:bg-gray-50 font-semibold transition-colors flex items-center">
                        <svg class="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        Sign Out
                    </a>
                </div>
            </div>
        </div>
    </div>
</header>
`;

async function loadComponent(elementId, type) {
    try {
        const container = document.getElementById(elementId);
        if(!container) return;

        if (type === 'sidebar') {
            container.innerHTML = SIDEBAR_TEMPLATE;
            setupSidebarActions();
        } else if (type === 'header') {
            container.innerHTML = HEADER_TEMPLATE;
            setupHeaderActions();
            setupSearchActions();
        }
    } catch(err) {
        console.error(err);
    }
}

function setupSidebarActions() {
    // Current route highlighting
    const path = window.location.pathname;
    const links = document.querySelectorAll('#sidebar-container a');
    links.forEach(link => {
        const href = link.getAttribute('href');
        if(href && (path.includes(href) || (path.endsWith('/') && href === 'dashboard.html'))) {
            // Found matching link, apply active styles
            link.classList.add('bg-gray-100', 'font-semibold', 'text-black', 'shadow-inner');
            link.classList.remove('text-gray-500', 'hover:bg-gray-50');
            
            // Highlight icon
            const iconContainer = link.querySelector('div');
            if (iconContainer) {
                iconContainer.classList.add('bg-white', 'shadow-[0_4px_10px_rgba(0,0,0,0.08)]');
            }
        }
    });

    // Handle logout button clicks from sidebar
    const logoutBtn = document.getElementById('sidebar-logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            await supabaseClient.auth.signOut();
            window.location.href = 'login.html';
        });
    }
}

async function setupHeaderActions() {
    try {
        const { data: { session }, error } = await supabaseClient.auth.getSession();
        if(session && session.user) {
            const user = session.user;
            const metadata = user.user_metadata || {};
            
            const avatarImg = document.getElementById('header-avatar');
            if(avatarImg && metadata.avatar_url) avatarImg.src = metadata.avatar_url;
            
            const nameEl = document.getElementById('header-user-name');
            if(nameEl) nameEl.textContent = metadata.full_name || 'User';
            
            const roleEl = document.getElementById('header-user-role');
            if(roleEl) roleEl.textContent = user.email;
            
            // Setup User Menu Dropdown Toggle
            const userMenuBtn = document.getElementById('user-menu');
            const userDropdown = document.getElementById('user-dropdown');
            if (userMenuBtn && userDropdown) {
                userMenuBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    userDropdown.classList.toggle('hidden');
                });
                document.addEventListener('click', (e) => {
                    if (!userMenuBtn.contains(e.target) && !userDropdown.contains(e.target)) {
                        userDropdown.classList.add('hidden');
                    }
                });
            }

            // Setup Header Logout
            const headerLogoutBtn = document.getElementById('header-logout-btn');
            if (headerLogoutBtn) {
                headerLogoutBtn.addEventListener('click', async (e) => {
                    e.preventDefault();
                    await supabaseClient.auth.signOut();
                    window.location.href = 'login.html';
                });
            }
            
            // Setup Notifications
            const notifyBtn = document.getElementById('header-notify-btn');
            if (notifyBtn) {
                notifyBtn.addEventListener('click', () => {
                    alert('You are all caught up! No new notifications at this time.');
                });
            }
        }
    } catch(e) {
        console.error("Failed to fetch session for header", e);
    }
}

// Global state for debounce
let _searchTimeout;

function setupSearchActions() {
    const input = document.getElementById('search_field');
    const resultsContainer = document.getElementById('search_results');

    if (!input || !resultsContainer) return;

    input.addEventListener('input', (e) => {
        const query = e.target.value.trim();
        
        clearTimeout(_searchTimeout);

        if (query.length < 2) {
            resultsContainer.classList.add('hidden');
            resultsContainer.innerHTML = '';
            return;
        }

        _searchTimeout = setTimeout(() => performSearch(query, resultsContainer), 400);
    });

    document.addEventListener('click', (e) => {
        if (!input.contains(e.target) && !resultsContainer.contains(e.target)) {
            resultsContainer.classList.add('hidden');
        }
    });
}

async function performSearch(query, resultsWrap) {
    try {
        const { data: { session } } = await supabaseClient.auth.getSession();
        if (!session) return;
        const uid = session.user.id;

        // Perform parallel queries to different tables
        const [txsRes, categoriesRes, billsRes, goalsRes] = await Promise.all([
            // Search Transactions by description
            supabaseClient.from('transactions').select('description, amount, type, id').eq('user_id', uid).ilike('description', `%${query}%`).limit(3),
            // Search Categories by name
            supabaseClient.from('categories').select('name, icon, id').or(`user_id.eq.${uid},user_id.is.null`).ilike('name', `%${query}%`).limit(3),
            // Search Bills
            supabaseClient.from('bills').select('biller_name, amount, due_date').eq('user_id', uid).ilike('biller_name', `%${query}%`).limit(2),
            // Search Goals
            supabaseClient.from('goals').select('name, target_amount').eq('user_id', uid).ilike('name', `%${query}%`).limit(2)
        ]);

        let hasResults = false;
        let html = '<div class="py-2">';

        // Compile Transactions
        if (txsRes.data && txsRes.data.length > 0) {
            hasResults = true;
            html += '<div class="px-4 py-2 text-xs font-bold text-gray-400 uppercase tracking-wider">Transactions</div>';
            txsRes.data.forEach(t => {
                const sign = t.type === 'income' ? '+' : '-';
                const col = t.type === 'income' ? 'text-green-600' : 'text-gray-900';
                html += `
                    <a href="transactions.html" class="block px-4 py-3 hover:bg-gray-50 flex justify-between items-center transition-colors">
                        <span class="text-sm font-semibold text-gray-900 truncate">${t.description}</span>
                        <span class="text-sm font-bold ${col}">${sign}LKR ${parseFloat(t.amount).toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                    </a>
                `;
            });
        }

        // Compile Bills
        if (billsRes.data && billsRes.data.length > 0) {
            hasResults = true;
            html += '<div class="px-4 py-2 mt-2 text-xs font-bold text-gray-400 uppercase tracking-wider">Upcoming Bills</div>';
            billsRes.data.forEach(b => {
                html += `
                    <a href="bills.html" class="block px-4 py-3 hover:bg-gray-50 flex justify-between items-center transition-colors">
                        <span class="text-sm font-semibold text-gray-900 truncate">${b.biller_name}</span>
                        <span class="text-sm font-bold text-gray-900">LKR ${parseFloat(b.amount).toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                    </a>
                `;
            });
        }

        // Compile Goals
        if (goalsRes.data && goalsRes.data.length > 0) {
            hasResults = true;
            html += '<div class="px-4 py-2 mt-2 text-xs font-bold text-gray-400 uppercase tracking-wider">Goals</div>';
            goalsRes.data.forEach(g => {
                html += `
                    <a href="goals.html" class="block px-4 py-3 hover:bg-gray-50 flex justify-between items-center transition-colors">
                        <span class="text-sm font-semibold text-gray-900 truncate">${g.name}</span>
                        <span class="text-sm font-bold text-gray-900 border border-gray-200 px-2 py-0.5 rounded-lg">Goal</span>
                    </a>
                `;
            });
        }

        // Links match manually
        const mainLinks = [
            { text: 'Overview Dashboard', url: 'dashboard.html' },
            { text: 'My Wallets & Accounts', url: 'accounts.html' },
            { text: 'Transactions', url: 'transactions.html' },
            { text: 'Bills & Utilities (New)', url: 'bills.html' }
        ];
        const matchedLinks = mainLinks.filter(l => l.text.toLowerCase().includes(query.toLowerCase()));
        
        if (matchedLinks.length > 0) {
            hasResults = true;
            html += '<div class="px-4 py-2 mt-2 text-xs font-bold text-gray-400 uppercase tracking-wider">Pages</div>';
            matchedLinks.forEach(l => {
                html += `
                    <a href="${l.url}" class="block px-4 py-3 hover:bg-gray-50 text-sm font-semibold text-blue-600 transition-colors">
                        ↳ ${l.text}
                    </a>
                `;
            });
        }

        html += '</div>';

        if (!hasResults) {
            html = `
                <div class="px-4 py-6 text-center text-gray-500 font-medium text-sm">
                    No results found for "${query}"
                </div>
            `;
        }

        resultsWrap.innerHTML = html;
        resultsWrap.classList.remove('hidden');

    } catch (e) {
        console.error('Search error', e);
    }
}

// Automatically initialize components
function initComponents() {
    const sidebar = document.getElementById('sidebar-container');
    if (sidebar) loadComponent('sidebar-container', 'sidebar');

    const header = document.getElementById('header-container');
    if (header) loadComponent('header-container', 'header');
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initComponents);
} else {
    initComponents();
}
