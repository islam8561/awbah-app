package com.awbah.app;

import android.webkit.JavascriptInterface;
import java.util.TimeZone;

/**
 * (١ يناير ٢٠٢٧) ساعة الهاتف للصفحة. مكوّن العرض بياخد من الهاتف اسم المنطقة بس، وقواعد التوقيت الصيفي محزومة جوّاه من يوم ما اتبنى:
 * اللي ما اتحدّثش من قبل ٢٠٢٣ ما يعرفش إن مصر رجّعت التوقيت الصيفي، فكان هيكتب كل المواقيت قبل ساعة الهاتف بساعة طول الصيف.
 * الصفحة بتسأل هنا أول ما تفتح (قبل أي سطر بيستخدم الوقت)، وwww/clock.js بيصلّح لو الهاتف أحدث. أرقام بس: مفيش أي بيانات للمستخدم.
 */
public class PageClock {
    private static final long DAY = 86400000L;

    /** فرق توقيت الهاتف عن UTC بالدقايق: [[0,120],[لحظة التغيير,180],…] من سنة فاتت لسنتين قدّام */
    @JavascriptInterface
    public String list() { return list(TimeZone.getDefault(), System.currentTimeMillis()); }

    /** نفس السؤال لأي منطقة بالاسم: الصفحة بتعرف بيه قواعد الهاتف أحدث من قواعد المكوّن ولا أقدم */
    @JavascriptInterface
    public int at(String zone, double ms) { return TimeZone.getTimeZone(zone).getOffset((long) ms) / 60000; }

    static String list(TimeZone z, long now) {
        long t = now - 400 * DAY, end = now + 800 * DAY;
        int o = z.getOffset(t);
        StringBuilder s = new StringBuilder("[[0,").append(o / 60000).append(']');
        for (; t < end; t += DAY) {
            int n = z.getOffset(t + DAY);
            if (n == o) continue;
            long a = t, b = t + DAY;      // اللحظة نفسها بالظبط بين اليومين
            while (b - a > 1) { long m = (a + b) / 2; if (z.getOffset(m) == o) a = m; else b = m; }
            s.append(",[").append(b).append(',').append(n / 60000).append(']');
            o = n;
        }
        return s.append(']').toString();
    }
}
