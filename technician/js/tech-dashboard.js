/**
 * Technician Dashboard PRO Logic
 * Enterprise Version 2.0
 */

const MOCK_TASKS = [
    { id: '101', client: 'محمد الشناوي', location: 'المعادي - شارع 9', service: 'صيانة تكييف مركزي', time: '10:30 ص', status: 'completed', price: '450 ج.م' },
    { id: '102', client: 'ليلى أحمد', location: 'التجمع الخامس', service: 'تسريب سباكة', time: '12:00 م', status: 'active', price: '---' },
    { id: '103', client: 'مجمع ريفيرا', location: 'الشيخ زايد', service: 'تأسيس كهرباء', time: '02:30 م', status: 'pending', price: '---' },
    { id: '104', client: 'كافيه هاب', location: 'وسط البلد', service: 'إصلاح تبريد', time: '04:00 م', status: 'completed', price: '300 ج.م' }
];

let myChart = null;

function init() {
    renderCharts();
    renderTasks(MOCK_TASKS);
    handleTheme();
    setupNotifications();
}

// 1. إدارة الرسوم البيانية المتجاوبة مع الثيم
function renderCharts() {
    const isDark = document.documentElement.classList.contains('dark');
    const ctx = document.getElementById('mainDashboardChart');
    if (!ctx) return;

    if (myChart) myChart.destroy();

    const chartColor = '#2563eb';
    const gridColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
    const textColor = isDark ? '#94a3b8' : '#64748b';

    myChart = new Chart(ctx.getContext('2d'), {
        type: 'line',
        data: {
            labels: ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'],
            datasets: [{
                label: 'المهام المكتملة',
                data: [4, 7, 5, 8, 6, 9],
                borderColor: chartColor,
                backgroundColor: 'rgba(37, 99, 235, 0.1)',
                fill: true,
                tension: 0.4,
                pointRadius: 5,
                borderWidth: 3
            }]
        },
        options: { 
            responsive: true, 
            maintainAspectRatio: false,
            scales: {
                y: { grid: { color: gridColor }, ticks: { color: textColor, font: { family: 'Cairo' } } },
                x: { grid: { display: false }, ticks: { color: textColor, font: { family: 'Cairo' } } }
            },
            plugins: { legend: { display: false } }
        }
    });
}

// 2. عرض المهام في الجدول
function renderTasks(tasks) {
    const container = document.getElementById('tasks-container');
    if (!container) return;

    container.innerHTML = tasks.map(task => `
        <tr class="hover:bg-gray-50 dark:hover:bg-slate-800/40 transition-all cursor-pointer">
            <td class="p-5 text-primary-600">#${task.id}</td>
            <td class="p-5 dark:text-white">${task.client}</td>
            <td class="p-5 text-gray-400 font-medium text-xs">${task.location}</td>
            <td class="p-5 dark:text-gray-300">${task.price}</td>
            <td class="p-5 text-left">
                <span class="px-3 py-1 rounded-lg text-[9px] font-black uppercase ${
                    task.status === 'completed' ? 'bg-emerald-50 text-emerald-600' : 
                    task.status === 'active' ? 'bg-blue-50 text-blue-600 animate-pulse' : 'bg-amber-50 text-amber-600'
                }">${task.status === 'completed' ? 'مكتمل' : task.status === 'active' ? 'قيد التنفيذ' : 'انتظار'}</span>
            </td>
        </tr>
    `).join('');
}

// 3. محرك الثيم (Fix النهائي)
function handleTheme() {
    const toggleBtn = document.getElementById('theme-toggle');
    const icon = document.getElementById('theme-icon');

    const updateIcon = () => {
        const isDark = document.documentElement.classList.contains('dark');
        if (icon) icon.innerText = isDark ? '☀️' : '🌙';
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
    };

    if (toggleBtn) {
        toggleBtn.onclick = () => {
            document.documentElement.classList.toggle('dark');
            updateIcon();
            renderCharts(); // إعادة رسم الشارت بالألوان الجديدة
        };
    }
    updateIcon();
}

// 4. لوحة الإشعارات
function setupNotifications() {
    const btn = document.getElementById('notif-btn');
    const panel = document.getElementById('notif-panel');
    if (btn && panel) {
        btn.onclick = (e) => {
            e.stopPropagation();
            panel.classList.toggle('-translate-x-[150%]');
            panel.classList.toggle('translate-x-0');
        };
        document.body.onclick = () => panel.classList.add('-translate-x-[150%]');
        panel.onclick = (e) => e.stopPropagation();
    }
}

window.onload = init;