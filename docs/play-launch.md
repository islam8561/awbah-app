# نشر «أوبة» على Google Play — الحالة والخطوات

آخر تحديث: 29 نوفمبر 2026 (بعد تعديلات المختبرين)

## ما تم
- حساب مطوّر شخصي على Play Console بحساب أوبة.
- اسم المطوّر الظاهر للناس: **Wissam**.
- الرسوم مدفوعة، ومستند الهوية مرفوع وقيد المراجعة، وطلب تصحيح الاسم في ملف الدفع مقدَّم.
- حالة التاجر: **جهة غير تجارية** (تطبيق مجاني بلا ربح).
- إثبات الوصول إلى جهاز Android: تم.

## المتبقي على الحساب
1. انتظار رسالة قبول الهوية.
2. تأكيد رقم الهاتف (يُفتح بعد قبول الهوية) — SMS أو مكالمة.

## بعد تفعيل الحساب
1. **إنشاء التطبيق**: الاسم «أوبة»، اللغة الافتراضية العربية، تطبيق (لا لعبة)، مجاني.
2. **توقيع التطبيق — مهم جدًا**: في «App integrity / App signing» اختر استخدام مفتاحنا (`awbah.jks`، الاسم المستعار `awbah`) بدل مفتاح Google، حتى يُحدَّث التطبيق فوق نسخ APK الموزّعة دون حذف. المفتاح وكلمة سره هما أهم ملفين في المشروع: احتفظ بنسخة احتياطية آمنة منهما.
3. **رفع الإصدار**: ملف `awbah.aab` من آخر build على `main` (صفحة Releases) إلى مسار **الاختبار المغلق (Closed testing)**.
4. **المختبرون**: قائمة بريد Gmail للمختبرين (14 شخصًا الآن، ويُستحسن 20 احتياطًا) ثم إرسال رابط الانضمام لهم. يجب أن ينضم كل واحد من الرابط ويثبّت من Google Play ويبقى مشتركًا ويستخدم التطبيق **14 يومًا متصلة**.
5. بعد 14 يومًا: «التقدّم بطلب الوصول إلى الإصدار العلني» والإجابة عن أسئلة الاختبار، ثم مراجعة (يومان إلى 7 أيام).

## بيانات صفحة المتجر

**صور المتجر (في `docs/store/`):** الأيقونة `icon-512.png` (512×512) — الصورة المميزة `feature-1024x500.png` — 7 لقطات هاتف 1080×1920 (`screenshot-1` … `screenshot-7`).

**تنبيه سياسة المدفوعات:** لا نضع داخل التطبيق أرقام دفع أو روابط تبرّع للمطوّر (فودافون كاش، إنستاباي، PayPal…)، لأن سياسة Google Play تمنع توجيه المستخدم لوسيلة دفع خارج نظام جوجل إلا للجمعيات الخيرية المعفاة. زر «ادعم المطوّر» حاليًا: الدعاء والنشر والتقييم. والبديل المسموح: منتج «تبرّع» عبر Google Play Billing (يحتاج حساب تاجر).

**رابط سياسة الخصوصية:** https://islam8561.github.io/awbah-app/privacy.html

**الفئة:** أسلوب الحياة (Lifestyle) — **البريد:** awbah.notes@gmail.com

### العربية
- **الاسم (30 حرفًا كحد أقصى):** أوبة: قرآن وأذكار ومواقيت الصلاة
- **الوصف المختصر (80 حرفًا):** مصحف وأذكار ومواقيت الصلاة ومحاسبة النفس في تطبيق واحد بسيط بلا إعلانات
- **الوصف الكامل:**

«أوبة» رفيقك اليومي في طريق العودة إلى الله، بسيط وواضح وبلا إعلانات.

📖 المصحف الشريف
• مصحف المدينة النبوية بخط عثمان طه، صفحة بصفحة كما في المطبوع.
• تكبير خط المصحف بزرّي + و −، وتصفّح بالصفحات أو بالتمرير للأسفل، وتمرير تلقائي.
• التفسير الميسر بالضغط المطوّل على أي آية.
• ختمات متعددة بأسمائك: لكل ختمة موضعها ومدتها، ووردك اليومي محسوب لتختم في موعدك.

📿 الأذكار والسبحة
• أذكار الصباح والمساء والنوم والاستيقاظ وبعد الصلاة من «حصن المسلم»، بعدّاد لكل ذكر.
• «استمع وردّد»: يقرأ لك الذكر بصوت مسجَّل ثم يقف لتردّده، ويعدّ لك تلقائيًا — لمن لا يقرأ أو يحب الاستماع.
• سبحة إلكترونية بأهداف يومية، وعدّاد دائم لمجموع أذكارك منذ بدأت.
• الرقية الشرعية ومكتبة حصن المسلم كاملة.

