// customer/js/request-service.js
// customer/js/request-service.js
import { auth, db, storage } from '../../js/firebase-config.js';
import { collection, addDoc, serverTimestamp } from '../../js/firebase-sdk.js';
import { ref, uploadBytes, getDownloadURL } from '../../js/firebase-sdk.js';
import { onAuthStateChanged } from '../../js/firebase-sdk.js';
import { showToast } from '../../js/shared.js';
import { isDemo } from '../../js/app-config.js';

// Demo mode: use a fixed point in Cairo instead of asking for the real GPS position
const getPosition = (ok, err) => isDemo
    ? ok({ coords: { latitude: 30.0444, longitude: 31.2357 } })
    : navigator.geolocation.getCurrentPosition(ok, err);

let currentUser = null;
onAuthStateChanged(auth, (user) => {
    if (user) currentUser = user;
    else window.location.href = '../login.html';
});

// استخراج اسم التخصص من الرابط
const urlParams = new URLSearchParams(window.location.search);
const categoryName = urlParams.get('category');
if (!categoryName) window.location.href = 'dashboard.html';
document.getElementById('category-title').innerText = categoryName;

document.getElementById('request-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!currentUser) return;

    const submitBtn = document.getElementById('submit-request-btn');
    submitBtn.disabled = true;
    submitBtn.innerText = 'جاري تحديد الموقع...';

    // 1. جلب الموقع الجغرافي (GPS)
    if (!isDemo && !navigator.geolocation) {
        showToast('متصفحك لا يدعم تحديد الموقع.', 'error');
        submitBtn.disabled = false;
        return;
    }

    getPosition(async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        
        submitBtn.innerText = 'جاري إرسال الطلب...';
        
        try {
            const desc = document.getElementById('issue-desc').value;
            const imageFile = document.getElementById('issue-image').files[0];
            let imageUrl = null;

            // 2. رفع الصورة إن وجدت
            if (imageFile) {
                const imageRef = ref(storage, `requests/${currentUser.uid}_${Date.now()}`);
                await uploadBytes(imageRef, imageFile);
                imageUrl = await getDownloadURL(imageRef);
            }

            // 3. إنشاء الطلب في Firestore
            const docRef = await addDoc(collection(db, "requests"), {
                customerId: currentUser.uid,
                category: categoryName,
                description: desc,
                imageUrl: imageUrl,
                location: { lat: lat, lng: lng },
                status: 'searching', // حالة الانتظار
                createdAt: serverTimestamp()
            });

            // 4. توجيه العميل لشاشة "الرادار" أو الانتظار مع تمرير رقم الطلب
            window.location.href = `finding-technician.html?requestId=${docRef.id}`;

        } catch (error) {
            console.error("Error creating request:", error);
            showToast('حدث خطأ أثناء إرسال الطلب', 'error');
            submitBtn.disabled = false;
            submitBtn.innerText = 'تحديد موقعي والبحث عن فني';
        }

    }, (error) => {
        console.error("GPS Error:", error);
        showToast('يرجى السماح للتطبيق بالوصول لموقعك الجغرافي.', 'error');
        submitBtn.disabled = false;
        submitBtn.innerText = 'تحديد موقعي والبحث عن فني';
    });
});