// customer/js/checkout-rating.js
// customer/js/checkout-rating.js
import { auth, db } from '../../js/firebase-config.js';
import { doc, getDoc, updateDoc, addDoc, collection, serverTimestamp } from '../../js/firebase-sdk.js';
import { onAuthStateChanged } from '../../js/firebase-sdk.js';
import { showToast } from '../../js/shared.js';

const urlParams = new URLSearchParams(window.location.search);
const requestId = urlParams.get('requestId');
if (!requestId) window.location.href = 'dashboard.html';

let reqData = null;

onAuthStateChanged(auth, async (user) => {
    if (user) {
        // جلب الفاتورة من الطلب
        const docSnap = await getDoc(doc(db, "requests", requestId));
        if (docSnap.exists()) {
            reqData = docSnap.data();
            document.getElementById('total-cost').innerHTML = `${reqData.cost} <span class="text-xl">ج.م</span>`;
        }
    } else {
        window.location.href = '../login.html';
    }
});

document.getElementById('rating-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!reqData) return;

    const btn = document.getElementById('submit-btn');
    btn.disabled = true;
    btn.innerText = 'جاري الإرسال...';

    const stars = parseInt(document.querySelector('input[name="rate"]:checked').value);
    const text = document.getElementById('review-text').value;

    try {
        // 1. إضافة التقييم
        await addDoc(collection(db, "reviews"), {
            technicianId: reqData.technicianId,
            customerId: reqData.customerId,
            requestId: requestId,
            rating: stars,
            comment: text,
            createdAt: serverTimestamp()
        });

        // 2. تحديث حالة الطلب
        await updateDoc(doc(db, "requests", requestId), {
            status: 'paid_and_rated'
        });

        // (اختياري متقدم: يمكنك هنا جلب تقييمات الفني وحساب المتوسط وتحديث ملفه في مجموعة users)

        showToast('شكراً لتقييمك!', 'success');
        setTimeout(() => window.location.href = 'dashboard.html', 1500);

    } catch (error) {
        console.error("Error rating:", error);
        showToast('حدث خطأ', 'error');
        btn.disabled = false;
        btn.innerText = 'تأكيد وإرسال التقييم';
    }
});