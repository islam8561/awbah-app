package com.awbah.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;

/** the small widget: the next prayer and its countdown (WidgetUi.small) */
public class PrayerWidgetSmall extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        PrayerCore.refreshWidgets(context, null, ids);
    }
    @Override
    public void onEnabled(Context context) {
        PrayerCore.refresh(context);
    }
}
