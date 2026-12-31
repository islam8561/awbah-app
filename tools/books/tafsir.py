#!/usr/bin/env python3
"""كتابين التفسير في «مكتبة أوبة»: «المختصر في تفسير القرآن الكريم» و«تفسير السعدي».

المصادر (بتتنزّل يدوي قبل التشغيل، ومش بتتحفظ في المشروع):
  المختصر: واجهة quranenc.com الرسمية، arabic_mokhtasar إصدار 1.0.0، ملف لكل سورة s1.json … s114.json
           https://quranenc.com/api/v1/translation/sura/arabic_mokhtasar/<رقم السورة>
           الشروط: من غير تعديل، مع ذكر الناشر والمصدر ورقم الإصدار.
  السعدي:  https://quranpedia.net/dumps/tafsir-book-3.json.gz (الرخصة في quranpedia.net/dumps/LICENSE.md:
           النشر مسموح مع ذكر المصدر برابطه وتاريخ النسخة)

التشغيل: python3 -I tools/books/tafsir.py <فولدر المختصر> <ملف السعدي>
"""
import collections, gzip, json, os, re, sys
from unicodedata import normalize

RT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')
Q = json.load(open(RT + '/www/data/quran.json', encoding='utf8'))
QM = json.loads(re.search(r'^const QM=(\{.*?\});', open(RT + '/www/index.html', encoding='utf8').read(), re.M)[1])
NAMES = [n for n in QM['N'] if n]
assert len(NAMES) == 114
OUT = RT + '/docs/books/'


def fold(s):
    """شكل موحّد للمقارنة بالمصحف: من غير تشكيل ولا فروق الرسم الإملائي والعثماني"""
    s = re.sub(r'[^\u0621-\u064a\u0671 ]', '', s)
    s = re.sub(r'\bأن لا\b', 'ألا', s)
    s = re.sub(r'\bفإن لم\b', 'فإلم', s)
    s = re.sub(r'\bعن ما\b', 'عما', re.sub(r'\bمن ما\b', 'مما', s)).replace(' ', '')
    s = s.replace('مسيطر', 'مصيطر').replace('يدعوالداع', 'يدعالداع')
    s = re.sub(r'[أإآٱءاىيؤئ]', '', s).replace('ة', 'ت')
    return re.sub(r'(.)\1+', r'\1', s)


VERSES = [re.sub(r'\s*[٠-٩]+$', '', t) for t in Q['t']]
MUSHAF = [re.sub(r'(.)\1+', r'\1', ''.join(fold(x) for x in v)) for v in (Q['e'], VERSES)]
BASMALA = fold('بسم الله الرحمن الرحيم')


def is_verse(q):
    q = re.sub(r'\[[^\]]*\]', '*', q)
    parts = [fold(p) for p in re.split(r'\*|\.\.+|…', q)]
    if parts == [BASMALA]:
        return True
    parts = [p[len(BASMALA):] if p.startswith(BASMALA) else p for p in parts]
    return any(parts) and all(not p or p in MUSHAF[0] or p in MUSHAF[1] for p in parts)


def save(book):
    p = OUT + book['id'] + '.json'
    with open(p, 'w', encoding='utf8') as f:
        json.dump(book, f, ensure_ascii=False, separators=(',', ':'))
    print(book['id'], len(book['chapters']), 'سورة', sum(len(c['items']) for c in book['chapters']), 'فقرة', os.path.getsize(p))


def mokhtasar(folder):
    k, chapters = 0, []
    for s in range(1, 115):
        rows = json.load(open(f'{folder}/s{s}.json', encoding='utf8'))['result']
        items = []
        for i, r in enumerate(rows):
            assert (int(r['sura']), int(r['aya'])) == (s, i + 1) and r['translation'].strip(), (s, i)
            items.append({'t': Q['e'][k], 'f': r['translation']})
            k += 1
        chapters.append({'n': s, 'title': 'سورة ' + NAMES[s - 1], 'items': items})
    assert k == 6236
    save({'id': 'mokhtasar', 'title': 'المختصر في تفسير القرآن الكريم', 'author': 'مركز تفسير للدراسات القرآنية',
          'credit': 'الناشر: مركز تفسير للدراسات القرآنية. المصدر: QuranEnc.com، الإصدار 1.0.0، بلا تعديل', 'q': 1, 'chapters': chapters})


