// js/community.js
import { auth, db } from './firebase-config.js';
import { collection, addDoc, onSnapshot, serverTimestamp, doc, getDoc, deleteDoc } from './firebase-sdk.js';
import { onAuthStateChanged } from './firebase-sdk.js';
import { checkAuthState, showToast, injectBottomNav, fetchCategoriesFromDB } from './shared.js';

let currentUser = null;
let currentUserData = null;
let currentPostIdForComments = null;

checkAuthState(true, null);

// ==========================================
// 1. بناء الشريط الجانبي (Sidebar) للفلاتر من Firebase
// ==========================================
const sidebar = document.getElementById('filter-sidebar');
const overlay = document.getElementById('filter-overlay');

function toggleSidebar() {
    sidebar.classList.toggle('translate-x-full');
    overlay.classList.toggle('hidden');
}

document.getElementById('open-filter-sidebar').addEventListener('click', toggleSidebar);
document.getElementById('close-filter-sidebar').addEventListener('click', toggleSidebar);
overlay.addEventListener('click', toggleSidebar);

async function renderCategoryUI() {
    const sidebarCategories = document.getElementById('sidebar-categories');
    const postCategorySelect = document.getElementById('post-category');
    
    if (!sidebarCategories || !postCategorySelect) return;

    sidebarCategories.innerHTML = '<button class="w-full text-right px-4 py-3 rounded-xl font-bold transition-colors bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 cat-filter-btn active" data-cat="all">🌍 عرض الكل</button>';
    postCategorySelect.innerHTML = '';

    // جلب التخصصات من الداتا بيز بدلاً من الملف الثابت
    const dbCategories = await fetchCategoriesFromDB();

    dbCategories.forEach(cat => {
        // إضافة الخيارات لقائمة النشر
        const option = document.createElement('option');
        option.value = cat.name;
        option.textContent = `${cat.icon} ${cat.name}`;
        postCategorySelect.appendChild(option);

        // إضافة الفلاتر
        const btn = document.createElement('button');
        btn.className = "w-full text-right px-4 py-2.5 rounded-xl font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors cat-filter-btn";
        btn.dataset.cat = cat.name;
        btn.innerHTML = `${cat.icon || '🛠️'} ${cat.name}`;
        sidebarCategories.appendChild(btn);
    });

    // تفعيل أزرار السايدبار
    document.querySelectorAll('.cat-filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.cat-filter-btn').forEach(b => {
                b.classList.remove('bg-primary-50', 'dark:bg-primary-900/20', 'text-primary-600', 'dark:text-primary-400', 'active');
                b.classList.add('text-gray-600', 'dark:text-gray-300', 'hover:bg-gray-100', 'dark:hover:bg-slate-800');
            });
            
            const target = e.currentTarget;
            target.classList.remove('text-gray-600', 'dark:text-gray-300', 'hover:bg-gray-100', 'dark:hover:bg-slate-800');
            target.classList.add('bg-primary-50', 'dark:bg-primary-900/20', 'text-primary-600', 'dark:text-primary-400', 'active');
            
            renderPosts(target.dataset.cat);
            
            if(window.innerWidth < 768) toggleSidebar();
        });
    });

    document.getElementById('reset-filters').addEventListener('click', () => {
        document.querySelector('.cat-filter-btn[data-cat="all"]').click();
    });
}

// استدعاء البناء
renderCategoryUI();

onAuthStateChanged(auth, async (user) => {
    if (user) {
        currentUser = user;
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
            currentUserData = userDoc.data();
            
            document.getElementById('add-post-btn').classList.remove('hidden');

            if (currentUserData.role === 'customer') {
                injectBottomNav('customer', 'community'); 
            } else if (currentUserData.role === 'technician') {
                injectBottomNav('technician', 'community');
            }
            
            loadPosts();
        }
    }
});

// ==========================================
// إدارة المنشورات (Posts)
// ==========================================
const postsContainer = document.getElementById('posts-container');
let allPosts = []; 

