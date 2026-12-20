# سجل البناءات القديمة

> اتنقل من `CLAUDE.md` بالحرف (٢١ ديسمبر ٢٠٢٦). ده تاريخ بس؛ أي قرار ساري موجود في `CLAUDE.md` أو `docs/reader-library.md`.

## دمج `test/all` (١١ ديسمبر ٢٠٢٦)

فرع `test/all` = `test/v128` + `test/library-1` في بناء واحد، عشان إسلام يجرّب الاتنين بـAPK واحد.
- **التعارضات اللي اتحلّت:** `www/index.html` (٣ مواضع: معالج زرار الرجوع، سطر `#shTo` في نافذة المشاركة، ودالة `route()`)، `AwbahNativePlugin.java` (الاتنين ضافوا دوال في نفس المكان — اتسابوا الاتنين)، و`TODO.md`/`FEATURES.md` (وثائق).
- **`route()`:** قائمة الشاشات بقت فيها `library` ومعاها سطر `renderLibrary()`، وفضلت حماية `A.mark` بتاعة ١٢٨ زي ما هي.
- **زرار الرجوع:** قايمة `BK` بتاعة ١٢٨ زي ما هي، وقبلها سطر `#libReader` (يقفل القارئ الأول).
- **`bnLists()`:** كان فيه غلطة في `test/library-1`: `bar=main.slice(0,6)` و`more=main.slice(5)`، فـ«الصلاة» كانت بتظهر في الشريط وفي «المزيد» كمان. اتصلحت لـ`slice(6)`. **عدد أزرار الشريط ما اتغيّرش (٦).**
- **قبل أي دمج جاي:** شغّل التطبيق في متصفح حقيقي على ٣٢٠ و٣٩٠ و٧٦٨ و١٠٢٤ بكسل، وعلى «حجم خط الواجهة» ١٣٠٪، وتأكد إن `document.documentElement.scrollWidth == innerWidth` في كل الشاشات، وإن مفيش خطأ في الكونسول.

## بناء ١٣٩ (١١ ديسمبر ٢٠٢٦)
- **الفرع:** `dev/awbah-138` @ `bc78c6e` (كل تصليحات القارئ + البنود السبعة + شيت مشاركة الاقتباس بالقالبين). البناء اتصدّر من `test/v139`.
- **رقم البناء = رقم التشغيل:** الـworkflow بيحط `versionCode = github.run_number` و`versionName = 1.0.<run_number>`، فمفيش داعي لتغيير النسخة في الكود.
- **الـrelease:** الـworkflow بينشر release تلقائي على `main` بس (`if: github.ref == 'refs/heads/main'`)، فبناء الفروع بيطلع artifact اسمه `awbah` (فيه `awbah.apk` و`awbah.aab`)، والـrelease بيتعمل بعد كده بـAPI على نفس الكوميت.
- **الملفات اللي لازم تفضل ثابتة:** `www/audio/adhan/*` مش بتتغيّر (إسلام قال الأصوات الحالية كويسة).

## بناء ١٤٢ (١١ ديسمبر)
- **من:** `dev/awbah-138` @ `fe2a0b6`، اتبنى على فرع `test/v142` (الـworkflow بيبني على `main` و`test/**`)، run 142 = https://github.com/islam8561/awbah-app/actions/runs/48881888106 — `versionCode 142` / `versionName "1.0.142"`، BUILD SUCCESSFUL.
- **الـrelease:** https://github.com/islam8561/awbah-app/releases/tag/build-142 — الملفات: `awbah.apk` و`awbah.aab`. الـworkflow بينشر تلقائي على `main` بس، فاتعمل بالـAPI على نفس الكوميت.
- **لازم full sha في `target_commitish`:** لو بعتّه ٧ حروف بيرجع 422 «tag_name is not a valid tag» (مضلّل). استخدم `rev-parse HEAD` كامل + `Content-Type: application/json`.
- **التوقيع (قديم):** كان debug لحد ١٦١؛ من ١٦٢ موقّع بمفتاح الإصدار.

