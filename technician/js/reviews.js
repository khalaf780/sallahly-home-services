const REVIEWS_DATA = [

    { name: 'ياسر محمد جلال', date: 'منذ ساعتين', rating: 5, comment: 'فني محترف جداً وخلوق، قام بتصليح العطل بدقة متناهية والتزم بالموعد بالدقيقة. شكراً جزيلاً.' },

    { name: 'مدام جيهان فوزي', date: 'أمس، 10:30 م', rating: 4, comment: 'الخدمة جيدة جداً، الفني محترم وسعره عادل. أنصح بالتعامل معه.' },

    { name: 'م/ إبراهيم غانم', date: 'منذ 3 أيام', rating: 5, comment: 'وصل في الموعد تماماً وكان معه كافة الأدوات المطلوبة. خبرة واسعة في التكييف.' }

];

function init() {

    renderRatingBars();
    renderReviews();
    initChart();
    setupThemeToggle();
}

function renderRatingBars() {

    const stats = [

        { star: 5, count: 110, color: 'bg-emerald-500' },
        { star: 4, count: 12, color: 'bg-blue-500' },
        { star: 3, count: 5, color: 'bg-amber-500' },   
        { star: 2, count: 0, color: 'bg-rose-500' },
        { star: 1, count: 0, color: 'bg-slate-500' }

    ];

    const container = document.getElementById('rating-bars-area');

    container.innerHTML = stats.map(s => `

        <div class="flex items-center gap-6">

            <span class="text-xs font-black w-8">${s.star} ⭐</span>

            <div class="flex-1 h-3 bg-slate-50 dark:bg-slate-800 rounded-full overflow-hidden shadow-inner">

                <div class="h-full ${s.color} transition-all duration-1000 shadow-lg" style="width: ${(s.count / 127) * 100}%"></div>

            </div>

            <span class="text-[11px] font-black text-gray-400 w-16 text-left">${s.count} عميل</span>

        </div>

    `).join('');

}

function renderReviews() {

    const list = document.getElementById('reviews-feed-container');

    list.innerHTML = REVIEWS_DATA.map(r => `

        <div class="bg-white dark:bg-dark-card p-10 rounded-[3rem] border border-slate-50 dark:border-slate-800 shadow-sm transition-transform hover:scale-[1.02] flex flex-col gap-6">

            <div class="flex justify-between items-start">

                <div class="flex items-center gap-4">

                    <div class="w-14 h-14 bg-gray-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center font-black text-xl text-primary-600">${r.name[0]}</div>

                    <div>

                        <h4 class="font-black dark:text-white text-lg leading-none">${r.name}</h4>

                        <p class="text-[10px] text-gray-400 font-bold mt-2 uppercase tracking-tighter">${r.date}</p>

                    </div>

                </div>

                <div class="text-[10px] font-black text-amber-500 tracking-widest">${'⭐'.repeat(r.rating)}</div>

            </div>

            <p class="text-sm font-bold text-gray-600 dark:text-gray-300 italic leading-relaxed border-r-4 border-primary-500 pr-5">"${r.comment}"</p>

        </div>

    `).join('');

}

function initChart() {

    const isDark = document.documentElement.classList.contains('dark');

    new Chart(document.getElementById('reviewsPerformanceChart').getContext('2d'), {

        type: 'bar',

        data: {

            labels: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو'],

            datasets: [{ data: [4.2, 4.5, 4.8, 4.3, 4.9, 4.7], backgroundColor: '#0e91e9', borderRadius: 12 }]

        },

        options: {

            responsive: true, maintainAspectRatio: false,

            plugins: { legend: { display: false } },

            scales: {

                y: { grid: { display: false }, ticks: { color: isDark ? '#94a3b8' : '#64748b' } },

                x: { grid: { display: false }, ticks: { color: isDark ? '#94a3b8' : '#64748b' } }

            }

        }

    });

}

function setupThemeToggle() {

    const btn = document.getElementById('theme-toggle');

    btn.onclick = () => {

        const isDark = document.documentElement.classList.toggle('dark');

        localStorage.setItem('theme', isDark ? 'dark' : 'light');

        btn.innerText = isDark ? '☀️' : '🌙';

        location.reload();

    };

}

window.onload = init;