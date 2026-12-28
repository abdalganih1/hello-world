package com.abdalgani.daftar;

import android.content.Context;
import android.os.SystemClock;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;

/** ملفات البرنامج من الجوال نفسه: نسخة جوّا الـ APK، وفوقها آخر نسخة نزلت من الموقع. فبيفتح فوراً وبدون نت من أول مرة.
 *  files.txt فيه بصمة كل ملف: النسخة الجديدة بتنزل لمجلد لحالها، وما بتنفتح إلا إذا كل ملفاتها مطابقة. */
final class Site {
    private static final String LIST = "files.txt";
    private static final int EVERY = 5 * 60000;
    private static final String CSP = "default-src 'self'; script-src 'self' 'wasm-unsafe-eval' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";
    private final Context app;
    private final String host;
    private final File root;
    private volatile File dir;                 // null = النسخة اللي جوّا الـ APK
    private volatile Map<String, String> files;
    private File next;
    private boolean busy;
    private long last = -EVERY;

    Site(Context c, String host) {
        app = c.getApplicationContext();
        this.host = host;
        int v = 0;
        try { v = app.getPackageManager().getPackageInfo(app.getPackageName(), 0).versionCode; } catch (Exception e) { /* ما بتصير */ }
        root = new File(app.getFilesDir(), "site-" + v);   // نسخة APK جديدة بتبلّش من ملفاتها هي
        root.mkdirs();
        try {
            File d = new File(root, new String(all(new FileInputStream(new File(root, "current"))), "UTF-8"));
            files = list(all(new FileInputStream(new File(d, LIST))));
            dir = d;
        } catch (Exception e) {
            dir = null;
            try { files = list(all(app.getAssets().open(LIST))); } catch (IOException x) { files = Collections.emptyMap(); }
        }
    }

    /** null = مو ملف من ملفات البرنامج (المزامنة مثلاً)، فبيروح عالنت */
    WebResourceResponse answer(WebResourceRequest q) {
        if (!"GET".equals(q.getMethod()) || !host.equals(q.getUrl().getHost()) || q.getUrl().getPath() == null) return null;
        String p = q.getUrl().getPath();
        p = p.length() < 2 ? "index.html" : p.substring(1);
        if (!files.containsKey(p)) return null;
        String t = type(p);
        try {
            return new WebResourceResponse(t, t.startsWith("text/") ? "utf-8" : null, 200, "OK",
                p.endsWith(".html") ? Collections.singletonMap("Content-Security-Policy", CSP) : Collections.<String, String>emptyMap(), open(dir, p));
        } catch (IOException e) { return null; }
    }
    private InputStream open(File d, String p) throws IOException { return d == null ? app.getAssets().open(p) : new FileInputStream(new File(d, p)); }
    private static String type(String p) {
        return p.endsWith(".html") ? "text/html" : p.endsWith(".js") ? "text/javascript" : p.endsWith(".css") ? "text/css" : p.endsWith(".wasm") ? "application/wasm"
            : p.endsWith(".svg") ? "image/svg+xml" : p.endsWith(".png") ? "image/png" : "application/manifest+json";
    }

    /** نزلت نسخة جديدة كاملة: من هلق وطالع بتنقرا الملفات منها */
    synchronized boolean takeFresh() {
        if (next == null) return false;
        try { files = list(all(new FileInputStream(new File(next, LIST)))); } catch (IOException e) { next = null; return false; }
        dir = next;
        next = null;
        return true;
    }

    /** بينزّل آخر نسخة بالخلفية */
    synchronized void update() {
        if (busy || next != null || SystemClock.elapsedRealtime() - last < EVERY) return;
        busy = true;
        new Thread() { @Override public void run() {
            File got = null;
            boolean ok = false;
            try { got = download(); ok = true; } catch (Exception e) { /* بلا نت أو نسخة ناقصة: منضل على الموجود */ }
            synchronized (Site.this) { busy = false; if (got != null) next = got; if (ok) last = SystemClock.elapsedRealtime(); }
        } }.start();
    }
    private File download() throws Exception {
        byte[] raw = get(LIST);
        Map<String, String> want = list(raw), have = files;
        if (want.isEmpty() || !want.containsKey("index.html") || want.equals(have)) return null;
        File now = dir, d = new File(root, "v" + System.currentTimeMillis());
        try {
            for (Map.Entry<String, String> f : want.entrySet()) {
                String p = f.getKey(), sha = f.getValue();
                byte[] b = sha.equals(have.get(p)) ? all(open(now, p)) : get(p.equals("index.html") ? "" : p);
                if (!sha.equals(sha(b))) throw new IOException("incomplete " + p);
                write(new File(d, p), b);
            }
            write(new File(d, LIST), raw);
            File tmp = new File(root, "current.tmp");
            write(tmp, d.getName().getBytes("UTF-8"));
            if (!tmp.renameTo(new File(root, "current"))) throw new IOException("rename");
        } catch (Exception e) { drop(d); throw e; }
        File[] old = root.listFiles();
        if (old != null) for (File o : old) if (o.isDirectory() && !o.equals(d) && !o.equals(now)) drop(o);
        return d;
    }
    private static void write(File f, byte[] b) throws IOException {
        f.getParentFile().mkdirs();
        try (FileOutputStream o = new FileOutputStream(f)) { o.write(b); o.getFD().sync(); }
    }
    private static void drop(File f) {
        File[] in = f.listFiles();
        if (in != null) for (File x : in) drop(x);
        f.delete();
    }
    /** كل سطر: بصمة، فراغين، اسم الملف (متل sha256sum) */
    private static Map<String, String> list(byte[] raw) throws IOException {
        Map<String, String> m = new LinkedHashMap<>();
        for (String l : new String(raw, "UTF-8").split("\n")) if (l.matches("[0-9a-f]{64}  [a-z0-9_-]+(/[a-z0-9_-]+)?(\\.[a-z0-9]+)+")) m.put(l.substring(66), l.substring(0, 64));
        return m;
    }
    private static String sha(byte[] b) throws Exception {
        StringBuilder s = new StringBuilder();
        for (byte x : MessageDigest.getInstance("SHA-256").digest(b)) s.append(String.format("%02x", x));
        return s.toString();
    }
    private byte[] get(String p) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL("https://" + host + "/" + p).openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(20000);
        c.setUseCaches(false);
        try {
            if (c.getResponseCode() != 200 || !host.equals(c.getURL().getHost())) throw new IOException("HTTP");
            return all(c.getInputStream());
        } finally { c.disconnect(); }
    }
    private static byte[] all(InputStream in) throws IOException {
        try (InputStream i = in) {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] b = new byte[16384];
            for (int n; (n = i.read(b)) > 0; ) o.write(b, 0, n);
            return o.toByteArray();
        }
    }
}