function loadPosts() {
    onSnapshot(collection(db, "posts"), (snapshot) => {
        allPosts = [];
        snapshot.forEach(doc => {
            allPosts.push({ id: doc.id, ...doc.data() });
        });
        
        allPosts.sort((a, b) => {
            const timeA = a.createdAt ? a.createdAt.toDate().getTime() : 0;
            const timeB = b.createdAt ? b.createdAt.toDate().getTime() : 0;
            return timeB - timeA;
        });

        const activeFilter = document.querySelector('.cat-filter-btn.active.bg-primary-50')?.dataset.cat || 'all';
        renderPosts(activeFilter);
    });
}

function renderPosts(filterCategory) {
    postsContainer.innerHTML = '';
    const filtered = filterCategory === 'all' ? allPosts : allPosts.filter(p => p.category === filterCategory);

    if (filtered.length === 0) {
        postsContainer.innerHTML = '<div class="text-center py-10 text-gray-500 bg-white dark:bg-dark-card rounded-2xl border border-dashed dark:border-dark-border">لا توجد طلبات حالياً في هذا القسم.</div>';
        return;
    }

    filtered.forEach(post => {
        const timeAgo = post.createdAt ? calculateTimeAgo(post.createdAt.toDate()) : 'الآن';
        const isMyPost = (post.userId === currentUser.uid) || (post.customerId === currentUser.uid); 
        const isTechPost = post.userRole === 'technician';
        
        const card = document.createElement('div');
        card.className = `bg-white dark:bg-dark-card p-5 rounded-2xl shadow-sm border ${isTechPost ? 'border-green-100 dark:border-green-900/30' : 'border-gray-100 dark:border-dark-border'}`;
        card.innerHTML = `
            <div class="flex justify-between items-start mb-3">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 ${isTechPost ? 'bg-green-100 dark:bg-green-900/50 text-green-600' : 'bg-primary-100 dark:bg-primary-900/50 text-primary-600'} rounded-full flex items-center justify-center font-bold text-lg">
                        ${post.customerName.charAt(0)}
                    </div>
                    <div>
                        <div class="flex items-center gap-2">
                            <h3 class="font-bold text-sm text-gray-900 dark:text-white">${post.customerName}</h3>
                            <span class="text-[9px] px-1.5 py-0.5 rounded font-black ${isTechPost ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}">${isTechPost ? '🛠️ فني' : '🧑‍🔧 عميل'}</span>
                        </div>
                        <p class="text-[10px] text-gray-500 mt-0.5">${timeAgo} • ${post.category}</p>
                    </div>
                </div>
                <div class="flex flex-col items-end gap-2">
                    <span class="bg-gray-100 dark:bg-slate-800 text-xs px-2 py-1 rounded font-bold">${post.category}</span>
                    ${isMyPost ? `<button onclick="deletePost('${post.id}')" class="text-red-500 hover:text-white hover:bg-red-500 bg-red-50 dark:bg-red-900/20 text-[10px] font-bold px-2 py-1 rounded transition">حذف 🗑️</button>` : ''}
                </div>
            </div>
            <p class="text-sm text-gray-700 dark:text-gray-300 mb-4 leading-relaxed">${post.description}</p>
            
            <div class="border-t dark:border-dark-border pt-3 flex justify-between items-center">
                <button onclick="openComments('${post.id}')" class="text-primary-600 dark:text-primary-400 text-sm font-bold flex items-center gap-1 hover:bg-primary-50 dark:hover:bg-primary-900/20 px-3 py-1.5 rounded-lg transition">
                    💬 التعليقات وتقديم العروض
                </button>
            </div>
        `;
        postsContainer.appendChild(card);
    });
}

window.deletePost = async (postId) => {
    if(!confirm('هل أنت متأكد من حذف هذا المنشور نهائياً؟')) return;
    try {
        await deleteDoc(doc(db, "posts", postId));
        showToast('تم حذف المنشور بنجاح', 'info');
    } catch (error) {
        showToast('حدث خطأ أثناء الحذف', 'error');
    }
};

