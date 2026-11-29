// customer/js/finding-technician.js
// customer/js/finding-technician.js
import { auth, db } from '../../js/firebase-config.js';
import { doc, onSnapshot, updateDoc, deleteDoc } from '../../js/firebase-sdk.js';
import { onAuthStateChanged } from '../../js/firebase-sdk.js';
import { showToast } from '../../js/shared.js';

let currentUser = null;
onAuthStateChanged(auth, (user) => {
    if (user) currentUser = user;
    else window.location.href = '../login.html';
});

// استخراج رقم الطلب من الرابط
const urlParams = new URLSearchParams(window.location.search);
const requestId = urlParams.get('requestId');
if (!requestId) window.location.href = 'dashboard.html';

// الاستماع اللحظي (Real-time listener) لحالة الطلب
const requestRef = doc(db, "requests", requestId);

const unsubscribe = onSnapshot(requestRef, (docSnap) => {
    if (docSnap.exists()) {
        const req = docSnap.data();
        
        // إذا قام الفني بقبول الطلب، تتغير الحالة إلى 'accepted'
        if (req.status === 'accepted' && req.technicianId) {
            showToast('تم العثور على فني! هو الآن في الطريق إليك.', 'success');
            unsubscribe(); // إيقاف الاستماع
            
            // توجيه العميل لشاشة التتبع (المرحلة الخامسة)
            setTimeout(() => {
                window.location.href = `tracking.html?requestId=${requestId}`;
            }, 2000);
        }
    } else {
        // إذا تم حذف الطلب لأي سبب
        window.location.href = 'dashboard.html';
    }
});

// إلغاء الطلب
document.getElementById('cancel-btn').addEventListener('click', async () => {
    if (!confirm('هل أنت متأكد من إلغاء الطلب؟')) return;
    
    try {
        await deleteDoc(requestRef);
        showToast('تم إلغاء الطلب.', 'info');
        window.location.href = 'dashboard.html';
    } catch (error) {
        console.error("Error deleting request:", error);
    }
});