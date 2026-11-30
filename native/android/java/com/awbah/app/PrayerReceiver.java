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
        if (PrayerCore.ACTION_TEST.equals(a)) {
            PrayerCore.startAdhan(context, intent.getStringExtra("file"), "",
                intent.getStringExtra("title"), true, intent.getLongExtra("sched", 0), false);
            return;
        }
        // stays alive a few seconds when a spoken reminder is due
        PrayerCore.refresh(context, goAsync());
    }
}
