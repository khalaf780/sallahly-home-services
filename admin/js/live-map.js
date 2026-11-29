/**
 * Solhly Live Radar System - Advanced Implementation
 * نظام رادار صلحلي - النسخة الميدانية المتطورة
 */

const CAIRO_COORDS = [30.0444, 31.2357];
let map;
let tileLayer;
let currentMarkers = [];
let currentPaths = [];

// بيانات العمليات المباشرة (Mock Data)
const liveRequests = [
    { id: "ORD-7741", lat: 30.062, lng: 31.258, category: 'سباكة', status: 'searching', customer: 'أحمد محمود', price: 250 },
    { id: "ORD-7745", lat: 30.015, lng: 31.212, category: 'كهرباء', status: 'on_the_way', customer: 'سارة علي', techName: 'كابتن محمود', distance: '1.2 كم' },
    { id: "ORD-7749", lat: 30.088, lng: 31.315, category: 'تكييف', status: 'in_progress', customer: 'أستاذ سامي', techName: 'كابتن وليد', progress: '45%' },
    { id: "ORD-7752", lat: 29.981, lng: 31.145, category: 'نجارة', status: 'on_the_way', customer: 'فيلا 12 - الجيزة', techName: 'كابتن هاني', distance: '3.5 كم' },
    { id: "ORD-7760", lat: 30.045, lng: 31.230, category: 'تكييف', status: 'searching', customer: 'مدام جيهان', price: 180 }
];

// الفنيين الذين يتحركون حالياً
const liveTechs = [
    { id: "T-101", lat: 30.035, lng: 31.242, targetId: "ORD-7745", speed: "40 كم/س" },
    { id: "T-102", lat: 29.965, lng: 31.115, targetId: "ORD-7752", speed: "55 كم/س" }
];

// تهيئة الخريطة
function initMap() {
    map = L.map('admin-map', { 
        zoomControl: false, 
        attributionControl: false,
        maxZoom: 18
    }).setView(CAIRO_COORDS, 12);

    updateTileLayer();
    L.control.zoom({ position: 'bottomleft' }).addTo(map);

    renderRadar();
    updateOrdersList();
    
    // محاكاة التحركات كل 5 ثوانٍ
    setInterval(() => {
        simulateMovement();
        updateOrdersList();
    }, 5000);
}

// تحديث طبقة الخريطة (ليلي/نهاري)
function updateTileLayer() {
    const isDark = document.documentElement.classList.contains('dark');
    if (tileLayer) map.removeLayer(tileLayer);

    const style = isDark ? 'dark_all' : 'light_all';
    tileLayer = L.tileLayer(`https://{s}.basemaps.cartocdn.com/${style}/{z}/{x}/{y}{r}.png`).addTo(map);
}

// رسم العناصر على الرادار
function renderRadar() {
    const filterValue = document.getElementById('status-filter').value;

    currentMarkers.forEach(m => map.removeLayer(m));
    currentPaths.forEach(p => map.removeLayer(p));
    currentMarkers = [];
    currentPaths = [];

    let count = 0;

    // رسم العملاء
    liveRequests.forEach(req => {
        if (filterValue !== 'all' && req.status !== filterValue) return;

        const icon = L.divIcon({
            className: 'custom-icon',
            html: `<div class="pulse-marker" style="background: ${getStatusColor(req.status)}"></div>`,
            iconSize: [14, 14]
        });

        const m = L.marker([req.lat, req.lng], { icon }).addTo(map)
            .bindPopup(generatePopupHTML(req));
        
        currentMarkers.push(m);
        count++;
    });

    // رسم الفنيين وخطوط السير
    liveTechs.forEach(tech => {
        const target = liveRequests.find(r => r.id === tech.targetId);
        if (!target) return;
        if (filterValue !== 'all' && target.status !== filterValue) return;

        const techIcon = L.divIcon({
            className: 'tech-marker',
            html: `<div class="bg-white dark:bg-dark-card p-1 rounded-full shadow-lg border-2 border-primary-500 scale-125">🚙</div>`,
            iconSize: [30, 30]
        });

        const tm = L.marker([tech.lat, tech.lng], { icon: techIcon }).addTo(map)
            .bindPopup(`
                <div class="p-3 text-right">
                    <p class="text-[10px] font-black text-slate-400 uppercase">فني يتحرك</p>
                    <h5 class="font-black text-sm mb-1">${target.techName}</h5>
                    <div class="flex items-center gap-2 text-[10px] font-bold">
                        <span class="bg-blue-50 dark:bg-blue-500/10 text-primary-600 p-1 rounded">⚡ ${tech.speed}</span>
                    </div>
                </div>
            `);
        
        currentMarkers.push(tm);

        const path = L.polyline([[tech.lat, tech.lng], [target.lat, target.lng]], {
            color: '#3b82f6',
            weight: 2,
            dashArray: '5, 10',
            opacity: 0.4
        }).addTo(map);
        currentPaths.push(path);
    });

    document.getElementById('active-badge').innerText = `${count} عمليات مرصودة حالياً`;
    document.getElementById('customer-count').innerText = liveRequests.length;
    document.getElementById('tech-count').innerText = liveTechs.length;
}

