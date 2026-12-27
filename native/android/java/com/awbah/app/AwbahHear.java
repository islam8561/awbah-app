package com.awbah.app;

import android.Manifest;
import android.app.ActivityManager;
import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioFormat;
import android.media.AudioManager;
import android.media.AudioRecord;
import android.media.MediaRecorder;
import android.os.Build;

import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.RandomAccessFile;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.FloatBuffer;
import java.nio.LongBuffer;
import java.security.MessageDigest;
import java.util.HashMap;
import java.util.Map;

import ai.onnxruntime.OnnxTensor;
import ai.onnxruntime.OrtEnvironment;
import ai.onnxruntime.OrtSession;

/** (٢٧ ديسمبر ٢٠٢٦، طلب إسلام) «سمّعني» في صفحة الحفظ: الميكروفون ← نموذج التلاوة على الهاتف نفسه ← مقاطع الكلمات للصفحة، وهي اللي بتقارنها بالآيات.
 *  الصوت في الذاكرة بس (آخر ٢٠ ثانية): ما بيتكتبش في ملف وما بيخرجش من الهاتف. وبيقف لوحده لما التطبيق يروح للخلفية أو أي صوت تاني يشتغل.
 *  ملف النموذج (٨٨ ميجا) تنزيل اختياري مرة واحدة، في مكان النسخ الاحتياطي ما بياخدوش (noBackup) عشان ما يعدّيش حد الـ٢٥ ميجا ويوقف نسخة البيانات. */
@CapacitorPlugin(name = "AwbahHear", permissions = @Permission(alias = "mic", strings = { Manifest.permission.RECORD_AUDIO }))
public class AwbahHear extends Plugin {
    static final String REV = "e9448a0e84f3adb64c28b7a8db501dd8e0e59a84";
    static String url = "https://huggingface.co/muhdur/tilawi-fastconformer-quran/resolve/" + REV + "/fastconformer_full_mixed.onnx";
    static String sha = "4767182cd92975869f81a7e32700b14ca2b04e8dc97a15ff220a8697f4639488";
    static long size = 88307366L;
    static final int SR = 16000, FRAME = 80, BLANK = 1024;

    private volatile Thread dl;
    private volatile Run run;
    private final Object lock = new Object();
    private OrtSession session;

    private File dir() { File d = new File(getContext().getNoBackupFilesDir(), "hear"); d.mkdirs(); return d; }
    private File model() { return new File(dir(), "m1.onnx"); }
    private File part() { return new File(dir(), "m1.part"); }
    private boolean has() { return model().length() == size; }

    /** ok: الهاتف يقدر يشغّلها. الهواتف محدودة الذاكرة (Android Go) النموذج بياخد فيها جزء كبير من الذاكرة، فما بتتعرضش عليها */
    private boolean able() {
        try {
            ActivityManager am = (ActivityManager) getContext().getSystemService(Context.ACTIVITY_SERVICE);
            return am != null && !am.isLowRamDevice() && getContext().getPackageManager().hasSystemFeature("android.hardware.microphone");
        } catch (Exception e) { return false; }
    }

    @PluginMethod
    public void info(PluginCall call) {
        JSObject o = new JSObject();
        o.put("ok", able()); o.put("has", has()); o.put("size", size); o.put("part", part().length()); o.put("busy", dl != null);
        o.put("mic", getPermissionState("mic") == PermissionState.GRANTED);
        call.resolve(o);
    }

    // ---------- التنزيل: بيكمّل من مكانه لو قطع، وما بيتستعملش غير لو بصمته مطابقة بالحرف ----------
    private void dlEmit(String k, Object v) {
        JSObject o = new JSObject();
        o.put(k, v); o.put("size", size);
        notifyListeners("hearDl", o);
    }

    @PluginMethod
    public void get(PluginCall call) {
        synchronized (lock) {
            if (has() || dl != null) { call.resolve(new JSObject().put("has", has())); return; }
            Thread t = new Thread(() -> {
                String err = null;
                try { fetch(); } catch (InterruptedException e) { err = "stop"; }
                catch (NoSpace e) { err = "space"; } catch (BadFile e) { err = "bad"; } catch (Exception e) { err = "net"; }
                synchronized (lock) { dl = null; }
                if (err == null) dlEmit("end", true); else dlEmit("err", err);
            }, "awbah-hear-dl");
            dl = t;
            t.start();
        }
        call.resolve(new JSObject().put("has", false));
    }

    static class NoSpace extends IOException { }
    static class BadFile extends IOException { }

