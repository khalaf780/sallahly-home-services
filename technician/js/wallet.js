/**
 * Professional Financial Hub Logic
 */

const MOCK_TX = [
    { service: 'صيانة سباكة حديثة', id: '#9920', date: 'اليوم، 10:30 م', amount: 450, type: 'earning' },
    { service: 'تركيب تكييف سبليت', id: '#9915', date: 'أمس، 02:00 م', amount: 1200, type: 'earning' },
    { service: 'سحب رصيد بنكي', id: '#W-001', date: '12 مارس', amount: -2000, type: 'withdraw' },
    { service: 'إصلاح لوحة كهرباء', id: '#9912', date: '10 مارس', amount: 300, type: 'earning' }
];

function init() {
    renderBalanceHUD();
    renderFinancialList();
    initFinancialChart();
    setupThemeToggle();
}

function renderBalanceHUD() {
    const bal = localStorage.getItem('tech_wallet') || '8450';
    document.getElementById('wallet-balance-total').innerHTML = `${parseFloat(bal).toLocaleString()} <small class="text-xl font-normal">ج.م</small>`;
}

function renderFinancialList() {
    const container = document.getElementById('financial-tx-list');
    container.innerHTML = MOCK_TX.map(tx => `
        <div class="bg-slate-50/50 dark:bg-slate-800/30 p-8 rounded-[2.5rem] flex justify-between items-center border border-transparent hover:border-primary-500 transition-all group">
            <div class="flex items-center gap-6">
                <div class="w-16 h-16 bg-white dark:bg-dark-card rounded-3xl flex items-center justify-center text-3xl shadow-sm transform group-hover:rotate-12 transition-transform">${tx.type === 'withdraw' ? '🏧' : '💰'}</div>
                <div>
                    <h4 class="font-black dark:text-white text-lg">${tx.service}</h4>
                    <p class="text-[10px] text-gray-400 font-bold mt-2 uppercase tracking-widest">${tx.date} • ${tx.id}</p>
                </div>
            </div>
            <div class="text-left">
                <p class="text-2xl font-black ${tx.amount > 0 ? 'text-emerald-500' : 'text-rose-500'} tracking-tighter">${tx.amount > 0 ? '+' : ''}${tx.amount.toLocaleString()} ج.م</p>
                <p class="text-[9px] font-black text-gray-400 uppercase mt-1 tracking-widest">Transaction Verified</p>
            </div>
        </div>
    `).join('');
}

function initFinancialChart() {
    const ctx = document.getElementById('financialEarningsChart');
    const isDark = document.documentElement.classList.contains('dark');
    
    new Chart(ctx.getContext('2d'), {
        type: 'line',
        data: {
            labels: ['1 مارس', '5 مارس', '10 مارس', '15 مارس', '20 مارس', '25 مارس', '30 مارس'],
            datasets: [{
                data: [5000, 7500, 6200, 10500, 9800, 12450, 11000],
                borderColor: '#0e91e9',
                backgroundColor: 'rgba(14, 145, 233, 0.1)',
                fill: true, tension: 0.5, pointRadius: 0, borderWidth: 5
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { grid: { color: isDark ? '#1e293b' : '#f1f5f9' }, ticks: { color: '#94a3b8', font: { family: 'Cairo' } } },
                x: { grid: { display: false }, ticks: { color: '#94a3b8', font: { family: 'Cairo' } } }
            }
        }
    });
}

function setupThemeToggle() {
    const btn = document.getElementById('theme-toggle');
    btn.onclick = () => {
        document.documentElement.classList.toggle('dark');
        localStorage.setItem('theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
        location.reload();
    }
}

window.onload = init;