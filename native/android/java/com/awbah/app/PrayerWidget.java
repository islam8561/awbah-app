package com.awbah.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;

public class PrayerWidget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        PrayerCore.refresh(context);
    }
    @Override
    public void onEnabled(Context context) {
        PrayerCore.refresh(context);
    }
}
