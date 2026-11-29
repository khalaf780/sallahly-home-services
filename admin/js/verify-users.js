/**
 * Solhly Verification System - Mock Implementation
 * نظام مراجعة التوثيق - نسخة العرض الاحترافية
 */

// 1. البيانات التجريبية لمحاكاة الطلبات المعلقة
const mockPendingUsers = [
    {
        uid: "tech_01",
        name: "فني تجريبي ١",
        phone: "01000000011",
        nationalId: "29000000000011",
        category: "فني تكييف",
        idFrontUrl: "https://images.unsplash.com/photo-1557124816-e9b7d5440de2?w=400&q=80",
        idBackUrl: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=400&q=80",
        criminalRecordUrl: "https://images.unsplash.com/photo-1585829365234-70b0f24910e7?w=400&q=80"
    },
    {
        uid: "tech_02",
        name: "فني تجريبي ٢",
        phone: "01000000012",
        nationalId: "29000000000012",
        category: "كهربائي سليسيون",
        idFrontUrl: "https://images.unsplash.com/photo-1557124816-e9b7d5440de2?w=400&q=80",
        idBackUrl: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=400&q=80",
        criminalRecordUrl: "https://images.unsplash.com/photo-1585829365234-70b0f24910e7?w=400&q=80"
    }
];

const grid = document.getElementById('requests-grid');
const countBadge = document.getElementById('p-count');

// 2. وظيفة تحميل الطلبات
function loadPending() {
    grid.innerHTML = '';
    
    if (mockPendingUsers.length === 0) {
        grid.innerHTML = `
            <div class="col-span-full py-24 text-center bg-white dark:bg-dark-card rounded-[3rem] border-4 border-dashed border-slate-50 dark:border-slate-800 shadow-sm">
                <div class="text-6xl mb-6">✨</div>
                <h3 class="text-2xl font-black mb-2 dark:text-white">لا توجد طلبات معلقة</h3>
                <p class="text-slate-400 font-bold">تمت مراجعة جميع ملفات الفنيين بنجاح!</p>
            </div>
        `;
        countBadge.innerText = "0 طلبات معلقة";
        return;
    }

    countBadge.innerText = `${mockPendingUsers.length} طلبات قيد المراجعة`;

    mockPendingUsers.forEach(u => {
        const card = document.createElement('div');
        card.className = "premium-card bg-white dark:bg-dark-card p-8 rounded-[2.5rem] flex flex-col shadow-sm group";
        card.innerHTML = `
            <div class="flex flex-col sm:flex-row justify-between items-start gap-6 mb-8">
                <div class="flex items-center gap-5">
                    <div class="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl flex items-center justify-center text-white text-2xl font-black shadow-lg shadow-primary-500/30">
                        ${u.name[0]}
                    </div>
                    <div>
                        <h4 class="text-xl font-black dark:text-white leading-tight">${u.name}</h4>
                        <div class="flex items-center gap-2 mt-1">
                            <span class="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full font-black text-slate-500">${u.category}</span>
                            <p class="text-xs font-bold opacity-40">${u.phone}</p>
                        </div>
                    </div>
                </div>
                <div class="w-full sm:w-auto text-right sm:text-left bg-slate-50 dark:bg-slate-800/50 px-4 py-2.5 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <p class="text-[9px] font-black opacity-30 uppercase tracking-widest mb-1">National ID</p>
                    <p class="font-mono text-primary-600 dark:text-primary-400 font-black text-sm">${u.nationalId}</p>
                </div>
            </div>

            <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 px-1">المستندات المرفقة</p>
            <div class="grid grid-cols-3 gap-3 mb-8">
                <div class="relative group/img overflow-hidden rounded-2xl">
                    <img src="${u.idFrontUrl}" class="w-full aspect-video object-cover border border-slate-100 dark:border-slate-800 img-zoom" alt="ID Front">
                    <div class="absolute bottom-0 inset-x-0 p-2 bg-black/50 text-white text-[8px] font-bold text-center">وجه البطاقة</div>
                </div>
                <div class="relative group/img overflow-hidden rounded-2xl">
                    <img src="${u.idBackUrl}" class="w-full aspect-video object-cover border border-slate-100 dark:border-slate-800 img-zoom" alt="ID Back">
                    <div class="absolute bottom-0 inset-x-0 p-2 bg-black/50 text-white text-[8px] font-bold text-center">ظهر البطاقة</div>
                </div>
                <div class="relative group/img overflow-hidden rounded-2xl">
                    <img src="${u.criminalRecordUrl}" class="w-full aspect-video object-cover border border-slate-100 dark:border-slate-800 img-zoom" alt="Criminal Record">
                    <div class="absolute bottom-0 inset-x-0 p-2 bg-black/50 text-white text-[8px] font-bold text-center">فيش وجنائي</div>
                </div>
            </div>

            <div class="flex gap-4 mt-auto">
                <button onclick="updateUserStatus('${u.uid}', 'verified')" class="flex-1 py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-black rounded-2xl shadow-lg shadow-emerald-500/20 transition-all active:scale-95">
                    قبول التوثيق
                </button>
                <button onclick="updateUserStatus('${u.uid}', 'rejected')" class="flex-1 py-4 bg-slate-50 dark:bg-slate-800/50 text-red-500 font-black rounded-2xl hover:bg-red-50 dark:hover:bg-red-500/10 transition-all active:scale-95">
                    رفض
                </button>
            </div>
        `;
        grid.appendChild(card);
    });
}

// 3. معالجة حالة المستخدم (محاكاة)
window.updateUserStatus = (uid, status) => {
    const action = status === 'verified' ? "قبول" : "رفض";
    if (!confirm(`هل أنت متأكد من ${action} هذا الفني؟`)) return;

    // محاكاة الإرسال
    const index = mockPendingUsers.findIndex(u => u.uid === uid);
    if (index > -1) {
        mockPendingUsers.splice(index, 1);
        loadPending();
        
        // إشعار بسيط (محاكاة Toast)
        const toast = document.createElement('div');
        toast.className = "fixed bottom-10 left-10 z-[100] bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold shadow-2xl animate-bounce";
        toast.innerText = status === 'verified' ? "✅ تمت عملية التوثيق بنجاح" : "❌ تم رفض الطلب";
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }
};

// التشغيل المبدئي
window.onload = loadPending;