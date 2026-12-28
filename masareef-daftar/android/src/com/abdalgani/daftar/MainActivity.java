package com.abdalgani.daftar;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.speech.RecognizerIntent;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONArray;

/** نافذة خفيفة للموقع: بتستعمل WebView الموجود بالجوال، فالملف صغير وتحديثات البرنامج بتوصل من الموقع لحالها. */
public class MainActivity extends Activity {
    private static final String HOST = "masareef-daftar.pages.dev", HOME = "https://" + HOST + "/";
    private static final int CAMERA = 1, PICK = 2, SAVE = 3, VOICE = 4, MIN_WEBVIEW = 80;
    private static long lastGone = -60000;
    private WebView web;
    private Site site;
    private long leftAt;
    private PermissionRequest cameraAsk;
    private ValueCallback<Uri[]> picking;
    private String saving;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        site = new Site(this, HOST);
        web = new WebView(this);
        web.setBackgroundColor(0xFFF3F5FA);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        String ua = s.getUserAgentString();
        s.setUserAgentString(ua + " DaftarApp/1");
        web.addJavascriptInterface(new Object() {
            @JavascriptInterface public void save(final String name, final String text) {
                runOnUiThread(new Runnable() { @Override public void run() { askWhereToSave(name, text); } });
            }
            @JavascriptInterface public void share(final String text) {
                runOnUiThread(new Runnable() { @Override public void run() {
                    try { startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text), null)); } catch (Exception e) { say("ما في برنامج للإرسال"); }
                } });
            }
            @JavascriptInterface public boolean hears() { return speech("ar").resolveActivity(getPackageManager()) != null; }
            @JavascriptInterface public void listen(final String lang) {
                runOnUiThread(new Runnable() { @Override public void run() {
                    try { startActivityForResult(speech(lang), VOICE); } catch (Exception e) { heard(null); }
                } });
            }
        }, "DaftarApp");
        web.setWebViewClient(new WebViewClient() {
            @SuppressWarnings("deprecation")
            @Override public boolean shouldOverrideUrlLoading(WebView v, String url) {
                if (ours(Uri.parse(url)) && !url.endsWith(".apk")) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception e) { /* ما في برنامج بيفتحه */ }
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) { return site.answer(q); }
            /* الجوال الضعيف ممكن يسكّر محرّك الصفحة ليفضّي ذاكرة. بدون هالدالة بيسكّر التطبيق كله، فمنفتحها من جديد (البيانات محفوظة) */
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                ((ViewGroup) v.getParent()).removeView(v);
                v.destroy();
                long now = SystemClock.elapsedRealtime();
                boolean again = now - lastGone < 15000;
                lastGone = now;
                if (again) finish(); else recreate();
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onPermissionRequest(PermissionRequest ask) {
                boolean video = false;
                for (String r : ask.getResources()) video |= PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(r);
                if (!video || !ours(ask.getOrigin())) { ask.deny(); return; }
                if (Build.VERSION.SDK_INT < 23 || checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) { grant(ask); return; }
                cameraAsk = ask;
                requestPermissions(new String[] { Manifest.permission.CAMERA }, CAMERA);
            }
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> done, FileChooserParams p) {
                if (picking != null) picking.onReceiveValue(null);
                picking = done;
                try {
                    startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), PICK);
                } catch (Exception e) { picking = null; return false; }
                return true;
            }
        });
        Matcher m = Pattern.compile("Chrome/(\\d+)").matcher(ua);
        if (m.find() && Integer.parseInt(m.group(1)) < MIN_WEBVIEW) {
            page("لازم تحديث صغير", "محرّك العرض بهالجوال قديم. حدّث «Android System WebView» من متجر Play وارجع افتح التطبيق.",
                "https://play.google.com/store/apps/details?id=com.google.android.webview", "فتح المتجر");
        } else open(getIntent());
    }

    private static boolean ours(Uri u) { return u != null && "https".equals(u.getScheme()) && HOST.equals(u.getHost()); }
    private static void grant(PermissionRequest ask) { ask.grant(new String[] { PermissionRequest.RESOURCE_VIDEO_CAPTURE }); }

    private void open(Intent i) {
        /* رابط الباركود بينفتح مرة وحدة: ما بينعاد إذا رجع التطبيق من القائمة أو انفتح من جديد */
        Uri u = i == null || (i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0 ? null : i.getData();
        if (i != null) i.setData(null);
        /* الرقم بيخلي الصفحة تنفتح من جديد، لأن تغيير اللي بعد # لحاله ما بيعيد تحميلها */
        web.loadUrl(ours(u) && u.getEncodedFragment() != null ? HOME + "?t=" + SystemClock.elapsedRealtime() + "#" + u.getEncodedFragment() : HOME);
    }
    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); if (i.getData() != null) open(i); }

    private void page(String title, String text, String url, String button) {
        web.loadDataWithBaseURL(null, "<!doctype html><html dir=rtl lang=ar><meta name=viewport content='width=device-width'><body style='font:17px/1.8 sans-serif;padding:22vh 24px 0;text-align:center;background:#f3f5fa;color:#0f172a'><h2>"
            + title + "</h2><p>" + text + "</p><a href='" + url + "' style='display:block;margin-top:24px;padding:14px;border-radius:14px;background:#2f4bc7;color:#fff;font-weight:bold;text-decoration:none'>" + button + "</a>", "text/html", "utf-8", null);
    }

    private static Intent speech(String lang) {
        return new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang).putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5);
    }
    private void heard(List<String> texts) {
        web.evaluateJavascript("window.daftarHeard&&daftarHeard(" + new JSONArray(texts == null ? new ArrayList<String>() : texts) + ")", null);
    }
    private void askWhereToSave(String name, String text) {
        saving = text;
        try {
            startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, name), SAVE);
        } catch (Exception e) { saving = null; say("ما في برنامج ملفات على هالجوال"); }
    }
    private void say(String s) { Toast.makeText(this, s, Toast.LENGTH_LONG).show(); }

    @Override protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code, result, data);
        Uri u = result == RESULT_OK && data != null ? data.getData() : null;
        if (code == VOICE) heard(result == RESULT_OK && data != null ? data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS) : null);
        if (code == PICK && picking != null) { picking.onReceiveValue(u == null ? null : new Uri[] { u }); picking = null; }
        if (code == SAVE) {
            if (u != null && saving != null) {
                try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(saving.getBytes("UTF-8")); say("انحفظ الملف ✅"); }
                catch (Exception e) { say("ما انحفظ الملف"); }
            }
            saving = null;
        }
    }
    @Override public void onRequestPermissionsResult(int code, String[] p, int[] r) {
        if (code != CAMERA || cameraAsk == null) return;
        if (r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED) grant(cameraAsk); else cameraAsk.deny();
        cameraAsk = null;
    }
    @Override protected void onDestroy() { super.onDestroy(); web.destroy(); }
    @Override protected void onPause() { super.onPause(); web.onPause(); leftAt = SystemClock.elapsedRealtime(); }
    @Override protected void onResume() {
        super.onResume();
        web.onResume();
        /* رجع بعد غياب ونزلت نسخة جديدة من البرنامج: منفتحها */
        if (leftAt > 0 && SystemClock.elapsedRealtime() - leftAt > 10 * 60000 && site.takeFresh()) web.reload();
        site.update();
    }
    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else moveTaskToBack(true); }
}
