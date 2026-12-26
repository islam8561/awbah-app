# تسليم مشروع «أوبة» — ابدأ من هنا

> **اتكتب ٢٤ ديسمبر ٢٠٢٦** (بتوقيت القاهرة)، بطلب إسلام، عشان أي حد (Claude أو ChatGPT أو مبرمج) يكمّل من غير ما يرجع لأي محادثة قديمة.
> **آخر نسخة اختبار ١٨٧.** أكّد إسلام قبل البناء أن الودجت ظهر تلقائيًا على POCO X3 Pro. بعد ١٨٧ أُضيف تحسين الموقع على فرع العمل ولم يُبنَ بعد. نجحت [الفحوص الثمانية](https://github.com/islam8561/awbah-app/actions/runs/51967674953) على `d361fe2`. تجارب الموقع والتذكيرات على الهاتف في [المفكرة](../TODO.md).
> لو الملف ده اتعارض مع الكود أو مع كوميت أحدث منه، **الكود هو الصح**، وحدّث الملف.

**In one paragraph (English):** Awbah is an Arabic Islamic Android app (`com.awbah.app`): one large web page (`www/index.html`) inside Capacitor 8, plus native Java for adhan, notifications and widgets. Public release: **168** on Google Play. Latest test build: **187**, commit `9b030b4`, not merged to `main`, not published. Work happens on branch `claude/gracious-pascal-p3rh50`. Never build, merge to `main`, publish or change Firebase without the owner's (Islam's) explicit approval. Talk to him in simple Egyptian Arabic; app UI text is formal Arabic.

## ١. الحالة في دقيقة

