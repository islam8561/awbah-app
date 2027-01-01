# تسليم مشروع «أوبة» — ابدأ من هنا

> **ده المكان الوحيد اللي مكتوب فيه «إحنا فين».** باقي الملفات بتشاور عليه. أي جلسة تغيّر الحالة تحدّث القسم ١ في نفس الـcommit. آخر تحديث: **١ يناير ٢٠٢٧**.

**English handoff.** Awbah is an Arabic Android app (`com.awbah.app`) using Capacitor 8, a single web UI and native Java services. Continue on `claude/gracious-pascal-p3rh50`. **1.1.0 = build 193 (`c8242ba`) is live on Google Play production at 100% since 29 Dec 2026.** Islam installed it from the store on his phone: widget, adhan and data work. Updating over store build 168 on a real phone is still untested. Last test build: 200 (`5825de7`), sent to Islam for Play internal testing; real-phone testing is pending. All five full virtual-phone runs passed. It keeps the app and a playing adhan alive if Android kills the WebView renderer (1.1.0 and 199 close entirely); four faults remain in 200, only on phones whose WebView was not updated, all fixed on the branch and not in any build yet: a Chromium bug that closes the app if the page dies again while starting (83–109, `d67b521`), PDF books not opening (85–91) and sign-in not loading (74–79) (`bd54d25`), and every written time one hour early in the Egyptian summer (WebView older than spring 2023, `03593d0`). It adds on top of 190: the daily memorisation flow, “سمّعني” (on-device recitation following), automatic precise location, and screens matched to the approved mockups. No new build, merge, Firebase deployment or publication is authorized. Never guess what a named feature means: read `docs/mockups.md` or ask. Talk to Islam in Egyptian Arabic and keep app copy in formal Arabic.

## ١. الحالة في دقيقة

