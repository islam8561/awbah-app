# «سمّعني»: قياس الدقة على صوت حقيقي

المنطق في `www/index.html` بين `HR-CORE` و`/HR-CORE` (دوال صافية). التجارب دي بتشغّله هو نفسه على صوت بيوصل نص ثانية نص ثانية زي الهاتف. مش في فحوص GitHub (محتاجة النموذج ٨٨ ميجا والتسجيلات)، وبتتعمل **قبل أي تعديل في المنطق ده أو في نسخة المحرّك**.

1. في فولدر مؤقت بره الريبو: `m.onnx` و`vocab.json` من [النموذج](https://huggingface.co/muhdur/tilawi-fastconformer-quran) بنفس الـ`REV` اللي في `AwbahHear.java`، وتلاوات بأسماء `<القارئ>-SSSAAA.mp3` من everyayah.com في `ea/`.
2. `python3 prep.py <الفولدر>` (محتاج `onnxruntime` و`av` و`numpy`): بيجمّع كل ٥ آيات ورا بعض، ويعمل منهم نسخ فيها كلمة محذوفة ونسخ فيها كلمة مكان كلمة.
3. `npm i onnxruntime-node@1.24.3` في الفولدر، ثم `node live.js <الفولدر> 0/3 & node live.js <الفولدر> 1/3 & …` وكل النتايج في `node live.js sum <الملفات>`.

النتيجة وقت ما اتعمل: [`docs/handoff/reviews.md`](../../docs/handoff/reviews.md) («سمّعني»). الواجهة: `tools/use/hear.js`. جزء أندرويد: `tools/native/test/HearTest.java` (ومع `HEAR_MODEL` و`HEAR_PCM` بيشغّل النموذج الحقيقي من ميكروفون وهمي).