    private void fetch() throws IOException, InterruptedException {
        File p = part();
        if (p.length() > size) p.delete();
        if (dir().getUsableSpace() < size - p.length() + 40L * 1024 * 1024) throw new NoSpace();
        for (int tries = 0; p.length() < size; tries++) {
            if (Thread.interrupted()) throw new InterruptedException();
            long from = p.length();
            try { pull(p, from); } catch (IOException e) {
                if (Thread.interrupted()) throw new InterruptedException();
                if (p.length() > from) tries = 0;
                if (tries >= 3) throw e;
                Thread.sleep(1500L * (tries + 1));
            }
        }
        dlEmit("check", true);
        if (!sha.equals(hash(p))) { p.delete(); throw new BadFile(); }
        File m = model();
        m.delete();
        if (!p.renameTo(m)) throw new IOException("rename");
    }

    private void pull(File p, long from) throws IOException, InterruptedException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        try {
            c.setConnectTimeout(20000);
            c.setReadTimeout(30000);
            c.setRequestProperty("Accept-Encoding", "identity");
            if (from > 0) c.setRequestProperty("Range", "bytes=" + from + "-");
            int code = c.getResponseCode();
            if (code != 200 && code != 206) throw new IOException("http " + code);
            try (InputStream in = c.getInputStream(); RandomAccessFile f = new RandomAccessFile(p, "rw")) {
                if (code == 200) { f.setLength(0); from = 0; }     // الخادم تجاهل طلب التكملة: من الأول
                f.seek(from);
                byte[] b = new byte[65536];
                long n = from, told = 0;
                for (int r; (r = in.read(b)) > 0; ) {
                    if (Thread.interrupted()) throw new InterruptedException();
                    if (n + r > size) { f.setLength(0); throw new BadFile(); }
                    f.write(b, 0, r);
                    n += r;
                    long now = System.currentTimeMillis();
                    if (told == 0 || now - told > 300) { told = now; dlEmit("done", n); }
                }
                if (n < size) throw new IOException("cut");
            }
        } finally { c.disconnect(); }
    }

    static String hash(File f) throws IOException {
        try (InputStream in = new FileInputStream(f)) {
            MessageDigest d = MessageDigest.getInstance("SHA-256");
            byte[] b = new byte[65536];
            for (int r; (r = in.read(b)) > 0; ) d.update(b, 0, r);
            StringBuilder s = new StringBuilder();
            for (byte x : d.digest()) s.append(String.format(java.util.Locale.ROOT, "%02x", x & 255));
            return s.toString();
        } catch (java.security.NoSuchAlgorithmException e) { throw new IOException(e); }
    }

    /** إيقاف التنزيل: اللي نزل بيفضل، وبيكمّل منه المرة الجاية */
    @PluginMethod
    public void stopGet(PluginCall call) {
        Thread t = dl;
        if (t != null) t.interrupt();
        call.resolve();
    }

    @PluginMethod
    public void del(PluginCall call) {
        Thread t = dl;
        if (t != null) t.interrupt();
        end("user");
        close();
        model().delete();
        part().delete();
        call.resolve();
    }

    // ---------- الاستماع ----------
    @PluginMethod
    public void start(PluginCall call) {
        if (!able()) { call.reject("unable"); return; }
        if (!has()) { call.reject("model"); return; }
        if (getPermissionState("mic") != PermissionState.GRANTED) { requestPermissionForAlias("mic", call, "micBack"); return; }
        open(call);
    }

    @PermissionCallback
    private void micBack(PluginCall call) {
        if (call == null) return;
        if (getPermissionState("mic") == PermissionState.GRANTED) open(call); else call.reject("perm");
    }

    private void open(PluginCall call) {
        final Run r;
        synchronized (lock) {
            if (run != null && run.live) { call.reject("busy"); return; }
            r = new Run();
            r.prev = run;          // استماع قديم لسه بيقفل: الجديد يستناه
            run = r;
        }
        new Thread(() -> {
            Run old = r.prev;
            r.prev = null;
            try { if (old != null) old.done.await(8, java.util.concurrent.TimeUnit.SECONDS); } catch (InterruptedException ignored) { }
            String err = r.begin();
            if (err != null) { synchronized (lock) { if (run == r) run = null; } r.free(); call.reject(err); return; }
            call.resolve();
            r.loop();
        }, "awbah-hear").start();
    }

    /** الصفحة خلّصت من الكلام اللي قبل كده: ms من أول الاستماع */
    @PluginMethod
    public void cut(PluginCall call) {
        Run r = run;
        Double ms = call.getDouble("ms");
        if (r != null && ms != null && ms >= 0 && ms < 1e9) r.cut(ms.longValue());
        call.resolve();
    }

    @PluginMethod
    public void stop(PluginCall call) {
        end("user");
        if (Boolean.TRUE.equals(call.getBoolean("free", false))) close();
        call.resolve();
    }

    private void end(String why) {
        Run r = run;
        if (r != null) r.why(why);
    }

    /** ذاكرة النموذج بترجع للهاتف. لو نتيجة شغّالة بنستناها (synchronized)، فالجلسة ما بتتقفلش وهي في إيدها */
    private void close() {
        new Thread(() -> {
            synchronized (AwbahHear.this) {
                if (run != null && run.live) return;
                try { if (session != null) session.close(); } catch (Throwable ignored) { }
                session = null;
            }
        }, "awbah-hear-close").start();
    }

    @Override protected void handleOnPause() { end("pause"); super.handleOnPause(); }
    @Override protected void handleOnStop() { end("pause"); close(); super.handleOnStop(); }
    @Override protected void handleOnDestroy() { Thread t = dl; if (t != null) t.interrupt(); end("pause"); close(); super.handleOnDestroy(); }

    private synchronized float[][] infer(float[] x) throws Exception {
        OrtEnvironment env = OrtEnvironment.getEnvironment();
        if (session == null) {
            try (OrtSession.SessionOptions o = new OrtSession.SessionOptions()) {
                o.setIntraOpNumThreads(Math.max(1, Math.min(4, Runtime.getRuntime().availableProcessors() / 2)));
                o.addConfigEntry("session.intra_op.allow_spinning", "0");     // من غير لفّ على الفاضي: بطارية
                session = env.createSession(model().getPath(), o);
            }
        }
        FloatBuffer f = ByteBuffer.allocateDirect(x.length * 4).order(ByteOrder.nativeOrder()).asFloatBuffer();
        f.put(x).rewind();
        try (OnnxTensor a = OnnxTensor.createTensor(env, f, new long[]{1, x.length});
             OnnxTensor l = OnnxTensor.createTensor(env, LongBuffer.wrap(new long[]{x.length}), new long[]{1})) {
            Map<String, OnnxTensor> in = new HashMap<>();
            in.put("audio_signal", a);
            in.put("length", l);
            try (OrtSession.Result r = session.run(in)) { return ((float[][][]) r.get(0).getValue())[0]; }
        }
    }

    /** أعلى مقطع في كل إطار (٨٠ ملّي ثانية)، والمتكرر واحد: [رقم، بداية، نهاية، ثقة] */
    static org.json.JSONArray greedy(float[][] p, long t0) throws org.json.JSONException {
        org.json.JSONArray out = new org.json.JSONArray();
        int prev = -1, id = -1;
        long a = 0, b = 0;
        float best = 0;
        for (int i = 0; i <= p.length; i++) {
            int m = -1;
            if (i < p.length) { m = 0; for (int j = 1; j < p[i].length; j++) if (p[i][j] > p[i][m]) m = j; }
            if (m != prev) {
                if (id >= 0) out.put(new org.json.JSONArray().put(id).put(a).put(b).put(Math.round(Math.exp(best) * 1000) / 1000.0));
                id = m >= 0 && m != BLANK ? m : -1;
                a = t0 + (long) i * FRAME;
                best = -99;
            }
            if (id >= 0) { b = t0 + (long) (i + 1) * FRAME; best = Math.max(best, p[i][m]); }
            prev = m;
        }
        return out;
    }

    class Run {
        static final int KEEP = SR * 20, STEP = SR / 2;
        final float[] buf = new float[KEEP];
        int len = 0;
        long base = 0;                 // رقم أول عيّنة لسه في الذاكرة
        volatile boolean live = true;
        volatile String why = null;
        Run prev;
        final java.util.concurrent.CountDownLatch done = new java.util.concurrent.CountDownLatch(1);
        Thread mic;
        AudioRecord rec;
        AudioManager am;
        AudioFocusRequest fr;
        final AudioManager.OnAudioFocusChangeListener fl = f -> { if (f < 0) why("audio"); };

        void why(String w) { synchronized (buf) { if (why == null) why = w; live = false; buf.notifyAll(); } }

        /** null = الميكروفون شغّال */
        String begin() {
            try { infer(new float[SR]); } catch (Throwable t) { android.util.Log.w("awbah", "hear model", t); return "engine"; }
            if (!live) return "pause";
            Context c = getContext();
            if (AdhanService.inCall(c)) return "call";
            am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
            int got = AudioManager.AUDIOFOCUS_REQUEST_FAILED;
            if (am != null) {
                if (Build.VERSION.SDK_INT >= 26) {
                    fr = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT).setAudioAttributes(new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_ASSISTANT).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build())
                        .setOnAudioFocusChangeListener(fl, new android.os.Handler(android.os.Looper.getMainLooper())).build();
                    got = am.requestAudioFocus(fr);
                } else got = am.requestAudioFocus(fl, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN_TRANSIENT);
            }
            if (got != AudioManager.AUDIOFOCUS_REQUEST_GRANTED) return "call";
            try {
                int min = AudioRecord.getMinBufferSize(SR, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT);
                rec = new AudioRecord(MediaRecorder.AudioSource.VOICE_RECOGNITION, SR, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, Math.max(min, SR * 2));
                if (rec.getState() != AudioRecord.STATE_INITIALIZED) return "mic";
                rec.startRecording();
                if (rec.getRecordingState() != AudioRecord.RECORDSTATE_RECORDING) return "mic";
            } catch (SecurityException e) { return "perm"; } catch (Exception e) { return "mic"; }
            mic = new Thread(this::pump, "awbah-hear-mic");
            mic.start();
            return null;
        }

        void pump() {
            android.os.Process.setThreadPriority(android.os.Process.THREAD_PRIORITY_AUDIO);
            short[] s = new short[SR / 10];
            while (live) {
                int n = rec.read(s, 0, s.length);
                if (n < 0) { why("mic"); break; }
                add(s, n);
            }
        }

        void add(short[] s, int n) {
            synchronized (buf) {
                if (len + n > KEEP) drop(Math.max(n, SR * 5));
                for (int i = 0; i < n; i++) buf[len + i] = s[i] / 32768f;
                len += n;
                buf.notifyAll();
            }
        }

        private void drop(int k) {
            k = Math.min(k, len);
            System.arraycopy(buf, k, buf, 0, len - k);
            len -= k;
            base += k;
        }

        void cut(long ms) { synchronized (buf) { long k = ms * SR / 1000 - base; if (k > 0) drop((int) Math.min(k, len)); } }

        /** نتيجة كل نص ثانية صوت جديد، أو أول ما الهاتف يخلّص اللي قبلها لو أبطأ */
        void loop() {
            long seen = 0;
            try {
                while (live) {
                    float[] x;
                    long t0;
                    float top = 0;
                    synchronized (buf) {
                        while (live && base + len - seen < STEP) buf.wait(1000);
                        if (!live) break;
                        int fresh = (int) Math.min(len, base + len - seen);
                        for (int i = len - fresh; i < len; i++) top = Math.max(top, Math.abs(buf[i]));
                        seen = base + len;
                        x = java.util.Arrays.copyOf(buf, len);
                        t0 = base * 1000 / SR;
                    }
                    if (x.length < STEP) continue;
                    long w = System.nanoTime();
                    org.json.JSONArray ids = greedy(infer(x), t0);
                    JSObject o = new JSObject();
                    o.put("ids", ids);
                    o.put("t0", t0);
                    o.put("t1", t0 + x.length * 1000L / SR);
                    o.put("top", top);
                    o.put("ms", (System.nanoTime() - w) / 1000000);
                    if (live) notifyListeners("hear", o);
                }
            } catch (Throwable t) { android.util.Log.w("awbah", "hear", t); why("engine"); }
            free();
            synchronized (lock) { if (run == this) run = null; }
            JSObject o = new JSObject();
            o.put("why", why);
            notifyListeners("hearEnd", o);
        }

        void free() {
            live = false;
            try { if (rec != null) rec.stop(); } catch (Exception ignored) { }
            try { if (mic != null) mic.join(2000); } catch (InterruptedException ignored) { }     // القراية تخلص قبل ما الميكروفون يتقفل
            try { if (rec != null) rec.release(); } catch (Exception ignored) { }
            try {
                if (am != null) { if (Build.VERSION.SDK_INT >= 26) { if (fr != null) am.abandonAudioFocusRequest(fr); } else am.abandonAudioFocus(fl); }
            } catch (Exception ignored) { }
            synchronized (buf) { java.util.Arrays.fill(buf, 0f); len = 0; }
            done.countDown();
        }
    }
}
