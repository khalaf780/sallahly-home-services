/**
 * Solhly Categories Management - Mock Implementation
 * نظام إدارة التخصصات - نسخة العرض الاحترافية
 */

// 1. البيانات التجريبية (Mock Data)
let mockCategories = [
    { id: "1", name: "سباكة حديثة", icon: "🚰", price: 150 },
    { id: "2", name: "كهرباء سليسيون", icon: "⚡", price: 200 },
    { id: "3", name: "تكييف وتبريد", icon: "❄️", price: 350 },
    { id: "4", name: "نجارة وموبيليا", icon: "🪚", price: 180 },
    { id: "5", name: "أجهزة منزلية", icon: "📺", price: 250 }
];

const form = document.getElementById('add-form');
const listBody = document.getElementById('cat-list');

// 2. وظيفة تحميل التخصصات في الجدول
function renderCategories() {
    listBody.innerHTML = '';
    
    if (mockCategories.length === 0) {
        listBody.innerHTML = '<tr><td colspan="4" class="p-20 text-center font-bold opacity-30 text-lg">لا توجد تخصصات مسجلة حالياً</td></tr>';
        document.getElementById('count-cats').innerText = "0";
        document.getElementById('list-counter').innerText = "0";
        return;
    }

    // تحديث العدادات
    document.getElementById('count-cats').innerText = mockCategories.length;
    document.getElementById('list-counter').innerText = mockCategories.length;
    document.getElementById('last-cat').innerText = mockCategories[0].name;

    mockCategories.forEach(cat => {
        const tr = document.createElement('tr');
        tr.className = "group hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors";
        tr.innerHTML = `
            <td class="p-6 text-4xl drop-shadow-sm group-hover:scale-110 transition-transform">${cat.icon}</td>
            <td class="p-6">
                <p class="font-black text-base dark:text-white">${cat.name}</p>
                <p class="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Active Service</p>
            </td>
            <td class="p-6 font-black text-sm text-primary-600 dark:text-primary-400">
                ${cat.price} ج.م
            </td>
            <td class="p-6 text-center">
                <div class="flex items-center justify-center gap-2">
                    <button onclick="deleteCategory('${cat.id}')" class="px-4 py-2 text-red-500 font-black text-xs rounded-xl hover:bg-red-50 dark:hover:bg-red-500/10 transition-all">
                        حذف
                    </button>
                    <button class="px-4 py-2 text-slate-400 font-black text-xs rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">
                        تعديل
                    </button>
                </div>
            </td>
        `;
        listBody.appendChild(tr);
    });
}

// 3. إضافة تخصص جديد
form.onsubmit = (e) => {
    e.preventDefault();
    
    const name = document.getElementById('cat-name').value;
    const icon = document.getElementById('cat-icon').value;
    const price = document.getElementById('cat-price').value;

    const newCat = {
        id: Date.now().toString(),
        name: name,
        icon: icon,
        price: parseInt(price)
    };

    // الإضافة في بداية المصفوفة
    mockCategories.unshift(newCat);
    
    // إعادة التحميل وتصفير النموذج
    renderCategories();
    form.reset();

    // إشعار نجاح (Toast محاكى)
    showMockToast("تمت إضافة التخصص بنجاح ✅");
};

// 4. حذف تخصص
window.deleteCategory = (id) => {
    if (!confirm("هل أنت متأكد من حذف هذا التخصص نهائياً؟ سيؤثر هذا على ظهور الخدمة للعملاء.")) return;

    mockCategories = mockCategories.filter(cat => cat.id !== id);
    renderCategories();
    showMockToast("تم حذف التخصص بنجاح 🗑️");
};

// 5. وظائف إضافية للمحاكاة
function showMockToast(msg) {
    const toast = document.createElement('div');
    toast.className = "fixed bottom-10 left-10 z-[100] bg-slate-900 dark:bg-primary-600 text-white px-8 py-4 rounded-2xl font-black shadow-2xl animate-bounce";
    toast.innerText = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// البدء عند تحميل الصفحة
window.onload = renderCategories;