// توليد محتوى الـ Popup
function generatePopupHTML(req) {
    const statusText = {
        'searching': 'جاري البحث عن فني',
        'on_the_way': 'الفني في الطريق',
        'in_progress': 'قيد التنفيذ حالياً'
    }[req.status];

    return `
        <div class="text-right overflow-hidden">
            <div class="bg-primary-600 p-3 text-white">
                <p class="text-[9px] font-black opacity-80 uppercase leading-none mb-1">${req.id}</p>
                <h4 class="font-black text-sm">${req.category}</h4>
            </div>
            <div class="p-3">
                <p class="text-[10px] font-bold text-slate-500 mb-2">العميل: ${req.customer}</p>
                <div class="flex items-center gap-2">
                    <span class="w-2 h-2 rounded-full" style="background: ${getStatusColor(req.status)}"></span>
                    <span class="text-[10px] font-black">${statusText}</span>
                </div>
                ${req.techName ? `<p class="mt-2 text-[10px] font-bold text-primary-600">الفني: ${req.techName}</p>` : ''}
            </div>
        </div>
    `;
}

// تحديث قائمة الطلبات الجانبية
function updateOrdersList() {
    const list = document.getElementById('orders-list');
    list.innerHTML = liveRequests.map(req => `
        <div onclick="focusOn('${req.lat}', '${req.lng}')" class="bg-white dark:bg-slate-800/40 p-4 rounded-3xl border border-slate-100 dark:border-slate-800 cursor-pointer hover:border-primary-500 transition-all group">
            <div class="flex items-center justify-between mb-2">
                <span class="text-[9px] font-black text-slate-400">${req.id}</span>
                <span class="w-2 h-2 rounded-full" style="background: ${getStatusColor(req.status)}"></span>
            </div>
            <h5 class="font-black text-xs group-hover:text-primary-600 transition-colors">${req.category}</h5>
            <p class="text-[10px] text-slate-500 font-bold mb-3 italic">العميل: ${req.customer}</p>
            <div class="flex items-center justify-between text-[9px] font-black uppercase tracking-tighter">
                <span class="text-slate-400">${req.status.replace('_', ' ')}</span>
                <span class="text-primary-500">${req.price ? req.price + ' ج.م' : (req.distance || req.progress || '')}</span>
            </div>
        </div>
    `).join('');
}

// التركيز على موقع معين
window.focusOn = (lat, lng) => {
    map.flyTo([lat, lng], 15, { duration: 1.5 });
};

// محاكاة الحركة
function simulateMovement() {
    liveTechs.forEach(tech => {
        const target = liveRequests.find(r => r.id === tech.targetId);
        if (target) {
            tech.lat += (target.lat - tech.lat) * 0.08;
            tech.lng += (target.lng - tech.lng) * 0.08;
        }
    });

    const activities = [
        "طلب جديد مكتشف في منطقة الزمالك",
        "الفني وليد وصل لموقع العميل بنجاح",
        "تحديث موقع كابتن هاني (55 كم/س)",
        "بدء عملية صيانة تكييف - المعادي"
    ];
    const log = activities[Math.floor(Math.random() * activities.length)];
    addToFeed(log);
    renderRadar();
}

function addToFeed(msg) {
    const feed = document.getElementById('activity-feed');
    const div = document.createElement('div');
    div.className = "flex items-center gap-3 text-[10px] font-bold p-2 bg-slate-50 dark:bg-slate-800/50 rounded-xl border-r-4 border-primary-500 animate-fadeIn";
    div.innerHTML = `<span>⚡</span> <span class="opacity-80">${msg}</span>`;
    feed.prepend(div);
    if (feed.children.length > 5) feed.lastChild.remove();
}

function getStatusColor(status) {
    return {
        'searching': '#ef4444',
        'on_the_way': '#3b82f6',
        'in_progress': '#10b981'
    }[status];
}

// مستمع الفلتر
document.getElementById('status-filter').onchange = renderRadar;

window.addEventListener('themeChanged', updateTileLayer);
window.onload = initMap;