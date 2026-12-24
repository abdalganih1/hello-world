package com.abdalgani.masareef;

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
import java.util.Arrays;

/** ملفات البرنامج من الجوال نفسه: نسخة جوّا الـ APK، وفوقها آخر نسخة نزلت من الموقع. فبيفتح فوراً وبدون نت من أول مرة. */
final class Site {
    private static final String[] FILES = { "vendor/qrcode.js", "vendor/jsQR.js", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png", "index.html" };
    private static final int EVERY = 5 * 60000;
    private final Context app;
    private final String host;
    private final File dir;
    private boolean fresh, busy;
    private long last = -EVERY;

    Site(Context c, String host) {
        app = c.getApplicationContext();
        this.host = host;
        int v = 0;
        try { v = app.getPackageManager().getPackageInfo(app.getPackageName(), 0).versionCode; } catch (Exception e) { /* ما بتصير */ }
        dir = new File(app.getFilesDir(), "site-" + v);   // نسخة APK جديدة بتبلّش من ملفاتها هي
        new File(dir, "vendor").mkdirs();
    }

    /** null = مو ملف من ملفات البرنامج (المزامنة مثلاً)، فبيروح عالنت */
    WebResourceResponse answer(WebResourceRequest q) {
        if (!"GET".equals(q.getMethod()) || !host.equals(q.getUrl().getHost()) || q.getUrl().getPath() == null) return null;
        String p = q.getUrl().getPath();
        p = p.length() < 2 ? "index.html" : p.substring(1);
        if (!Arrays.asList(FILES).contains(p)) return null;
        try { return new WebResourceResponse(type(p), "utf-8", local(p)); } catch (IOException e) { return null; }
    }
    private InputStream local(String p) throws IOException {
        File f = new File(dir, p);
        return f.isFile() ? new FileInputStream(f) : app.getAssets().open(p);
    }
    private static String type(String p) {
        return p.endsWith(".html") ? "text/html" : p.endsWith(".js") ? "text/javascript" : p.endsWith(".svg") ? "image/svg+xml" : p.endsWith(".png") ? "image/png" : "application/manifest+json";
    }

    synchronized boolean takeFresh() { boolean f = fresh; fresh = false; return f; }

    /** بينزّل آخر نسخة بالخلفية. ما بيبدّل شي إلا إذا نزلت الملفات كلها كاملة */
    synchronized void update() {
        if (busy || SystemClock.elapsedRealtime() - last < EVERY) return;
        busy = true;
        new Thread() { @Override public void run() {
            boolean changed = false, ok = false;
            try { changed = download(); ok = true; } catch (Exception e) { /* بلا نت: منضل على الموجود */ }
            synchronized (Site.this) { busy = false; fresh |= changed; if (ok) last = SystemClock.elapsedRealtime(); }
        } }.start();
    }
    private boolean download() throws IOException {
        byte[][] got = new byte[FILES.length][];
        boolean changed = false;
        for (int i = 0; i < FILES.length; i++) {
            got[i] = get(FILES[i].equals("index.html") ? "" : FILES[i]);
            changed |= !Arrays.equals(got[i], all(local(FILES[i])));
        }
        if (!changed) return false;
        String html = new String(got[FILES.length - 1], "UTF-8");
        if (!html.contains("id=\"worker\"") || !html.trim().endsWith("</html>")) throw new IOException("incomplete");
        for (int i = 0; i < FILES.length; i++) {
            File tmp = new File(dir, "tmp");
            try (FileOutputStream o = new FileOutputStream(tmp)) { o.write(got[i]); o.getFD().sync(); }
            if (!tmp.renameTo(new File(dir, FILES[i]))) throw new IOException("rename");
        }
        return true;
    }
    private byte[] get(String p) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL("https://" + host + "/" + p).openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(20000);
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