# تصحيح أخطاء في الملف نفسه، كل واحد متشاف لوحده: (سورة، آية، الموجود، الصح)
FIX = [
    # الآية نفسها مكتوبة صح قبلها بسطر، وهنا «إلا» ساقطة
    (53, 39, '﴿وَأَنْ لَيْسَ لِلإنْسَانِ مَا سَعَى﴾', '﴿وَأَنْ لَيْسَ لِلإنْسَانِ إِلا مَا سَعَى﴾'),
    # أخطاء كتابة في نص الآية (الصح من المصحف)
    (79, 42, 'لا تأتيكم إلا بغته', 'لا تأتيكم إلا بغتة'),
    (55, 35, 'فلا تنصران فبأي', 'فلا تنتصران فبأي'),
    # أقواس الآية مقلوبة: الشرح جوّه والآية بره
    (8, 60, 'فهو واجب ﴿وقوله:﴾ تُرْهِبُونَ بِهِ عَدُوَّ اللَّهِ وَعَدُوَّكُمْ ﴿ممن تعلمون أنهم أعداؤكم.﴾ وَآخَرِينَ مِنْ دُونِهِمْ لا تَعْلَمُونَهُمُ ﴿ممن سيقاتلونكم بعد هذا الوقت الذي يخاطبهم الله به﴾ اللَّهُ يَعْلَمُهُمْ ﴿فلذلك',
     'فهو واجب. وقوله: ﴿تُرْهِبُونَ بِهِ عَدُوَّ اللَّهِ وَعَدُوَّكُمْ﴾ ممن تعلمون أنهم أعداؤكم. ﴿وَآخَرِينَ مِنْ دُونِهِمْ لا تَعْلَمُونَهُمُ﴾ ممن سيقاتلونكم بعد هذا الوقت الذي يخاطبهم الله به ﴿اللَّهُ يَعْلَمُهُمْ﴾ فلذلك'),
    (8, 60, 'مرغبا في ذلك:﴾ وَمَا تُنْفِقُوا مِنْ شَيْءٍ فِي سَبِيلِ اللَّهِ ﴿قليلا كان أو كثيرا﴾ يُوَفَّ إِلَيْكُمْ ﴿أجره',
     'مرغبا في ذلك: ﴿وَمَا تُنْفِقُوا مِنْ شَيْءٍ فِي سَبِيلِ اللَّهِ﴾ قليلا كان أو كثيرا ﴿يُوَفَّ إِلَيْكُمْ﴾ أجره'),
    (8, 60, 'أضعاف كثيرة.﴾ وَأَنْتُمْ لا تُظْلَمُونَ أي:', 'أضعاف كثيرة. ﴿وَأَنْتُمْ لا تُظْلَمُونَ﴾ أي:'),
    (23, 72, 'أجرا} فَهُمْ مِنْ مَغْرَمٍ مُثْقَلُونَ ﴿يتكلفون', 'أجرا ﴿فَهُمْ مِنْ مَغْرَمٍ مُثْقَلُونَ﴾ يتكلفون'),
    (23, 72, 'ليس الأمر كذلك﴾ فَخَرَاجُ رَبِّكَ خَيْرٌ وَهُوَ خَيْرُ الرَّازِقِينَ ﴿وهذا كما قال الأنبياء لأممهم:﴾',
     'ليس الأمر كذلك ﴿فَخَرَاجُ رَبِّكَ خَيْرٌ وَهُوَ خَيْرُ الرَّازِقِينَ﴾ وهذا كما قال الأنبياء لأممهم:'),
]