| | |
|---|---|
| **عند الناس** | ١٦٨ على Google Play من ٢٢ ديسمبر ٢٠٢٦ (`main` @ `0d7d9b7`، [release](https://github.com/islam8561/awbah-app/releases/tag/build-168)) |
| **آخر نسخة اختبار** | [١٨٧](https://github.com/islam8561/awbah-app/actions/runs/51765743417) من `9b030b447bda2aa11285334ca0d98cd878fd77a2` على `test/r8` |
| **ملف ١٨٧** | [حزمة awbah](https://github.com/islam8561/awbah-app/actions/runs/51765743417/artifacts/17840866727) تنتهي 2026-12-30 09:52 UTC |
| **فرع الشغل** | `claude/gracious-pascal-p3rh50`: بعد ١٨٦ أُضيف التحكم في تذكير الصلاة على النبي وفحص الودجت، ثم فُصل الموعدان (الصباح +٤٥ دقيقة، المساء +٦٠) وأُضيف هدوء التذكيرات والتأجيل واسم المنطقة من أندرويد. [فحوص الصوت والودجت](https://github.com/islam8561/awbah-app/actions/runs/51699645575) |
| **`main`** | كود تطبيق ١٦٨، ومعاه وثائق وكتب اتحدّثت بعدها. **١٨٧ مش مدموجة فيه** |
| **فحوص ١٨٧** | نجحت [المهام الثماني](https://github.com/islam8561/awbah-app/actions/runs/51764893900) على نفس الكوميت |
| **اللي واقف عليه الشغل** | موافقة منفصلة على البناء التجريبي بعد تعديل الموقع، ثم اختبار الهاتف ومراجعة إفصاحات الموقع قبل موافقة الإصدار |

**١٦٩ لـ١٨٤ ما يتنشروش للعامة:** نسخ اختبار فيها أخطاء اتصلّحت بعدها.

## ٢. ترتيب القراية
1. الملف ده.
2. [`CLAUDE.md`](../CLAUDE.md): كل القرارات والقواعد السارية (المرجع الأساسي، لأي مساعد مش Claude بس).
3. [`TODO.md`](../TODO.md): المتبقّي.
4. حسب الشغل:

| عايز تعرف | الملف |
|---|---|
| كل بناء من أنهي كوميت | [`handoff/builds.md`](handoff/builds.md) |
| كل المراجعات، والأخطاء اللي طلعت، وحالة كل واحد | [`handoff/reviews.md`](handoff/reviews.md) |
| إيه اللي اتجرّب في ١٨٥ بالأرقام، وإيه اللي ما اتجرّبش | [`handoff/evidence-185.md`](handoff/evidence-185.md) |
| قرارات إسلام بتواريخها وأسبابها | [`handoff/decisions.md`](handoff/decisions.md) |
| قواعد الكود والدروس | [`engineering-standards.md`](engineering-standards.md) |
| الألوان والمقاسات | [`design-system.md`](design-system.md) · [`brand.md`](brand.md) |
| المكتبة وقارئ PDF | [`reader-library.md`](reader-library.md) |
| إيه يتجرّب قبل البناء وعلى الموبايل | [`testing-checklist.md`](testing-checklist.md) |
| دراسة الأذان والبطارية والخلفية | [`phase2-study.md`](phase2-study.md) |
| Google Play: الإقرارات والنصوص | [`play-launch.md`](play-launch.md) · [`store/`](store) |
| دليل إسلام لطريقة الشغل، بالنص | [`claude-guide-full.md`](claude-guide-full.md) (ملخصه [`claude-guide.md`](claude-guide.md)) |
| تقارير المراجعة المستقلة | [`handoff/sources/`](handoff/sources) |
| تاريخ كل حاجة بالتفصيل | [`history.md`](history.md) · المميزات: [`FEATURES.md`](../FEATURES.md) |

## ٣. الممنوع من غير إذن إسلام الصريح
- **بناء:** أي دفع لـ`main` أو `test/**` بيبني. الدفع لفرع الشغل بيشغّل الفحوص بس.
- **دمج في `main`**، أو نشر على Google Play، أو نشر `firestore.rules`.
- حذف فروع أو ملفات مهمة، أو force push.
- نص شرعي من الذاكرة، أو صوت ذكاء اصطناعي (غير «Rami» المعتمد)، أو تعديل نص المصحف وخطه.
- كتابة أي سر أو كلمة مرور أو مفتاح في الكود أو في كوميت.
- مسموح على `main` من غير إذن: وثائق بس، برسالة فيها `[skip ci]`. **وفرّق:** كوميت آخره `[skip ci]` لو اتدفع على `test/r8` مش هيبني.

## ٤. خريطة التطبيق

**الصفحة** `www/index.html` (٨٣٣٦ سطر): كل الشاشات والتصميم والمنطق. **ما تقراهاش كلها:** `bash tools/map.sh` بيطلّع الشاشات وسطورها، و`bash tools/map.sh -f اسم` مكان دالة. أرقام السطور بتتغيّر، فدوّر بالاسم دايمًا.

| الجزء | الأسماء اللي تبدأ منها |
|---|---|
| التنقل بين الشاشات والرجوع | `route()` · `BK` · `OVSEL` · `dlgOpen` |
| الحفظ على الهاتف | `daftari-db` في localStorage ونسخة تانية في IndexedDB (`awbah-data`)، والأحدث بيكسب: `DBK` · `dbLsWrite` · `flushNow` |
| المزامنة بحساب جوجل | `syncIn` · `syncOut` · `syncOff` · `syncGone` · `AWSWP` |
| «ورد مشترك» | `grCreate` · `grJoin` · `grSync` · `wjFs` (نسخة Firebase لوحدها بدخول مجهول) |
| المواقيت | `PT` · `ptimes` · `ptAdj` · `METHODS` |
| اللي بيتبعت للهاتف | `natPrayerData` · `natRules` · `natNotes` (مرتبط بالصلاة) · `natFixed` (مواعيد ثابتة) |
| الإعدادات | `renderSettings` · `srowsHtml` · `ssOpen` |
| صوت واحد في المرة | `solo` |
| رد متأخر من الهاتف | `lateBox` |
| قارئ PDF | `lbDoc` · `lbRender` · `lbTextLayer` · `lbSearch`. **`pdf.worker.min.js` فيه تصليح عربي بإيدينا**: أي ترقية لـPDF.js لازم تعيده |
| الأرقام والنصوص | `NUM` · `numParse` · `nInt` · `G()` (مذكر ومؤنث) · `sNorm` (البحث) |

**كود الهاتف** `native/android/java/com/awbah/app/`:

| الملف | صاحب إيه |
|---|---|
| `PrayerCore` | قلب المواقيت: الحفظ والمنبّهات والإشعار الثابت |
| `PrayerCalc` | بيحسب المواقيت لوحده لو التطبيق ما اتفتحش. **لازم يفضل نسخة طبق الأصل من حساب الصفحة** |
| `PrayerNotes` | إشعارات الصلاة والتذكيرات الثابتة |
| `AdhanService` · `IqamaService` · `AzkarService` · `DhikrService` | لكل صوت صاحب واحد: الأذان، الإقامة، تذكير الأذكار، الذكر المتكرر |
| `SalatService` | صوت تذكير الصلاة على النبي بعد الصلاة، بطلب من `PrayerNotes` |
| `MediaService` | إشعار التلاوة (الصوت نفسه في الصفحة) |
| `WidgetUi` · `PrayerWidget` · `PrayerWidgetSmall` | الودجت |
| `DhikrActivity` | الذكر في شاشة كاملة |
| `AwbahNativePlugin` | الجسر بين الصفحة والهاتف |
| `PrayerReceiver` | بيصحى مع المواعيد، وإعادة التشغيل، وتغيير الساعة، وتحديث التطبيق |

**مجلد أندرويد الكامل مش في الريبو:** `.github/workflows/build-apk.yml` بيعمله من قالب Capacitor وبيركّب عليه ملفاتنا. ما تدوّرش على `android/`.

**برّه التطبيق:** الكتب `docs/books/` وأصوات الأذان الإضافية `docs/adhan/` وصفحات الخصوصية بتتخدم من GitHub Pages من `main`، فتعديلهم هناك **بيوصل للناس على طول** من غير تحديث. ومنشورات الصفحة اليومية ليها ريبوهات منفصلة (`awbah-bot` و`awbah-tools`) ومش جزء من التسليم ده.

## ٥. تشغيل وتجربة

```bash
npm ci
```
```bash
npm install --no-save playwright@1 eslint@9.39.5
```
```bash
npx playwright install chromium
```
```bash
node tools/check.js --quick
```

الريبو لازم يتنزّل **بالتاريخ كامل** (مش `--depth=1`)، لأن تجارب التحديث والمواقيت بتقارن بكوميتات قديمة (`0d7d9b7` و`43b6258` و`ff277a5`).

| التجربة | الأمر | محتاج |
|---|---|---|
| أخطاء اتصلّحت قبل كده | `node tools/regress.js [أقسام]` | Playwright |
| كل جزء من أوله لآخره | `node tools/use.js [أجزاء]` | Playwright |
| قواعد الكود | `node tools/lint.js` | `eslint@9.39.5` |
| الألوان والإعدادات | `node tools/looks.js` · `node tools/settings.js` | Playwright |
| التحديث من ١٦٨ | `bash tools/upgrade/run.sh` | Playwright + تاريخ Git |
| تطابق المواقيت والإشعارات | `node tools/calc-parity.js <json.jar>` · `node tools/notes-parity.js <json.jar>` | Java 21 + org.json 20240303 |
| المزامنة والورد | `bash tools/sync/run.sh` · `bash tools/grp/run.sh` | Java 21 (محاكي محلي، ما بيلمسش مشروع أوبة الحقيقي) |
| كود الهاتف | `ANDROID_HOME=… bash tools/native/run.sh [أسماء]` | Android SDK 36 + Java 21 |

القايمة الكاملة ومتغيّرات التشغيل (`WWW` نسخة قديمة، `CLK` ساعة معيّنة، `UISC` حجم الخط، `UIH` الارتفاع، `MINI` والتلاوة شغّالة، `COVD` السطور اللي اشتغلت، `TMAX` مهلة) في [`testing-checklist.md`](testing-checklist.md) وأول كل ملف. **أسهل طريق لو مفيش جهاز مجهّز:** ادفع لفرع الشغل، و[`check.yml`](../.github/workflows/check.yml) بيشغّل الـ٨ مهام على GitHub. لو Maven Central رجّع 429: `maven-central.storage-download.googleapis.com/maven2`.

## ٦. طريقة أي تعديل
1. اقرأ الحالة الحقيقية (الفرع وآخر كوميت)، وأثبت الغلطة **بتجربة بتفشل** قبل ما تلمس الكود.
2. أصغر تصليح، والتجربة تنجح، وتفضل في `tools/` للأبد.
3. تلات مراجعات: قراية الفرق، وكل اللي بيستخدم الجزء ده **بالضغط الفعلي**، وإعادة كل التجارب.
4. اجمع التعديلات، وما تطلبش بناء غير لما الدفعة تكمل.
5. قول لإسلام اللي اتأكد واللي ما اتجرّبش. **نجاح البناء مش دليل إن مفيش أخطاء.**
6. حدّث `TODO.md` و`FEATURES.md` و`history.md`، والملف ده لو الحالة اتغيّرت.

## ٧. البناء والإصدار
**نسخة اختبار (بإذن إسلام):** الفحوص خضرا ← حدّث `WN.v` في الصفحة لرقم البناء الجاي ← ادفع نفس الكوميت لـ`test/r8` ← الملف «awbah» (APK وAAB) بيطلع في صفحة التشغيل وبيتمسح بعد ٥ أيام. رقم النسخة = رقم التشغيل. أي تشغيل فاشل بياخد رقم، فـ`WN.v` لازم يتراجع عليه.

**الإصدار الرسمي (بعد التجربة والموافقة)** بالترتيب اللي في [`TODO.md`](../TODO.md): دمج في `main` ومعاه `privacy.html` و`delete.html` ← الاختبار المغلق، وتحديث موبايل عليه ١٦٨ من المتجر ← ٢٠٪ ← ١٠٠٪ ← `play.latest`.
> **انتبه:** الدمج في `main` بيبني من جديد **برقم أكبر**، فالملف اللي بيترفع لجوجل مش هو ملف ١٨٧ نفسه. والبناء على `main` بينشر release للعامة على GitHub لوحده.

**المفاتيح والحسابات** (ولا واحد منهم في الريبو):

| الحاجة | فين |
|---|---|
| مفتاح التوقيع `awbah.jks` وكلمة سره | سرّين GitHub: `KEYSTORE_B64` و`KEYSTORE_PASSWORD`. **GitHub ما بيعرضش السر تاني بعد حفظه**، فلازم إسلام يبقى معاه نسخة بره (ما اتأكدتش من ده) |
| Google Play Console · Firebase | حسابات إسلام. هو اللي بيرفع ويملا الإقرارات وينشر القواعد بنفسه |
| إعداد Firebase للصفحة | `www/firebase-config.js` و`firebase/google-services.json` (معرّفات عامة، والحماية في `firestore.rules`) |

## ٨. المفتوح
**مستني إسلام** (التفاصيل في [`TODO.md`](../TODO.md)): تجربة التذكيرات في ١٨٧ والموقع بعد البناء التالي · موافقته على الإصدار · خطوات Play Console · زرار «تثبيت» على هونر وبوكو · كتب PDF اللي نصها بيتنسخ غلط.

**نتائج الموبايل وحدود التجربة**
- **الودجت على بوكو وهونر:** نجحت الإضافة على هونر في ١٨٥. على بوكو ظهرت الخانات فارغة بعد الإضافة اليدوية. استمر البلاغ في ١٨٦، ثم أكّد إسلام أن الودجت ظهر تلقائيًا قبل بناء ١٨٧. إذا تكرّر البلاغ افتح «لا يظهر الودجت؟» لإعادة الإرسال، وتحقق من العرض على الشاشة ومن نافذة الإضافة كلٍّ على حدة. نص الرسالة اللي هتظهر بيحدد السبب:

| الرسالة | معناها |
|---|---|
| «لم يتعرّف هاتفك على الودجت بعد» | النظام مش شايف الودجت مسجّل |
| «لم يفتح هاتفك نافذة الإضافة» | إذن ناقص، أو شاشة الهاتف الرئيسية ما بتدعمش |
| «لم يقبل هاتفك الإضافة» | الهاتف رفض الطلب |

- **اللي ما ينفعش يتجرّب من غير موبايل:** الصوت الحقيقي والشاشة مقفولة، المكالمات، توفير البطارية، البوصلة، أندرويد ١٧، والتحديث فوق نسخة Google Play نفسها.

**معروف ومتساب عن قصد:** في آخر [`handoff/reviews.md`](handoff/reviews.md).

## ٩. بندين أمان تفاصيلهم مش هنا
مراجعة ٢٢ ديسمبر طلّعت بندين أمان (C01 وC02). **اتصلّحوا الاتنين، والتصليح جوّه ١٨٥، ولسه موجودين في ١٦٨ اللي عند الناس.** الريبو مفتوح للكل، فالتفاصيل متسابة بره لحد ما التحديث يوصل للناس. إسلام معاه ملف خاص بيهم: **اطلبه منه، وما تنشرهوش.** ده كمان سبب إن التحديث الجاي مهم وما يتأخرش من غير داعي.

## ١٠. رسالة جاهزة لأول محادثة جديدة
انسخها زي ما هي لـClaude أو ChatGPT:

```text
كمّل العمل على تطبيق «أوبة»: https://github.com/islam8561/awbah-app
اشتغل من فرع claude/gracious-pascal-p3rh50، مش main.
اقرأ بالترتيب: docs/HANDOFF.md ثم CLAUDE.md ثم TODO.md، وبعدها الملف اللي يخص طلبي بس.
قبل أي كلام قولّي: اسم الفرع، وآخر كوميت، وآخر نسخة مبنية، والمفتوح.
لو مش قادر تفتح الريبو أو تكتب فيه قولّي بصراحة، وما تخمّنش اللي فيه.
ممنوع بناء أو دمج في main أو نشر من غير إذني الصريح.
كلّمني بالمصري وببساطة. ونصوص التطبيق نفسها بالفصحى.
طلبي دلوقتي: …
```