const postModal = document.getElementById('post-modal');
document.getElementById('add-post-btn').addEventListener('click', () => postModal.classList.remove('hidden'));
document.getElementById('close-post-modal').addEventListener('click', () => postModal.classList.add('hidden'));

document.getElementById('post-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('submit-post');
    btn.disabled = true; btn.innerText = 'جاري النشر...';

    try {
        await addDoc(collection(db, "posts"), {
            userId: currentUser.uid, 
            customerId: currentUser.uid, 
            customerName: currentUserData.name,
            userRole: currentUserData.role, 
            category: document.getElementById('post-category').value,
            description: document.getElementById('post-desc').value,
            createdAt: serverTimestamp()
        });
        showToast('تم نشر المنشور بنجاح', 'success');
        postModal.classList.add('hidden');
        document.getElementById('post-form').reset();
    } catch (error) {
        showToast('حدث خطأ', 'error');
    } finally {
        btn.disabled = false; btn.innerText = 'نشر';
    }
});

// ==========================================
// نظام التعليقات
// ==========================================
const commentsModal = document.getElementById('comments-modal');
let unsubscribeComments = null;

window.openComments = (postId) => {
    currentPostIdForComments = postId;
    commentsModal.classList.remove('hidden');
    
    if (unsubscribeComments) unsubscribeComments(); 
    
    unsubscribeComments = onSnapshot(collection(db, "comments"), (snapshot) => {
        const commentsList = document.getElementById('comments-list');
        const comments = [];
        
        snapshot.forEach(doc => {
            const data = doc.data();
            if (data.postId === postId) comments.push({ id: doc.id, ...data });
        });

        comments.sort((a, b) => {
            const timeA = a.createdAt ? a.createdAt.toDate().getTime() : 0;
            const timeB = b.createdAt ? b.createdAt.toDate().getTime() : 0;
            return timeA - timeB; 
        });

        commentsList.innerHTML = '';
        if(comments.length === 0) {
            commentsList.innerHTML = '<div class="text-center text-gray-400 text-sm mt-10">كن أول من يعلق!</div>';
        }

        comments.forEach(c => {
            const isMe = c.userId === currentUser.uid;
            const isTech = c.userRole === 'technician';
            
            const div = document.createElement('div');
            div.className = `flex ${isMe ? 'justify-end' : 'justify-start'}`;
            div.innerHTML = `
                <div class="max-w-[85%] rounded-2xl px-4 py-2 ${isMe ? 'bg-primary-600 text-white rounded-br-none' : 'bg-white dark:bg-slate-800 border dark:border-dark-border rounded-bl-none'}">
                    <p class="text-[10px] font-bold ${isMe ? 'text-primary-100' : (isTech ? 'text-green-600' : 'text-gray-500')} mb-1 flex items-center gap-1">
                        ${isTech ? '🛠️' : '👤'} ${c.userName}
                    </p>
                    <p class="text-sm leading-relaxed">${c.text}</p>
                </div>
            `;
            commentsList.appendChild(div);
        });
        
        commentsList.scrollTop = commentsList.scrollHeight;
    });
};

document.getElementById('close-comments').addEventListener('click', () => {
    commentsModal.classList.add('hidden');
    if (unsubscribeComments) unsubscribeComments();
});

document.getElementById('comment-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = document.getElementById('comment-text');
    const text = input.value.trim();
    if (!text) return;

    input.value = ''; 
    
    try {
        await addDoc(collection(db, "comments"), {
            postId: currentPostIdForComments,
            userId: currentUser.uid,
            userName: currentUserData.name,
            userRole: currentUserData.role,
            text: text,
            createdAt: serverTimestamp()
        });
    } catch (error) {
        showToast('فشل إرسال التعليق', 'error');
    }
});

function calculateTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    if (seconds < 60) return "الآن";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `منذ ${minutes} دقيقة`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `منذ ${hours} ساعة`;
    const days = Math.floor(hours / 24);
    return `منذ ${days} يوم`;
}