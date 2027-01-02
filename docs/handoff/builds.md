# كل بناء من أنهي كوميت

> سجل حتى ٢ يناير ٢٠٢٧. الرقم هو رقم تشغيل `build-apk.yml`. مدة الاحتفاظ المعتادة بالحزمة خمسة أيام. تبقى هوية الكود ونتائج التنفيذ في [سجل التشغيل](runs-187-189.json). البصمة تخصّ الأرشيف المضغوط كاملًا.

## ٢٠٢ = تجربة 1.1.1 (الأحدث، بديل ٢٠١)

- [تشغيل ٢٠٢](https://github.com/islam8561/awbah-app/actions/runs/53254519620) على `test/r8` من [`d540a69`](https://github.com/islam8561/awbah-app/commit/d540a69)، ٢ يناير ٢٠٢٧، بإذن إسلام («ابن النسخة»). فيها عن ٢٠١: المصحف بالشاشة كلها (`570da13`)، و«إبقاء الشاشة مضاءة» للأذكار (`23e30a5`).
- الملفان اتراجعوا بـ`tools/verify-build.sh`: `versionCode 202` · `versionName 1.1.1-202` · `targetSdk 36` · بصمة مفتاحنا مطابقة · الأربع معالجات · نفس أذونات ٢٠١ · صفحة التطبيق = `www/index.html` بالحرف.
- `awbah.aab` 113129978 بايت، SHA-256 `d74c871e04f40469b2a0addec4368c2c4182d1dc4730cd2f5126b4a6ed167d1e` · `awbah.apk` 112638304 بايت، SHA-256 `84c65dc954d99840838d652ba58ea39c8f174d4b7e0276f0c7012feced13ec40`.
- [الـ٩ فحوص على نفس الكوميت](https://github.com/islam8561/awbah-app/actions/runs/53253728215) نجحوا قبل البناء. ١٢ هاتف وهمي نجحوا على الملف نفسه ([٦ حالات موت الصفحة](https://github.com/islam8561/awbah-app/actions/runs/53255002224)، و[أندرويد ١١ لـ١٦ كامل](https://github.com/islam8561/awbah-app/actions/runs/53256809851)). في أول تشغيل ٣ منهم فشلوا في لون الشريط في المصحف بس: رسالة أندرويد «Viewing full screen» كانت فوق التطبيق والفحص قاس لونها. الفحص بقى يوافق عليها زي المستخدم، والملف ما اتغيّرش.
- **لسه على هاتف حقيقي:** [القايمة في تقرير 1.1.1، قسم ٤](release-1.1.1.md).

## ٢٠١ = تجربة 1.1.1 (بديلها ٢٠٢)

- [تشغيل ٢٠١](https://github.com/islam8561/awbah-app/actions/runs/53144084819) على `test/r8` من [`f7b25bb`](https://github.com/islam8561/awbah-app/commit/f7b25bb)، بإذن إسلام («ابنِ نسخة ٢٠١»). فيها عن ٢٠٠: شاشة الرجوع الزرقاء، وتنبيه الاشتراكات، والمصحف كامل، والحصاد، ومراجعة الكلام والأسهم، وإصلاحات مكوّن العرض القديم الأربعة.
- الملفان اتراجعوا: `versionCode 201` · `versionName 1.1.1-201` · `targetSdk 36` · بصمة مفتاحنا مطابقة · الأربع معالجات · نفس أذونات ٢٠٠ · صفحة التطبيق = `www/index.html` بالحرف · `PageClock` و`bridge83` جوّه الملفين.
- `awbah.aab` 113127258 بايت، SHA-256 `e390d0140a30c00b12a88d5cacc3f054f76ff7f85e3bbd59e151111160f7abd1` · `awbah.apk` 112636356 بايت، SHA-256 `d242b2b8b239a280ce29b1400556f03ac79b7b70b2af22b0a7f3cd70558b8d62`.
- [الـ٩ فحوص على نفس الكوميت](https://github.com/islam8561/awbah-app/actions/runs/53142114715) نجحوا قبل البناء، و[١٢ هاتف وهمي](https://github.com/islam8561/awbah-app/actions/runs/53177698129) بعده على الملف نفسه نجحوا كلهم: أندرويد ١١ لـ١٦ كامل، وموت عملية العرض على ١٠ و١١ و١٢ و١٣ و١٤ و١٦.
- **لسه على هاتف حقيقي:** الرجوع للتطبيق من غير شاشة زرقاء (الهواتف الوهمية ما بتقيسش اللحظة دي).

## ٢٠٠ = تجربة 1.1.1 (بديلها ٢٠١)

- [تشغيل ٢٠٠](https://github.com/islam8561/awbah-app/actions/runs/53055871071) على `test/r8` من [`5825de7`](https://github.com/islam8561/awbah-app/commit/5825de7)، ٣١ ديسمبر ٢٠٢٦، بإذن إسلام («ابنِ نسخة ٢٠٠»). = ١٩٩ + إصلاح واحد: موت عملية عرض الصفحة ما بقاش يقفل التطبيق ولا الأذان (`566e738`).
- الملفان اتراجعوا: `versionCode 200` · `versionName 1.1.1-200` · `targetSdk 36` · بصمة مفتاحنا مطابقة · الأربع معالجات · `proguard.map` ورموز المكتبات جوّه الـAAB · نفس أذونات ١٩٩ · صفحة التطبيق = `www/index.html` بالحرف · الإصلاح موجود في كود الملفين.
- `awbah.aab` 112892833 بايت، SHA-256 `af5e513fa1bbf3e804a495646f8b6530f31eeec2dbd0bc3e7c0d9a6581d66edb` · `awbah.apk` 112402657 بايت، SHA-256 `c25470ffbb59963dc26c8c912ced53a820e5682bd0dc32a07b61a22e7955c7b5`.
- [الـ٩ فحوص على نفس الكوميت](https://github.com/islam8561/awbah-app/actions/runs/53050876772) نجحوا قبل البناء. [٨ هواتف وهمية](https://github.com/islam8561/awbah-app/actions/runs/53056344993) بعده: الـ٥ الكاملة نجحت كلها، وفاضل حالة نادرة على أندرويد ١١ القديم ([النتيجة](reviews.md)).
- اتبعتت لإسلام للاختبار الداخلي في Play، ولسه ما اتجرّبتش على هاتف حقيقي.

## ١٩٩ = تجربة 1.1.1 (بديلها ٢٠٠، ما اتبعتتش)

- [تشغيل ١٩٩](https://github.com/islam8561/awbah-app/actions/runs/53041889528) على `test/r8` من [`e1aa947`](https://github.com/islam8561/awbah-app/commit/e1aa947)، ٣١ ديسمبر ٢٠٢٦، بإذن إسلام. فيها عن ١٩٨: المكتبة بشكل جديد، وكتابين التفسير (ملفاتهم اتنشرت على `main` في [`9af993b`](https://github.com/islam8561/awbah-app/commit/9af993b) بإذنه).
- الملفان اتراجعوا: `versionCode 199` · `versionName 1.1.1-199` · `targetSdk 36` · بصمة مفتاحنا مطابقة · الأربع معالجات · نفس أذونات ١٩٨ · صفحة التطبيق = `www/index.html` بالحرف.
- `awbah.aab` 112891856 بايت، SHA-256 `34b03da872efcd249fb8948cc7bb6c6250b2f61bc95da3b79a12258a87588273` · `awbah.apk` 112402113 بايت، SHA-256 `ba550d4e6d1c92f85178bf775877e7140b11843d432a38e0c10abe4cbc533e43`.
- الـ٩ فحوص على نفس الكوميت نجحوا قبل البناء، و[الهواتف الوهمية](reviews.md) بعده.
- **ما اتبعتتش لإسلام:** فيها (زي 1.1.0) إن موت عملية عرض الصفحة بيقفل التطبيق والأذان. اتصلّح في ٢٠٠.

## ١٩٨ = تجربة 1.1.1 (بديلها ١٩٩)

- [تشغيل ١٩٨](https://github.com/islam8561/awbah-app/actions/runs/52893920504) على `test/r8` من [`3916353`](https://github.com/islam8561/awbah-app/commit/3916353)، ٣١ ديسمبر ٢٠٢٦، بإذن إسلام. فيها عن ١٩٧: رمضان («يومك في رمضان»، توزيع الختمة، العشر الأواخر، الحصاد)، وتصليح عنوان الصفحة فوق الساعة، وتصليح `rec`. الكتابين الجداد اتنشروا على `main` ([`6d28a2c`](https://github.com/islam8561/awbah-app/commit/6d28a2c)) ٣١ ديسمبر بإذن إسلام.
- الملفان اتراجعوا: `versionCode 198` · `versionName 1.1.1-198` · `targetSdk 36` · بصمة مفتاحنا مطابقة · الأربع معالجات ورموزها · `proguard.map` و`r8.json` جوّه الـAAB · نفس أذونات ١٩٧ · صفحة التطبيق = `www/index.html` بالحرف.
- `awbah.aab` 112884608 بايت، SHA-256 `e05a1eb051ece7d1f90fe9a3b051d0b8c541f1a61ca7123fe26fb602dfdd9e81` · `awbah.apk` 112394861 بايت، SHA-256 `827c920875e89b7d0267fb9663a653b1d8e5620e7669420fa62e410eaa63e23d`.
- [فحوص نفس الكوميت](https://github.com/islam8561/awbah-app/actions/runs/52861465100): الـ٩ نجحوا قبل البناء.
- **٥ هواتف وهمية:** نجحت، وتفاصيلها في [`reviews.md`](reviews.md). اتبعتت لإسلام ٣١ ديسمبر للاختبار الداخلي في Play، ولسه ما اتجرّبتش على هاتف حقيقي.

## ١٩٧ = تجربة 1.1.1 (بديلها ١٩٨) — ⛔ ما تترفعش

- **عيب جديد دخل فيها:** عنوان الصفحة بيطلع فوق الساعة على WebView أقدم من ١٤٠ لما لون الشريط يتغيّر (الليل مثلًا)، لحد ما الهاتف يتلفّ. اتشاف على أندرويد ١٦ الوهمي بالصورة ([تشغيل ١](https://github.com/islam8561/awbah-app/actions/runs/52836508145) · [بالصور](https://github.com/islam8561/awbah-app/actions/runs/52841319600)). السبب: `DecorView` بيصفّر الـpadding مع كل `setBackground`، و`fillBars` (١٩٧) بتنده عليها. اتصلّح في الكود بعدها، ومحتاج بناء جديد.
- **واتصلّح معاه (قديم، مش من ١٩٧):** لو سجلات localStorage ضاعت (المساحة ممتلئة وقت تبديل الحساب) والتطبيق اتقفل قبل ما يقرا نسخة IndexedDB، كان بيفتح بالتذكيرات الجاهزة بس. اتكشف من فشل `switch.js` في [الفحص ده](https://github.com/islam8561/awbah-app/actions/runs/52842942564)، والإصلاح `rec` في `makeLocalDB`، وتجربته الدايمة في `tools/sync/switch.js`.

- [تشغيل ١٩٧](https://github.com/islam8561/awbah-app/actions/runs/52826686595) على `test/r8` من [`dcd709b`](https://github.com/islam8561/awbah-app/commit/dcd709b)، ٣٠ ديسمبر ٢٠٢٦، بإذن إسلام. الفرق الوحيد عن ١٩٦: لون شريط الساعة على النافذة نفسها (`fillBars`). للاختبار الداخلي في Play، ومن غير release على GitHub. (المحاولة الأولى وقفت في طابور GitHub، عطل عندهم.)
- الملفان اتراجعوا: `versionCode 197` · `versionName 1.1.1-197` · `targetSdk 36` · بصمة مفتاحنا مطابقة · الأربع معالجات (ومنهم x86) ورموزها · `proguard.map` و`r8.json` جوّه الـAAB · نفس أذونات ١٩٦ · صفحة التطبيق = `www/index.html` بالحرف.
- `awbah.aab` 112877109 بايت، SHA-256 `23ea17f86dd55b652b538d8e36f7cecc0e8027e7697419a6fb378b94ffd3880a` · `awbah.apk` 112387453 بايت، SHA-256 `abf98a8149a51ebc0cae54b5308a810895e94c1a76da43fa3bccf0b01a3c1704`.
- [فحوص نفس الكوميت](https://github.com/islam8561/awbah-app/actions/runs/52757158326): الـ٩ نجحوا قبل البناء.

## ١٩٦ = تجربة 1.1.1 (بديلها ١٩٧)

- [تشغيل ١٩٦](https://github.com/islam8561/awbah-app/actions/runs/52753017209) على `test/r8` من [`45f1783`](https://github.com/islam8561/awbah-app/commit/45f1783)، ٣٠ ديسمبر ٢٠٢٦، بإذن إسلام. فيها فوق ١٩٥: لون شريط الساعة على WebView أقدم من ١٤٠، والهاتف القديم (أندرويد ١١ و١٠ من غير تحديث مكوّن العرض)، ورسالة كلمتي المرور. للاختبار الداخلي في Play، ومن غير release على GitHub.
- الملفان اتراجعوا: `versionCode 196` · `versionName 1.1.1-196` · `targetSdk 36` · بصمة مفتاحنا مطابقة · الأربع معالجات ورموزها · نفس أذونات ١٩٥ · صفحة التطبيق جوّاهم = `www/index.html` بالحرف، والملفات الزيادة `vendor/pdfjs/old` بس.
- `awbah.aab` 112876772 بايت، SHA-256 `011dbe3f67058d60c1c50dea72ece7e2c4bd4f95b41afee14dbfd83b626e3f4f` · `awbah.apk` 112387221 بايت، SHA-256 `c0ec1806765e7955d8d8b8057234a60dc26189b3288402d4347bd16c3a267a9b`.
- [فحوص نفس الكوميت](https://github.com/islam8561/awbah-app/actions/runs/52750503327): الـ٩ نجحوا قبل البناء.
- **ما تترفعش:** على [٥ هواتف وهمية](https://github.com/islam8561/awbah-app/actions/runs/52753786625) ٣٤ من ٣٦ نجحوا على كل هاتف (منهم المصحف والكتاب على أندرويد ١١)، بس شريط الساعة فضل أبيض. الإصلاح الصح بعدها، ومحتاج بناء جديد.

## ١٩٥ = تجربة 1.1.1 (اتلغت قبل الرفع، بديلها ١٩٦)

- [تشغيل ١٩٥](https://github.com/islam8561/awbah-app/actions/runs/52682829978) على `test/r8` من [`1a04d20`](https://github.com/islam8561/awbah-app/commit/1a04d20c067934cc9d41034c3f0b680e3c78985e)، ٣٠ ديسمبر ٢٠٢٦، بعد مراجعة ما قبل الرفع. للاختبار الداخلي في Play، ومن غير release على GitHub.
- الملفان اتراجعوا: `versionCode 195` · `versionName 1.1.1-195` · `targetSdk 36` · بصمة مفتاحنا مطابقة · الأربع معالجات ورموزها · نفس أذونات ونفس كود Java بتاع ١٩٤ · صفحة التطبيق جوّاهم = `www/index.html` بالحرف.
- `awbah.aab` 112433258 بايت، SHA-256 `4e721df06b41a6025d3c58875b4f57d7e7dd112e94c4c8406973785cede57dfd` · `awbah.apk` 111944240 بايت، SHA-256 `16520561a66e0d80db924727eb5de843491d66629b66eb9dd6a4c5a360befca1`.
- [فحوص نفس الكوميت](https://github.com/islam8561/awbah-app/actions/runs/52681944463): الـ٨ نجحوا قبل البناء. **لم يُجرّب على هاتف.**

## ١٩٤ = تجربة 1.1.1 (**ما تترفعش**: اتلغت في مراجعة ما قبل الرفع)

- **العيب:** في «سمّعني» الحر، بعد «أوقف الاستماع» زرار «تابع» كان بيشغّل الميكروفون من غير ما المستخدم يطلب. اتصلّح في `hrFree(…,go=0)`، وتجربته في `tools/use/hear-direct.js`.

- [تشغيل ١٩٤](https://github.com/islam8561/awbah-app/actions/runs/52678172618) على `test/r8` من [`bcf9127`](https://github.com/islam8561/awbah-app/commit/bcf9127bca7dde2bacc6e80c448af373508dd518)، ٣٠ ديسمبر ٢٠٢٦، بإذن إسلام («وبعدها ابني النسخة ال 1.1.1»). للاختبار الداخلي في Play، ومن غير release على GitHub.
- الملفان اتراجعوا: `versionCode 194` · `versionName 1.1.1-194` · `targetSdk 36` · بصمة مفتاحنا مطابقة · الأربع معالجات ورموزها موجودة · صفحة التطبيق جوّاهم = `www/index.html` بالحرف.
- `awbah.aab` 112433117 بايت، SHA-256 `c2e571f6b90feaf197ab5d4d526f62cbea61cb89b665ece2591bb4a379a4ec95` · `awbah.apk` 111944088 بايت، SHA-256 `412fe7c7506e83152cb6817ca7310b3f63ab201b2ebdc76db114a257a5db1368`.
- [فحوص نفس كود التطبيق](https://github.com/islam8561/awbah-app/actions/runs/52644586266) (`05a7a10`، والفرق ملفات حالة بس): الـ٨ نجحوا. **لم يُجرّب على هاتف.**

## ١٩٣ = الإصدار الرسمي 1.1.0

- [تشغيل ١٩٣](https://github.com/islam8561/awbah-app/actions/runs/52453422593) على `main` من [`c8242ba`](https://github.com/islam8561/awbah-app/commit/c8242ba6fa70dff380dd30581bc5a56cbb69f440)، ٢٩ ديسمبر ٢٠٢٦، بإذن إسلام. [النشر على GitHub](https://github.com/islam8561/awbah-app/releases/tag/build-193): آخر APK للناس.
- الملفان المنشوران نزلوا واتراجعوا: `versionCode 193` · `versionName 1.1.0` · `targetSdk 36` · بصمة مفتاحنا مطابقة للاتنين · صفحة التطبيق جوّاهم = `www/index.html` بالحرف.
- `awbah.aab` 101039025 بايت، SHA-256 `996cae7319cbfd0cd896684638960b20db2cd8f90726a15e428ee2a579b1884a` · `awbah.apk` 100669788 بايت، SHA-256 `0456d8e00c5a9ed5038fd0b99ce37fa3ced508634886549485828ddf27e86ded`.
- [فحوص نفس الكوميت](https://github.com/islam8561/awbah-app/actions/runs/52452413932): الـ٨ نجحوا. **لم يُجرّب على هاتف.**

## ١٩٢

- [تشغيل ١٩٢](https://github.com/islam8561/awbah-app/actions/runs/52239628171) على `test/r8` من [`f52a81c`](https://github.com/islam8561/awbah-app/commit/f52a81ccd92404208e6045286d570d263d555e4e)، ٢٨ ديسمبر ٢٠٢٦، بإذن إسلام («غيّر الرقم وابنِ ١٩٢»).
- `versionCode 192` · `versionName 1.1-192` (أول نسخة بالرقم الظاهر الجديد) · [حزمة awbah](https://github.com/islam8561/awbah-app/actions/runs/52239628171/artifacts/18027671641) رقم `18027671641`، 199851851 بايت (التطبيق وحزمة المتجر). تنتهي `2027-01-02T06:31:40Z` بالتوقيت العالمي. بصمة المفتاح اتأكدت في خطوة البناء، وخطوة النشر اتخطّت.
- [فحوص نفس الكوميت](https://github.com/islam8561/awbah-app/actions/runs/52238667105): الـ٨ نجحوا. **لم يُجرّب على هاتف.**

## ١٩١

- نسخة اختبار على `test/r8` من [`bf597634b7b05b259479b2371934cec53fd1dbc2`](https://github.com/islam8561/awbah-app/commit/bf597634b7b05b259479b2371934cec53fd1dbc2). [البناء](https://github.com/islam8561/awbah-app/actions/runs/52223938098) · [الفحوص](https://github.com/islam8561/awbah-app/actions/runs/52185428671) · [المراجعات](reviews.md).
- `versionCode 191` · `versionName 1.0.191` · [حزمة awbah](https://github.com/islam8561/awbah-app/actions/runs/52223938098/artifacts/18020654633) رقم `18020654633`، 199855485 بايت (التطبيق وحزمة المتجر). تنتهي `2027-01-02T04:28:01Z` بالتوقيت العالمي. خطوة البناء نفسها اتأكدت إن المفتاح مفتاح أوبة، وتخطّى التشغيل خطوة النشر.
- الملف ما اتنزّلش واتفتح من الجلسة (شبكتها بتقفل مكان التخزين). اللي اتفحص من جوه هو بناء محلي من نفس الكود: الـAPK حوالي ٩٢ ميجا، والإذن الجديد الوحيد `RECORD_AUDIO`.
- بصمة الأرشيف من GitHub `sha256:bac3d193fabd6cf6c9855cd9a2820d465f9b87517ac8a02da52fc79e71a0c4e0`.

## ١٩٠

- نسخة اختبار على `test/r8` من [`36b5f2d30c50162399c30f68ee06ac17a52a449e`](https://github.com/islam8561/awbah-app/commit/36b5f2d30c50162399c30f68ee06ac17a52a449e). [البناء](https://github.com/islam8561/awbah-app/actions/runs/52138936990) · [الفحوص](https://github.com/islam8561/awbah-app/actions/runs/52138065264) · [المراجعات](reviews.md).
- `versionCode 190` · `versionName 1.0.190` · [حزمة awbah](https://github.com/islam8561/awbah-app/actions/runs/52138936990/artifacts/17987228217) رقم `17987228217`، 141182629 بايت. تنتهي `2027-01-01T16:41:17Z` بالتوقيت العالمي. الـAPK ٧١ ميجا، بمفتاح الإصدار، و`index.html` جواه مطابق للكوميت.
- بصمة الأرشيف من GitHub `sha256:a6ab87a475a500416a34e57705af053a7ea6fa75a9b72d1a96614e2e7c146854`.

## ١٨٩

- نسخة اختبار على `test/r8` من [`e285f127a8e44e5ec122b49bab4c1ff6cc7261a1`](https://github.com/islam8561/awbah-app/commit/e285f127a8e44e5ec122b49bab4c1ff6cc7261a1). [البناء](https://github.com/islam8561/awbah-app/actions/runs/52019697238) · [الفحوص](https://github.com/islam8561/awbah-app/actions/runs/52018179615) · [أدلة الدفعة](evidence-189.md).
- `versionCode 189` · `versionName 1.0.189` · [حزمة awbah](https://github.com/islam8561/awbah-app/actions/runs/52019697238/artifacts/17939128573) رقم `17939128573`، 133519271 بايت. تنتهي `2026-12-31T22:44:08Z` بالتوقيت العالمي. التطبيق وحزمة المتجر داخل الأرشيف. تخطّى التشغيل خطوة النشر.
- بصمة الأرشيف من GitHub `sha256:eda711e40fe67b685db05795619decf5860c06e49c0d7dc965870f6770c12b45`.

## ١٨٨

- نسخة اختبار على `test/r8` من [`e1e226ae8e2d831b534a9c9c2894089c54143a9a`](https://github.com/islam8561/awbah-app/commit/e1e226ae8e2d831b534a9c9c2894089c54143a9a). [البناء](https://github.com/islam8561/awbah-app/actions/runs/52009602992) · [الفحوص](https://github.com/islam8561/awbah-app/actions/runs/52009593186) · [أدلة الدفعة](evidence-189.md).
- `versionCode 188` · `versionName 1.0.188` · [حزمة awbah](https://github.com/islam8561/awbah-app/actions/runs/52009602992/artifacts/17936141112) رقم `17936141112`، 133515009 بايت. تنتهي `2026-12-31T21:17:34Z` بالتوقيت العالمي. التطبيق وحزمة المتجر داخل الأرشيف. تخطّى التشغيل خطوة النشر.
- بصمة الأرشيف من GitHub `sha256:38e102a08e4c09374d9cd88d1dce51080291acfa3cb6c67c5c5bcf31a35d3545`.

## ١٨٧
- نسخة اختبار من `9b030b447bda2aa11285334ca0d98cd878fd77a2` على `test/r8`، [البناء](https://github.com/islam8561/awbah-app/actions/runs/51765743417) و[الفحوص](https://github.com/islam8561/awbah-app/actions/runs/51764893900).
- `versionCode 187` · `versionName 1.0.187` · [حزمة awbah](https://github.com/islam8561/awbah-app/actions/runs/51765743417/artifacts/17840866727) (APK وAAB) رقم 17840866727، 133494398 بايت. تنتهي 2026-12-30 09:52 UTC.
- بصمة الحزمة من GitHub `sha256:65088298eb6b46410f89c74ae5a2fce35e84f918f4cc3b528d4914e6ceec17cc`.

## ١٨٦
- نسخة اختبار من `7451c434618aa54411d4e983e796eb27022921ac` على `test/r8`، [البناء](https://github.com/islam8561/awbah-app/actions/runs/51621873426) و[الفحوص](https://github.com/islam8561/awbah-app/actions/runs/51620801552).
- `versionCode 186` · `versionName 1.0.186` · [حزمة awbah](https://github.com/islam8561/awbah-app/actions/runs/51621873426/artifacts/17782233741) (APK وAAB) رقم 17782233741، 133478446 بايت. تنتهي 2026-12-29 16:13 UTC.
- بصمة الحزمة من GitHub: `sha256:704143dbde8eac65b7111e65515197ec3c2cfd27669ee6d8140919e315bd7a5d`.

## ١٨٥
| | |
|---|---|
| الكوميت | `e0b869f3a6bfb0631353b892493fc4586a868e8a` على `test/r8` |
| التشغيل | [51460157458](https://github.com/islam8561/awbah-app/actions/runs/51460157458)، ٢٣ ديسمبر ٢٠٢٦، ٢٣:٠٧–٢٣:١١ UTC، نجح |
| الملف | «awbah»، رقم 17716087748، 133,477,880 بايت، بيتمسح 2026-12-28 23:11 UTC |
| بصمة الـzip (SHA-256) | `a7c861c7a8f8509bc2af52bd1a63021c4309f23d141af38e6f1b9dfb60c78823` |
| بصمة `awbah.apk` | `b12a7720bac3dce95095d0e7e8bc53aaba891baf2b53587d66071377ed6929cb` (67,352,155 بايت) |
| بصمة `awbah.aab` | `869592379f81e4ecf75f7371d88ce88efa1f1fff48a4c45ef9e47ab50a3168c7` (67,686,862 بايت) |
| الأرقام | `versionCode 185` · `versionName 1.0.185` · أندرويد ٧ (API 24) وأحدث · target 36 |
| التوقيع | `CN=Awbah, O=Awbah, C=EG`، SHA-1 `21:09:ED:C4:B3:99:95:FD:E4:39:31:E8:29:6C:7C:D6:F5:7A:62:E6` |

لو حد بعت لك ملف وقال إنه ١٨٥، قارن البصمة. بناء جديد من نفس الكوميت هيطلع ببصمة ورقم مختلفين.

## من ١٦١
| النسخة | الكوميت | الفرع | التاريخ | التشغيل | ملاحظة |
|---|---|---|---|---|---|
| 186 | [`7451c43`](https://github.com/islam8561/awbah-app/commit/7451c434618aa54411d4e983e796eb27022921ac) | test/r8 | 2026-12-24 | [51621873426](https://github.com/islam8561/awbah-app/actions/runs/51621873426) | تحديث الودجت عند الإضافة |
| 185 | [`e0b869f`](https://github.com/islam8561/awbah-app/commit/e0b869f) | `test/r8` | ٢٣ ديسمبر | [51460157458](https://github.com/islam8561/awbah-app/actions/runs/51460157458) | ١٨٤ + ١٥ تصليح |
| 184 | [`e52a457`](https://github.com/islam8561/awbah-app/commit/e52a457) | `test/r8` | ٢٣ ديسمبر | [51430680732](https://github.com/islam8561/awbah-app/actions/runs/51430680732) | قراية التطبيق كله، الودجت، الألوان، تقرير الجاهزية |
| 183 | [`f67543d`](https://github.com/islam8561/awbah-app/commit/f67543d) | `test/r8` | ٢٢ ديسمبر | [51052817804](https://github.com/islam8561/awbah-app/actions/runs/51052817804) | يوم تغيير التوقيت، الصوت والمكالمات، الورد |
| 182 | [`43b6258`](https://github.com/islam8561/awbah-app/commit/43b6258) | `test/r8` | ٢٢ ديسمبر | [51040795901](https://github.com/islam8561/awbah-app/actions/runs/51040795901) | مراجعة «مرتين تلاتة أربعة»، قواعد الورد الجديدة |
| 181 | [`57ced48`](https://github.com/islam8561/awbah-app/commit/57ced48) | `test/r8` | ٢١ ديسمبر | [50907836367](https://github.com/islam8561/awbah-app/actions/runs/50907836367) | الهوية البصرية |
| 180 | [`0d88db4`](https://github.com/islam8561/awbah-app/commit/0d88db4) | `test/r8` | ٢١ ديسمبر | [50736162598](https://github.com/islam8561/awbah-app/actions/runs/50736162598) | المشاركة على شكل المصحف، ٤٨، TalkBack |
| 179 | [`9570553`](https://github.com/islam8561/awbah-app/commit/9570553) | `test/r8` | ٢٠ ديسمبر | [50690921329](https://github.com/islam8561/awbah-app/actions/runs/50690921329) | التلاوة ترجع بعد الأذان، edge-to-edge |
| 178 | [`243aa45`](https://github.com/islam8561/awbah-app/commit/243aa45) | `test/r8` | ٢٠ ديسمبر | [50685181026](https://github.com/islam8561/awbah-app/actions/runs/50685181026) | المواقيت والإشعارات من الهاتف نفسه، الأذان المختصر |
| 177 | [`16672e4`](https://github.com/islam8561/awbah-app/commit/16672e4) | `test/r8` | ٢٠ ديسمبر | [50662637040](https://github.com/islam8561/awbah-app/actions/runs/50662637040) | كارت الجاهزية الصادق |
| 176 | [`4d5d79a`](https://github.com/islam8561/awbah-app/commit/4d5d79a) | `test/r8` | ٢٠ ديسمبر | [50617035960](https://github.com/islam8561/awbah-app/actions/runs/50617035960) | — |
| 175 | [`95892eb`](https://github.com/islam8561/awbah-app/commit/95892eb) | `test/r8` | ١٨ ديسمبر | [50400804962](https://github.com/islam8561/awbah-app/actions/runs/50400804962) | — |
| 174 | [`a0f73f0`](https://github.com/islam8561/awbah-app/commit/a0f73f0) | `test/r8` | ١٨ ديسمبر | [50293220595](https://github.com/islam8561/awbah-app/actions/runs/50293220595) | — |
| 173 | [`339ea11`](https://github.com/islam8561/awbah-app/commit/339ea11) | `test/r8` | ١٧ ديسمبر | [50182981093](https://github.com/islam8561/awbah-app/actions/runs/50182981093) | — |
| 172 | [`17f880c`](https://github.com/islam8561/awbah-app/commit/17f880c) | `test/r8` | ١٧ ديسمبر | [50166837609](https://github.com/islam8561/awbah-app/actions/runs/50166837609) | — |
| 171 | [`da9e541`](https://github.com/islam8561/awbah-app/commit/da9e541) | `test/r8` | ١٦ ديسمبر | [49729451558](https://github.com/islam8561/awbah-app/actions/runs/49729451558) | تصليح تعطّل ١٦٨ اللي ظهر في Play Console |
| 170 | [`b9dcb7d`](https://github.com/islam8561/awbah-app/commit/b9dcb7d) | `test/r8` | ١٦ ديسمبر | [49718482353](https://github.com/islam8561/awbah-app/actions/runs/49718482353) | — |
| 169 | [`4aac403`](https://github.com/islam8561/awbah-app/commit/4aac403) | `test/r8` | ١٥ ديسمبر | [49541046929](https://github.com/islam8561/awbah-app/actions/runs/49541046929) | أول نسخة بـR8 |
| **168** | [`0d7d9b7`](https://github.com/islam8561/awbah-app/commit/0d7d9b7) | `main` | ١٣ ديسمبر | [49168843428](https://github.com/islam8561/awbah-app/actions/runs/49168843428) | **الرسمية، على Google Play من ٢٢ ديسمبر** |
| 167 | [`38586d9`](https://github.com/islam8561/awbah-app/commit/38586d9) | `main` | ١٣ ديسمبر | [49165838455](https://github.com/islam8561/awbah-app/actions/runs/49165838455) | — |
| 166 | [`1f5719c`](https://github.com/islam8561/awbah-app/commit/1f5719c) | `main` | ١٣ ديسمبر | [49161404413](https://github.com/islam8561/awbah-app/actions/runs/49161404413) | — |
| 165 | [`c578ea3`](https://github.com/islam8561/awbah-app/commit/c578ea3) | `test/v165` | ١٣ ديسمبر | [49146413829](https://github.com/islam8561/awbah-app/actions/runs/49146413829) | — |
| 164 | [`440ec25`](https://github.com/islam8561/awbah-app/commit/440ec25) | `test/v164` | ١٣ ديسمبر | [49145872291](https://github.com/islam8561/awbah-app/actions/runs/49145872291) | — |
| 163 | [`411a620`](https://github.com/islam8561/awbah-app/commit/411a620) | `test/v163` | ١٣ ديسمبر | [49142350985](https://github.com/islam8561/awbah-app/actions/runs/49142350985) | — |
| 162 | [`a81fa2d`](https://github.com/islam8561/awbah-app/commit/a81fa2d) | `test/v162` | ١٣ ديسمبر | [49106079846](https://github.com/islam8561/awbah-app/actions/runs/49106079846) | أول نسخة بمفتاح الإصدار |
| 161 | [`6037648`](https://github.com/islam8561/awbah-app/commit/6037648) | `test/v145` | ١٢ ديسمبر | [48968579443](https://github.com/islam8561/awbah-app/actions/runs/48968579443) | — |

**ملفات محفوظة على طول (releases):** ١٥٢ · ١٥٤ · ١٥٥ · ١٦١ · ١٦٦ · ١٦٧ · ١٦٨ ([الصفحة](https://github.com/islam8561/awbah-app/releases)). مفيش release لأي نسخة اختبار بعد ١٦٨. **نشر ١٨٥ كـrelease بيخليها متاحة لأي حد**، فده قرار إسلام.

**قبل ١٦١:** البناءات ١٢٨ و١٣٦–١٤٧ متكتوبة في [`../history.md`](../history.md) و[`../../CLAUDE.md`](../../CLAUDE.md)، وكانت موقّعة بمفتاح تجربة، فما بتتحدّثش فوق بعضها مع اللي بعد ١٦٢.
