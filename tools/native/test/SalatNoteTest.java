package com.awbah.app;

import android.app.Application;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.media.AudioManager;
import android.net.Uri;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.annotation.Config;
import org.robolectric.annotation.LooperMode;
import org.robolectric.shadows.ShadowLooper;
import java.util.concurrent.TimeUnit;
import static org.junit.Assert.*;
import static org.robolectric.Shadows.shadowOf;

@RunWith(RobolectricTestRunner.class)
@LooperMode(LooperMode.Mode.PAUSED)
@Config(sdk=31, application=Application.class, instrumentedPackages={"com.awbah.app"},
        shadows={Sim.FgShadow.class, AudioTest.Am.class})
public class SalatNoteTest extends Sim {
    AudioManager audio;
    final String channel = "awbah-salat";

    @Override void channels() {
        NotificationChannel ch = new NotificationChannel(channel, channel, NotificationManager.IMPORTANCE_HIGH);
        ch.setSound(Uri.parse("android.resource://" + app.getPackageName() + "/raw/salat_nabi"), null);
        nm.createNotificationChannel(ch);
    }

    @Before public void prepare() throws Exception {
        boot(day0(J(read("new_full.json")), 11, 0));
        audio = (AudioManager) app.getSystemService(Context.AUDIO_SERVICE);
        audio.setRingerMode(AudioManager.RINGER_MODE_NORMAL);
        audio.setStreamVolume(AudioManager.STREAM_NOTIFICATION, 3, 0);
        AudioTest.Am.held = null;
        AudioTest.Am.failNext = 0;
    }

    void tick(long ms) {
        ShadowLooper.idleMainLooper(ms, TimeUnit.MILLISECONDS);
        pump();
    }

    Notification remind() {
        AudioTest.Am.fg0 = FgShadow.n;
        PrayerNotes.post(app, new PrayerNotes.Ev(now(), "sl", "تذكير", "اختبار", channel, "today"));
        tick(1);
        Notification note = shadowOf(nm).getNotification(7104);
        assertNotNull(note);
        assertEquals(1, nm.getActiveNotifications().length);
        return note;
    }

    @Test @Config(sdk={31,35}) public void separatePlayerAndDismiss() throws Exception {
        Notification note = remind();
        assertNotNull("Playback must be independent of system notification effects", AudioTest.Am.held);
        assertNotNull(note.deleteIntent);
        assertEquals(1, note.actions.length);
        assertEquals("إيقاف الصوت", note.actions[0].title.toString());
        assertEquals(Notification.GROUP_ALERT_SUMMARY, note.getGroupAlertBehavior());
        tick(500);
        assertNotNull(AudioTest.Am.held);
        note.deleteIntent.send();
        tick(100);
        assertNull(AudioTest.Am.held);
        assertNull(shadowOf(nm).getNotification(7104));
    }

    @Test public void eveningAdhkarAndSalatHaveSeparateSlots() throws Exception {
        org.json.JSONObject d = J(read("new_full.json"));
        long asr = d.getJSONArray("days").getJSONObject(1).getJSONArray("p").getJSONArray(3).getLong(2);
        assertEquals(asr + 60 * MIN, d.getJSONObject("azk").getJSONArray("ts").getJSONObject(1).getLong("t"));
        int count = 0;
        for (PrayerNotes.Ev ev : PrayerNotes.events(d, asr, asr + 90 * MIN, java.util.TimeZone.getDefault())) {
            if (!"sl".equals(ev.kind)) continue;
            assertEquals(asr + 65 * MIN, ev.at);
            count++;
        }
        assertEquals(1, count);
    }

    @Test public void volumeAndStopAction() throws Exception {
        remind();
        assertNotNull(AudioTest.Am.held);
        audio.setStreamVolume(AudioManager.STREAM_NOTIFICATION, 1, 0);
        tick(800);
        assertNull(AudioTest.Am.held);
        assertNotNull(shadowOf(nm).getNotification(7104));
        Notification next = remind();
        assertNotNull(AudioTest.Am.held);
        next.actions[0].actionIntent.send();
        tick(100);
        assertNull(AudioTest.Am.held);
        assertTrue(bad.toString(), bad.isEmpty());
    }

    @Test public void respectsMuteAndCalls() {
        PrayerCore.setMute(app, now() + MIN);
        remind();
        assertNull(AudioTest.Am.held);
        PrayerCore.setMute(app, 0);
        audio.setMode(AudioManager.MODE_IN_COMMUNICATION);
        remind();
        assertNull(AudioTest.Am.held);
        audio.setMode(AudioManager.MODE_NORMAL);
        remind();
        assertNotNull(AudioTest.Am.held);
        PrayerCore.hush(app);
        tick(100);
        assertNull(AudioTest.Am.held);
    }
}