| | |
|---|---|
| **عند الناس على Google Play** | **1.1.0 = بناء [١٩٣](https://github.com/islam8561/awbah-app/releases/tag/build-193)، إنتاج ١٠٠٪ من ٢٩ ديسمبر ٢٠٢٦** (كلام إسلام، وصفحة المتجر العامة بتعرض 1.1.0). اللي قبلها [١٦٨](https://github.com/islam8561/awbah-app/releases/tag/build-168) (`0d7d9b7`). |
| **تجربة إسلام لـ1.1.0 من المتجر** | الودجت والأذان والبيانات شغالين على هاتفه. الكتب المتنزّلة راحت لأنه مسح نسخة GitHub وثبّت من جديد (طبيعي). **لسه ما اتجرّبش: التحديث فوق ١٦٨ بتاعة المتجر على هاتف حقيقي** (متجرّب بـ`tools/upgrade/run.sh` بس). |
| **صفحة المتجر الجديدة** | الوصف عربي وإنجليزي، والأيقونة، و٨ صور، والرسم المميز: **اتبعتوا ٣٠ ديسمبر وقيد المراجعة.** النصوص في `docs/store/ar-next.txt` و`en-US-next.txt`. العلامات في Console: النصوص الدينية، الكتب والمراجع، القارئ الإلكتروني، التطوير الذاتي، نمط حياة. |
| **الإصدار الرسمي** | **1.1.0 = بناء [١٩٣](https://github.com/islam8561/awbah-app/releases/tag/build-193)** من `main` عند [`c8242ba`](https://github.com/islam8561/awbah-app/commit/c8242ba6fa70dff380dd30581bc5a56cbb69f440)، ٢٩ ديسمبر ٢٠٢٦. منشور على GitHub كآخر APK للناس، ومعاه `awbah.aab` للمتجر. نزل على المتجر ١٠٠٪. |
| **آخر نسخة تجربة** | **1.1.1 = بناء [٢٠٠](https://github.com/islam8561/awbah-app/actions/runs/53055871071)** على `test/r8` من [`5825de7`](https://github.com/islam8561/awbah-app/commit/5825de7)، ٣١ ديسمبر: المكتبة الجديدة، وإصلاح قفل التطبيق والأذان لما أندرويد يقفل عملية عرض الصفحة. [الهواتف الوهمية](https://github.com/islam8561/awbah-app/actions/runs/53056344993): الـ٥ الكاملة نجحت، وفيها ٤ عيوب على الهواتف اللي مكوّن العرض فيها ما اتحدّثش بس (قفل نادر، وكتب الـPDF، والدخول بالحساب، والمواقيت ناقصة ساعة في الصيف)، اتصلّحوا بعدها على الفرع وهيدخلوا في البناء الجاي، ومعاهم توضيح «أفضل أيامك» في الحصاد (ملاحظة إسلام ١ يناير) ([`reviews.md`](handoff/reviews.md)). اتبعت ملفها لإسلام للاختبار الداخلي. اللي على هاتفه لحد دلوقتي [١٩٨](https://github.com/islam8561/awbah-app/actions/runs/52893920504). **١٩٤ لـ١٩٧ و١٩٩ ما يترفعوش.** ملفات «المختصر» و«السعدي» على `main` من [`9af993b`](https://github.com/islam8561/awbah-app/commit/9af993b)، وشغالة على 1.1.0 كمان. |
| **رأي إسلام في ١٨٩** (٢٧ ديسمبر) | الودجت «ظبطت، شغال تمام» · التنبيهات «شغالة إن شاء الله» (مبدئي) · **اسم القرية ما ظهرش** (اتعمل حل بعدها، ولسه ما اتجرّبش). |
| **تجربة ٥ هواتف وهمية لـ١٩٦** | [أندرويد ١١ و١٣ و١٤ و١٥ و١٦](https://github.com/islam8561/awbah-app/actions/runs/52753786625): كله سليم، ومعاه المصحف والكتب على أندرويد ١١ من غير تحديث مكوّن العرض، ما عدا لون شريط الساعة. التفاصيل في [`reviews.md`](handoff/reviews.md). |
| **فرع الشغل** | `claude/gracious-pascal-p3rh50` = كود 1.1.0 + تعديل البناء للتحديث الجاي (رجوع معالج x86 ورموز المكتبات `7dccf39`، ورقم الإصدار بأرقام إنجليزي، وتنبيه مسح الكتب في شاشة الانتقال، و«سمّعني» من غير خطة ومن المصحف، ورجوع التلاوة لوحدها بعد الأذان؛ **ما اتبنتش**). لا تعمل على `main` أو `test/r8`. |
| **رأي إسلام في ١٩٠** (٢٧ ديسمبر) | القرية طلعت «منشأة اليوسفي»، واتظبطت بعد «تحسين دقة الموقع». طلب الدقة تبقى تلقائية (اتعملت بعدها). |
| **رأي إسلام في ١٩١** (٢٨ ديسمبر) | «صندفا» ظهرت لوحدها، والودجت ومظهر السماء شغالين (من الفيديو). طلب: التكرار يتنقل من الاستماع للحفظ · يتشال «تحسين الدقة» · ترس صغير فوق بدل لينك إعدادات الصلاة · نصوص واختيارات أقل في التطبيق كله. **الأربعة جوّه ١٩٢.** |
| **الجديد في ١٩١** (**مستني تجربة إسلام على الهاتف**) | «حفظ اليوم» و«التكرار الدائري» و«سمّعني» في صفحة الحفظ · الموقع الدقيق من أول مرة · شكل الصور المعتمدة (الحصاد، المواسم، الليل الهادئ، السبحة، وِردك الأول، الورد المشترك). |
| **الجديد في ١٩٠** (جوّه ١٩١، والباقي منه **مستني التجربة**) | اسم القرية من قائمة أماكن مصر · «تذكيرات الطاعات» في مكان واحد · «جرّبه الآن» · تنبيه الشروق (مقفول) · خطوات أول تشغيل · نص الكتب المصوّرة من غير نت · وضع المواصلات · السماء الحيّة. |
| **فحوص آخر كود** | فرع الشغل (`5825de7` = ٢٠٠): [الـ٩ مهام نجحت](https://github.com/islam8561/awbah-app/actions/runs/53050876772). 1.1.0 (`c8242ba`): [الـ٨ مهام نجحت](https://github.com/islam8561/awbah-app/actions/runs/52452413932) على نفس الكوميت قبل الدمج. المراجعات السابقة في [`reviews.md`](handoff/reviews.md). |
| **إقرارات Play** (جوجل وافقت ٢٩ ديسمبر) | تصنيف المحتوى 3+، وأمان البيانات، وبيان خدمات المقدّمة، وبيان الموقع الدقيق. «النشر المُدار» مقفول: الموافقة = نشر تلقائي. التفاصيل في [`play-launch.md`](play-launch.md). |
| **مستني إسلام** | (١) يرفع ٢٠٠ على الاختبار الداخلي، ويكمّل تجربة 1.1.1 على هاتفه (القايمة في `TODO.md`)، وبعدها إذنه بالإصدار الرسمي. `play.latest` = ١٩٣ على `main`. (٢) رد جوجل على صفحة المتجر. (٣) وقت وتنبيه للمهمة في المحاسبة. |
| **ممنوع من غير إذنه** | بناء، دمج في `main`، نشر على Play أو Firebase. إذن 1.1.0 خلص (دمج وبناء ونشر مرة واحدة). الباقي في القسم ٣. |

**١٦٩ لـ١٨٤ ما يتنشروش للعامة:** نسخ اختبار فيها أخطاء اتصلّحت بعدها.

## ٢. ترتيب القراية
1. الملف ده.
2. [`CLAUDE.md`](../CLAUDE.md): القواعد الدائمة (المرجع الأساسي، لأي مساعد مش Claude بس)، ومنه [`feature-rules.md`](feature-rules.md) قواعد كل جزء.
3. [`TODO.md`](../TODO.md) لتحديد العمل المفتوح، ثم [أدلة ١٨٨ و١٨٩](handoff/evidence-189.md) لمعرفة ما تم بالفعل.
4. حسب الشغل:

| عايز تعرف | الملف |
|---|---|
| قواعد الجزء اللي هتلمسه | [`feature-rules.md`](feature-rules.md) |
| وصف التصاميم المعتمدة والناقص منها | [`mockups.md`](mockups.md) |
| كل بناء من أنهي كوميت | [`handoff/builds.md`](handoff/builds.md) |
| كل المراجعات، والأخطاء اللي طلعت، وحالة كل واحد | [`handoff/reviews.md`](handoff/reviews.md) |
| الأرقام وحدود التجربة | [١٨٥](handoff/evidence-185.md) · [١٨٨ و١٨٩](handoff/evidence-189.md) · [سجل GitHub المحفوظ](handoff/runs-187-189.json) |
| نطاق المحتوى الديني والمراجع لكل تاريخ | [مواسم الطاعات](MAWASIM.md) |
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
- دفع كود جديد إلى فرع العمل يشغّل الفحوص عادةً. استخدم `[skip ci]` لتسليم الوثائق فقط. الدفع إلى `main` أو `test/**` قد يبدأ بناءً. لا تدفع إليهما أثناء التسليم.
- **دمج في `main`**، أو نشر على Google Play، أو نشر `firestore.rules`.
- حذف فروع أو ملفات مهمة، أو force push.
- نص شرعي من الذاكرة، أو صوت ذكاء اصطناعي (غير «Rami» المعتمد)، أو تعديل نص المصحف وخطه.
- كتابة أي سر أو كلمة مرور أو مفتاح في الكود أو في كوميت.
- إذن بناء ١٩٠ استُخدم وانتهى. لا تنقل التزامًا يحمل `[skip ci]` إلى فرع الاختبار لتوليد نسخة، فالعلامة تمنع التشغيل. لا تغيّر `main` أو صفحات GitHub Pages لهذا التسليم.

## ٤. خريطة التطبيق

**الصفحة** `www/index.html` تضمّ كل الشاشات والتصميم والمنطق. **ما تقراهاش كلها:** `bash tools/map.sh` بيطلّع الشاشات وسطورها، و`bash tools/map.sh -f اسم` مكان دالة. أرقام السطور بتتغيّر، فدوّر بالاسم دايمًا.

| الجزء | الأسماء اللي تبدأ منها |
|---|---|
| التنقل بين الشاشات والرجوع | `route()` · `BK` · `OVSEL` · `dlgOpen` |
| الحفظ على الهاتف | `daftari-db` في localStorage ونسخة تانية في IndexedDB (`awbah-data`)، والأحدث بيكسب: `DBK` · `dbLsWrite` · `flushNow` |
| المزامنة بحساب جوجل | `syncIn` · `syncOut` · `syncOff` · `syncGone` · `AWSWP` |
| «ورد مشترك» | `grCreate` · `grJoin` · `grSync` · `wjFs` (نسخة Firebase لوحدها بدخول مجهول) |
| المواقيت | `PT` · `ptimes` · `ptAdj` · `METHODS` |
| اللي بيتبعت للهاتف | `natPrayerData` · `natRules` · `natNotes` (مرتبط بالصلاة) · `natFixed` (مواعيد ثابتة) |
| الإعدادات والمعاينات | `renderSettings` · `ssOpen` · `settingPreview` · `notificationPreview` · `sampleListen` |
| ألوان الودجت | `wgGo` · `natGo` · `wgPreview` · `wgTick` · `wgPaintColors` · `WidgetUi.full` |
| إحداثيات الجهاز واسم المنطقة | `gpsLocate` · `geoPoint` · `geoBest` · `geoLabel` · `geoRename` · `AwbahNativePlugin.areaName` |
| مواسم الطاعات والتذكيرات | `OCC` · `ocCfg` · `ocOpen` · `calendarReminders` · `calendarMasks` · `PrayerNotes` |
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
| `AwbahHear` | «سمّعني»: تنزيل نموذج التلاوة، والميكروفون، والتعرّف على الهاتف نفسه |
| `PrayerReceiver` | بيصحى مع المواعيد، وإعادة التشغيل، وتغيير الساعة، وتحديث التطبيق |

**مجلد أندرويد الكامل مش في الريبو:** `.github/workflows/build-apk.yml` بيعمله من قالب Capacitor وبيركّب عليه ملفاتنا. ما تدوّرش على `android/`.

**برّه التطبيق:** الكتب `docs/books/` وأصوات الأذان الإضافية `docs/adhan/` وصفحات الخصوصية بتتخدم من GitHub Pages من `main`، فتعديلهم هناك **بيوصل للناس على طول** من غير تحديث. ومنشورات الصفحة اليومية ليها ريبوهات منفصلة (`awbah-bot` و`awbah-tools`) ومش جزء من التسليم ده.

## ٥. تشغيل وتجربة

الأوامر التالية مرجع للعمل المصرّح به لاحقًا. لا تشغّلها لمجرد بدء محادثة جديدة أو تسلّم الوثائق.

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
3. بعد إذن التعديل حدّد ما تأثر به وارجع للأدلة السابقة. اختبر بقدر المخاطر، مع تجربة مسار الاستخدام الحقيقي، واذكر سبب أي إعادة لمراجعة أو اختبار مكتمل.
4. اجمع التعديلات، وما تطلبش بناء غير لما الدفعة تكمل.
5. قول لإسلام اللي اتأكد واللي ما اتجرّبش. **نجاح البناء مش دليل إن مفيش أخطاء.**
6. حدّث `TODO.md` و`FEATURES.md` و`history.md`، والملف ده لو الحالة اتغيّرت.

## ٧. البناء والإصدار
**نسخة اختبار (بإذن إسلام):** الفحوص خضرا ← حدّث `WN.v` في الصفحة لرقم البناء الجاي ← ادفع نفس الكوميت لـ`test/r8` ← الملف «awbah» (APK وAAB) بيطلع في صفحة التشغيل وبيتمسح بعد ٥ أيام. رقم النسخة = رقم التشغيل. أي تشغيل فاشل بياخد رقم، فـ`WN.v` لازم يتراجع عليه.

**الإصدار الرسمي (بعد التجربة والموافقة)** بالترتيب اللي في [`TODO.md`](../TODO.md): دمج في `main` ومعاه `privacy.html` و`delete.html` ← الاختبار المغلق، وتحديث موبايل عليه ١٦٨ من المتجر ← ٢٠٪ ← ١٠٠٪ ← `play.latest`.
> موافقة البناء التجريبي لا تشمل الإصدار الرسمي. الدفع إلى `main` قد ينشئ بناءً جديدًا برقم أكبر وينشر GitHub Release. ملف ١٩٠ الحالي للتجربة فقط.

**المفاتيح والحسابات** (ولا واحد منهم في الريبو):

| الحاجة | فين |
|---|---|
| التوقيع | يُدار في GitHub Actions. تبقى مواد التوقيع واستعادة الحساب خارج المستودع، ولا تُرسل في المحادثة. |
| Google Play Console · Firebase | حسابات إسلام. هو اللي بيرفع ويملا الإقرارات وينشر القواعد بنفسه |
| إعداد Firebase للصفحة | `www/firebase-config.js` و`firebase/google-services.json` (معرّفات عامة، والحماية في `firestore.rules`) |

## ٨. المفتوح
اللي مستني قرار أو تجربة في القسم ١ و[المفكرة](../TODO.md). لا يُسجّل نجاح فعلي قبل إفادة صاحب الهاتف. تُراجع إفصاحات الموقع ومتطلبات المتجر فقط عند طلب التحضير للإصدار.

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
كمّل مشروع «أوبة — رفيق المسلم» من https://github.com/islam8561/awbah-app
فرع العمل claude/gracious-pascal-p3rh50
اقرأ docs/HANDOFF.md ثم CLAUDE.md وTODO.md، وبعدها المرجع المرتبط بطلبي فقط.
ابدأ بملخّص قصير: إحنا فين، وإيه مستني قراري. وبعدين انتظر طلبي.
أي ميزة مش مكتوب وصفها في docs/mockups.md اسألني عنها وما تخمّنش.
لا تبنِ ولا تدمج ولا تنشر قبل إذني. حافظ على الهوية والوظائف والقرارات المعتمدة، ولا تُعد فحوصًا خلصت من غير سبب. خاطبني بالمصري، ونصوص أوبة بالفصحى.
```