🕌 الصلاة
• مواقيت الصلاة حسب موقعك الدقيق وطريقة الحساب المعتمدة في بلدك، مع الأذان والإقامة.
• تنبيه صوتي قبل الصلاة، وإشعار ثابت بالصلاة القادمة، واتجاه القبلة.

🔔 تذكيرات تلقائية في وقتها
أذكار الصباح والمساء، والصلاة على النبي ﷺ، وسورة الكهف وساعة الإجابة يوم الجمعة، وصيام الاثنين والخميس والأيام البيض، ومواسم الطاعات: رمضان، والعشر الأواخر، والست من شوال، وعشر ذي الحجة، وعرفة، وعاشوراء. ويمكنك إيقاف أي تذكير من الإعدادات.

🌱 محاسبة النفس ومتابعتي
• محاسبة يومية للصلوات والسنن والورد، بأسلوب لطيف يشجّعك دون لوم.
• ركن المرأة: أحاديث صحيحة في شؤون المرأة، وتسجيل خاص لأيامها يبقى سرًّا على جهازها.
• رمضان، والامتنان، والمفكرة، وتذكير تجديد الاشتراكات.

بياناتك على جهازك، والمزامنة مع حساب Google اختيارية. لا إعلانات ولا تتبّع.

التطبيق صدقة جارية؛ نسألكم الدعاء لمن كان سببًا فيه.

### English
- **Title:** Awbah: Quran, Adhkar & Prayer
- **Short description:** Quran, adhkar, prayer times and daily self-review in one simple app. No ads.
- **Full description:**

Awbah is a simple, ad-free daily companion on the way back to Allah.

📖 The Holy Quran
• The Madinah Mushaf (Uthman Taha script), page by page exactly as printed.
• Bigger mushaf text with + and − buttons, page-turning or continuous scroll, and auto-scroll.
• Tafsir al-Muyassar with a long press on any verse.
• Several named khatmas, each with its own place and optional deadline, with your daily portion worked out.

📿 Adhkar & tasbeeh
• Morning, evening, sleep, waking and after-prayer adhkar from Hisn al-Muslim, with a counter for each.
• "Listen & repeat": plays each dhikr in a recorded voice, pauses for you to repeat it and counts for you — for those who cannot read or prefer to listen.
• Digital tasbeeh with daily goals and a lifetime total of your adhkar.
• Ruqyah and the full Hisn al-Muslim library.

🕌 Prayer
• Prayer times for your exact location using your country's calculation method, with adhan and iqama.
• Spoken reminder before each prayer, a persistent next-prayer notification and the qibla.

🔔 Automatic reminders on time
Morning and evening adhkar, salawat upon the Prophet ﷺ, Surat al-Kahf and the hour of response on Friday, Monday/Thursday and white-days fasting, and the seasons: Ramadan, the last ten nights, six days of Shawwal, the ten days of Dhul-Hijjah, Arafah and Ashura. Any reminder can be switched off in Settings.

🌱 Self-review & more
• Daily muhasaba of prayers, sunan and wird, with gentle, blame-free tracking.
• Women's corner: authentic hadiths on women's matters and a private cycle log kept on the device.
• Ramadan, gratitude, notes and subscription renewal reminders.

Your data stays on your device; Google sync is optional. No ads, no tracking.

## إجابات «أمان البيانات» (Data safety)
- هل يجمع التطبيق بيانات أو يشاركها؟ **نعم يجمع (عند المزامنة فقط)، ولا يشارك.**
- البيانات المرفوعة مشفّرة أثناء النقل: **نعم** (Firebase عبر HTTPS).
- يمكن للمستخدم طلب حذف بياناته: **نعم** (من داخل التطبيق + البريد).
- الأنواع: البريد الإلكتروني ومعرّف المستخدم (إدارة الحساب) — الموقع التقريبي والدقيق (وظائف التطبيق، اختياري — يُرسل مقرَّبًا إلى OpenStreetMap/BigDataCloud لمعرفة اسم المكان فقط، كمقدّم خدمة) — محتوى من إنشاء المستخدم/معلومات أخرى (وظائف التطبيق) — الصحة: سجلّ ركن المرأة (وظائف التطبيق، اختياري).
- لا إعلانات، لا تحليلات، لا مشاركة مع أطراف ثالثة.

## تصنيف المحتوى
استبيان IARC: لا عنف ولا محتوى جنسي ولا مقامرة ولا تواصل بين المستخدمين ولا مشتريات → المتوقع «3+ / للجميع».

## الجمهور المستهدف
18+ (ليس «مصممًا للأطفال») حتى لا تنطبق سياسة تطبيقات الأطفال والعائلات.
