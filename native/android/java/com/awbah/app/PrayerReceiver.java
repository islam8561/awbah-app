package com.awbah.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Wakes up at each adhan / end of iqama, after a reboot, an app update or a clock change. */
public class PrayerReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        // stays alive a few seconds when a spoken reminder is due
        PrayerCore.refresh(context, goAsync());
    }
}
