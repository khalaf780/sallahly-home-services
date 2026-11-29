// customer/js/customer-dashboard.js
import { auth } from '../../js/firebase-config.js';
import { signOut, onAuthStateChanged } from '../../js/firebase-sdk.js';
import { injectBottomNav, checkAuthState, fetchCategoriesFromDB } from '../../js/shared.js';

checkAuthState(true, null);

onAuthStateChanged(auth, (user) => {
    if (user) {
        injectBottomNav('customer', 'dashboard');
    }
});

const desktopLogout = document.getElementById('desktop-logout-btn');
if(desktopLogout) {
    desktopLogout.addEventListener('click', () => signOut(auth).then(() => window.location.href = '../login.html'));
}

const container = document.getElementById('categories-container');
const searchInput = document.getElementById('search-input');
const noResultsMsg = document.getElementById('no-results-msg');

let dbCategories = [];

// جلب التخصصات من قاعدة البيانات
async function initDashboard() {
    container.innerHTML = '<div class="text-center py-10 text-gray-500 font-bold">جاري تحميل الخدمات المتاحة...</div>';
    dbCategories = await fetchCategoriesFromDB();
    renderCategories();
}

// دالة رسم الخدمات
function renderCategories(filterText = '') {
    container.innerHTML = '';
    
    const searchStr = filterText.toLowerCase();
    const filteredCats = dbCategories.filter(cat => 
        cat.name.toLowerCase().includes(searchStr) || 
        (cat.description && cat.description.toLowerCase().includes(searchStr))
    );

    if (filteredCats.length > 0) {
        noResultsMsg.classList.add('hidden');
        
        const section = document.createElement('div');
        section.className = "mb-8 fade-in";
        section.innerHTML = `
            <h3 class="text-lg font-black text-gray-800 dark:text-white mb-4 flex items-center gap-2 border-r-4 border-primary-500 pr-3">
                🧰 الخدمات المتاحة
            </h3>
            <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4"></div>
        `;
        
        const grid = section.querySelector('.grid');
        
        filteredCats.forEach(cat => {
            const card = document.createElement('a');
            // توجيه العميل لصفحة الطلب مع تمرير اسم الخدمة
            card.href = `request-service.html?category=${encodeURIComponent(cat.name)}`;
            card.className = "bg-white dark:bg-dark-card p-4 md:p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border hover:shadow-md hover:border-primary-500 dark:hover:border-primary-400 transition-all text-center group cursor-pointer block active:scale-95";
            
            card.innerHTML = `
                <div class="text-4xl mb-3 group-hover:scale-110 group-hover:-translate-y-1 transition-transform duration-300 drop-shadow-sm">${cat.icon || '🛠️'}</div>
                <h4 class="text-sm md:text-base font-black text-gray-800 dark:text-white leading-tight">${cat.name}</h4>
                ${cat.description ? `<p class="text-[10px] md:text-xs text-gray-500 dark:text-dark-muted mt-2 line-clamp-2 font-bold">${cat.description}</p>` : ''}
            `;
            grid.appendChild(card);
        });
        
        container.appendChild(section);
    } else {
        noResultsMsg.classList.remove('hidden');
    }
}

searchInput.addEventListener('input', (e) => {
    renderCategories(e.target.value);
});

// (module may finish loading after DOMContentLoaded has already fired)
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initDashboard);
else initDashboard();