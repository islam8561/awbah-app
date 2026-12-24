package com.awbah.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.os.Bundle;

/** the full widget (WidgetUi.full / WidgetUi.tasbih) */
public class PrayerWidget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        PrayerCore.refreshWidgets(context, ids, null);
    }
    @Override
    public void onEnabled(Context context) {
        PrayerCore.refresh(context);
    }
    /** resized: rows are shown or hidden to fit the new height */
    @Override
    public void onAppWidgetOptionsChanged(Context context, AppWidgetManager manager, int id, Bundle options) {
        WidgetUi.redraw(context, new int[]{id});
    }
    @Override
    public void onDeleted(Context context, int[] ids) {
        WidgetUi.forget(context, ids);
    }
}