def clean(s, a, t, seen_fix, soft):
    notes = 'foot-notes' in t
    t = t.replace('\r', '').replace('\n', ' ')
    t = re.sub(r'<div class="foot-notes">.*?</div>', '', t)           # هوامش فروق النسخ الخطية
    t = re.sub(r"<table class='poem'>.*?(</table>|</td>)", '', t) if (s, a) == (11, 116) else t
    t = re.sub(r'</?span[^>]*>', '', t)
    if notes:
        t = re.sub(r'\s?\([٠-٩]{1,2}\)', '', t)
    t = re.sub(r'\s?-\[[٠-٩]+\]-', '', t)                              # أرقام صفحات المطبوع
    t = re.sub(r'\s+', ' ', t)
    for i, (fs, fa, old, new) in enumerate(FIX):
        if fs == s and normalize('NFC', old) in normalize('NFC', t):   # ترتيب الشدّة والحركة بيفرق بين الملف والمكتوب هنا
            t = normalize('NFC', t).replace(normalize('NFC', old), normalize('NFC', new))
            seen_fix.add(i)
    t = re.sub(r'\{\s*([٠-٩]+)\s*(?:[-–،]\s*([٠-٩]+)\s*)?\}', lambda m: '(' + m[1] + (' - ' + m[2] if m[2] else '') + ')', t)
    t = re.sub(r'\{([^{}]*)\}', r'﴿\1﴾', t)

    def verse(m):
        d = re.fullmatch(r'\s*([٠-٩]+)\s*(?:[-–،]\s*([٠-٩]+)\s*)?', m[1])
        if d:                                                            # أرقام آيات بين قوسين آية
            return '(' + d[1] + (' - ' + d[2] if d[2] else '') + ')'
        if is_verse(m[1]):
            return m[0]
        soft.append((s, a, m[1].strip()))
        return '«' + m[1].strip() + '»'
    t = re.sub(r'﴿([^﴾]*)﴾', verse, t)
    out = []
    for p in re.split(r'<br ?/?>|</?(?:h3|p|div|strong|table|tr|td)[^>]*>', t):
        p = re.sub(r'\s+', ' ', p).strip()
        p = re.sub(r'^X\s+', '', p)
        if re.search(r'[\u0621-\u064a]', p):
            out.append(p)
    return out


def saadi(src):
    d = json.load(gzip.open(src, 'rt', encoding='utf8'))
    by = collections.defaultdict(list)
    for a in sorted(d['ayahs'], key=lambda a: (a['surah'], a['ayah'])):
        for c in a['content']:
            by[a['surah']].append((a['ayah'], c['text']))
    fixed, soft, dup, chapters = set(), [], [], []
    for s in range(1, 115):
        raw, seen, items = set(), set(), []
        for a, t in by[s]:
            if t in raw or (s == 103 and '(١ - ٩)' in t.replace('{', '(').replace('}', ')')):   # الهمزة مكررة تحت العصر
                continue
            raw.add(t)
            for p in clean(s, a, t, fixed, soft):
                k = re.sub(r'[^\u0621-\u064a]', '', p)
                if len(k) > 40 and k in seen:
                    dup.append((s, a, p[:60]))
                    continue
                seen.add(k)
                items.append({'t': p})
        assert items, s
        chapters.append({'n': s, 'title': 'سورة ' + NAMES[s - 1], 'items': items})
    assert fixed == set(range(len(FIX))), ('تصحيح ما لقاش مكانه', set(range(len(FIX))) - fixed)
    print('اقتباسات اتغيّرت أقواسها (مش نص آية بالحرف):', len(soft), '· فقرات مكررة اتشالت:', len(dup))
    if os.environ.get('SHOW'):
        for x in soft + dup:
            print(x)
    save({'id': 'saadi', 'title': 'تفسير السعدي', 'author': 'عبد الرحمن بن ناصر السعدي',
          'credit': '«تيسير الكريم الرحمن في تفسير كلام المنان». المصدر: الموسوعة القرآنية https://quranpedia.net، نسخة ' + d['license']['version'] + '، بلا هوامش فروق النسخ', 'chapters': chapters})


if __name__ == '__main__':
    mokhtasar(sys.argv[1])
    saadi(sys.argv[2])
