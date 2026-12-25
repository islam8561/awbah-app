package com.awbah.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Wakes up at each adhan / end of iqama, after a reboot, an app update or a clock change. */
public class PrayerReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        // «جرّب الأذان بعد دقيقة»: the alarm wakes us, and the sound starts from here
        String a = intent == null ? null : intent.getAction();
        // the full widget's tasbih and its buttons: only the widget is drawn again, nothing else runs
        if (a != null && a.startsWith("com.awbah.app.TB_")) {
            WidgetUi.onAction(context, intent);
            return;
        }
        if (AzkarService.SNOOZE.equals(a)) {
            AzkarService.snooze(context, intent);
            return;
        }
        if (SalatService.STOP.equals(a)) {
            SalatService.dismiss(intent.getLongExtra("at", 0));
            return;
        }
        if (PrayerCore.ACTION_TEST.equals(a)) {
            PrayerCore.startAdhan(context, intent.getStringExtra("file"), "",
                intent.getStringExtra("title"), true, intent.getLongExtra("sched", 0), false);
            return;
        }
        // (بعد ١٧٧) إشعار مربوط بالصلاة جه وقته («قبل الأذان»، الصلاة على النبي، الضحى…): ينتشر واللي بعده يتجدول
        if (PrayerNotes.ACTION.equals(a)) { PrayerNotes.fire(context); return; }
        // (build 98) «إسكات ٣٠ دقيقة» / «إلغاء الإسكات» from the next-prayer notification
        if (PrayerCore.ACTION_MUTE.equals(a) || PrayerCore.ACTION_UNMUTE.equals(a)) {
            boolean mute = PrayerCore.ACTION_MUTE.equals(a);
            PrayerCore.setMute(context, mute ? System.currentTimeMillis() + 30 * 60000L : 0);
            if (mute) PrayerCore.hush(context);
            PrayerCore.refresh(context);
            return;
        }
        // stays alive a few seconds when a spoken reminder is due
        PrayerCore.refresh(context, goAsync(), Intent.ACTION_BOOT_COMPLETED.equals(a));
    }
}
