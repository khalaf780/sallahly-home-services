// customer/js/history.js
import { auth, db } from '../../js/firebase-config.js';
import { collection, query, where, getDocs } from '../../js/firebase-sdk.js';
import { onAuthStateChanged } from '../../js/firebase-sdk.js';
import { checkAuthState, getSkeletonHtml } from '../../js/shared.js';

let currentUser = null;

checkAuthState(true, null);

onAuthStateChanged(auth, (user) => {
    if (user) {
        currentUser = user;
        loadHistory();
    }
});

async function loadHistory() {
    const container = document.getElementById('history-container');
    container.innerHTML = getSkeletonHtml('list', 4);
    
    try {
        const q = query(
            collection(db, "requests"), 
            where("customerId", "==", currentUser.uid),
            where("status", "in", ["completed", "paid_and_rated"])
        );
        
        const snapshot = await getDocs(q);
        container.innerHTML = '';

        if (snapshot.empty) {
            container.innerHTML = '<div class="text-center py-10 text-gray-500 dark:text-dark-muted font-bold bg-white dark:bg-dark-card rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border">لا توجد طلبات سابقة.</div>';
            return;
        }

        const requests = [];
        snapshot.forEach(doc => requests.push({ id: doc.id, ...doc.data() }));
        requests.sort((a, b) => b.createdAt.toDate() - a.createdAt.toDate());

        requests.forEach(req => {
            const date = req.createdAt.toDate().toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' });
            
            const card = document.createElement('div');
            card.className = "bg-white dark:bg-dark-card p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border flex justify-between items-center transition hover:shadow-md";
            card.innerHTML = `
                <div>
                    <h3 class="font-black text-lg text-gray-800 dark:text-white mb-1">${req.category}</h3>
                    <p class="text-xs text-gray-500 dark:text-dark-muted font-bold truncate max-w-[150px] md:max-w-xs">${req.description || 'بدون وصف'}</p>
                    <span class="inline-block mt-3 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs px-3 py-1 rounded-full font-bold shadow-sm">مكتمل ✅</span>
                </div>
                <div class="text-left bg-gray-50 dark:bg-slate-800 p-3 rounded-xl border border-gray-100 dark:border-dark-border min-w-[90px]">
                    <p class="text-[10px] text-gray-500 dark:text-dark-muted mb-1 font-bold uppercase tracking-wider">التكلفة</p>
                    <p class="text-xl font-black text-primary-600 dark:text-primary-400">${req.cost}</p>
                    <p class="text-[10px] text-gray-400 font-bold">ج.م</p>
                </div>
            `;
            container.appendChild(card);
        });

    } catch (error) {
        console.error("Error loading history:", error);
        container.innerHTML = '<div class="text-center py-10 text-red-500 font-bold">حدث خطأ أثناء جلب السجلات.</div>';
    }
}