/**
 * Professional Technician Active Jobs Logic
 * Dynamic Workflow and Control
 */

const ACTIVE_DATA = [
    { id: 'ORD-9920', client: 'عميل تجريبي ١', address: 'المعادي، شارع 9، فيلا 14', phone: '01000000021', status: 'تحركت للعميل', type: 'صيانة تكييف', desc: 'التكييف يصدر صوتاً عالياً ولا يبرد الغرفة بكفاءة.' },
    { id: 'ORD-9925', client: 'عميلة تجريبية ٢', address: 'التجمع الخامس، البنفسج 4', phone: '01000000022', status: 'Pending', type: 'سباكة فندقية', desc: 'يوجد تسريب في صنبور المطبخ الرئيسي وتغيير الخلاط.' }
];

function init() {
    renderActiveJobs();
    initFullMap();
    setupThemeListener();
}

function renderActiveJobs() {
    const container = document.getElementById('active-jobs-list');
    container.innerHTML = ACTIVE_DATA.map(job => `
        <div class="job-card bg-white dark:bg-slate-800/40 p-6 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800 cursor-pointer active:scale-95 flex flex-col" onclick="openControlModal('${job.id}')">
            <div class="flex justify-between items-start mb-6">
                <div class="flex items-center gap-4">
                    <div class="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center text-xl shadow-inner italic font-black text-primary-600">👤</div>
                    <div>
                        <h4 class="text-lg font-black dark:text-white leading-none">${job.client}</h4>
                        <p class="text-[10px] font-bold text-primary-600 uppercase mt-2">#${job.id}</p>
                    </div>
                </div>
                <span class="w-3 h-3 rounded-full ${job.status === 'Pending' ? 'bg-amber-500' : 'bg-blue-500 animate-pulse'}"></span>
            </div>
            <div class="space-y-2">
                <div class="flex items-center gap-2 text-xs font-bold text-gray-400"><span class="text-lg">📍</span> ${job.address}</div>
                <div class="flex items-center gap-2 text-xs font-bold text-gray-400"><span class="text-lg">🔧</span> ${job.type}</div>
            </div>
            <div class="mt-8 flex gap-3">
                <button class="flex-1 py-3.5 bg-primary-600 text-white rounded-2xl font-black text-[11px] shadow-lg shadow-primary-500/20 uppercase tracking-tighter">التحكم في المهمة ←</button>
            </div>
        </div>
    `).join('');
}

window.openControlModal = (id) => {
    const job = ACTIVE_DATA.find(j => j.id === id);
    const modal = document.getElementById('job-control-modal');
    const content = document.getElementById('job-modal-content');

    modal.classList.remove('hidden');
    content.innerHTML = `
        <div class="text-center">
            <h3 class="text-3xl font-black mb-2">${job.client}</h3>
            <p class="text-sm font-bold text-gray-400 uppercase tracking-widest">${job.type} • ${job.id}</p>
        </div>

        <div class="grid grid-cols-2 gap-4">
            <div class="p-6 bg-slate-50 dark:bg-slate-800 rounded-3xl text-center"><p class="text-[10px] font-black text-gray-400 uppercase">الهاتف</p><p class="text-lg font-black text-primary-600 font-mono tracking-tighter">${job.phone}</p></div>
            <div class="p-6 bg-slate-50 dark:bg-slate-800 rounded-3xl text-center"><p class="text-[10px] font-black text-gray-400 uppercase">الحالة</p><p class="text-lg font-black text-emerald-500">${job.status}</p></div>
        </div>

        <div class="p-6 bg-primary-50 dark:bg-primary-900/20 rounded-[2.5rem] border-r-4 border-primary-600">
            <p class="text-[11px] font-black text-primary-600 uppercase mb-2">وصف العطل بالتفصيل</p>
            <p class="text-sm font-bold text-gray-600 dark:text-gray-300 leading-relaxed italic">"${job.desc}"</p>
        </div>

        <div class="grid grid-cols-2 gap-4">
            <button class="py-5 bg-gray-100 dark:bg-slate-800 dark:text-white rounded-[2rem] font-black text-xs border-2 border-dashed dark:border-slate-700">📸 صورة قبل الإصلاح</button>
            <button class="py-5 bg-gray-100 dark:bg-slate-800 dark:text-white rounded-[2rem] font-black text-xs border-2 border-dashed dark:border-slate-700">📸 صورة بعد الإصلاح</button>
        </div>

        <div class="flex flex-col gap-4">
            <div class="flex gap-4">
                <button class="flex-1 py-5 bg-primary-600 text-white rounded-[2rem] font-black text-lg shadow-xl shadow-primary-500/30">تأكيد الوصول 📍</button>
                <button class="p-5 bg-rose-50 text-rose-500 rounded-[1.5rem] font-black">إلغاء</button>
            </div>
            <button onclick="alert('تم إنهاء المهمة!')" class="w-full py-5 bg-emerald-600 text-white rounded-[2rem] font-black shadow-xl shadow-emerald-500/20">إتمام العمل وطلب الدفع ✅</button>
        </div>
    `;

    document.getElementById('close-job-modal').onclick = () => modal.classList.add('hidden');
};

function initFullMap() {
    const map = L.map('map-full', { zoomControl: false }).setView([30.0444, 31.2357], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
    L.marker([30.0444, 31.2357]).addTo(map).bindPopup('موقعك').openPopup();
}

function setupThemeListener() {
    // Sync theme on change for Map if needed
}

window.onload = init;