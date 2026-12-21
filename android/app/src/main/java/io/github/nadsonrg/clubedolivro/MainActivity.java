package io.github.nadsonrg.clubedolivro;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import androidx.core.content.FileProvider;

import java.io.File;
import java.io.FileOutputStream;

/**
 * Clube do Livro para Android: abre o site do clube numa janela própria, em tela cheia,
 * sem barra de navegador. Login, leitura sem internet e atualizações vêm do próprio site.
 * Links para outros sites abrem no navegador do celular.
 */
public class MainActivity extends Activity {
    static final String HOST = "nadsonrg.github.io";
    static final String START = "https://" + HOST + "/clube-do-livro/";
    static final int PICK = 7;

    WebView web;
    FrameLayout root;
    View fullView;
    WebChromeClient.CustomViewCallback fullCb;
    ValueCallback<Uri[]> pickCb;

    static boolean ours(Uri u) {
        return u != null && "https".equals(u.getScheme()) && HOST.equals(u.getHost())
                && u.getPath() != null && u.getPath().startsWith("/clube-do-livro");
    }

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        root = new FrameLayout(this);
        root.setBackgroundColor(Color.parseColor("#F5EFE6"));
        web = new WebView(this);
        root.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setSupportMultipleWindows(false);
        s.setUserAgentString(s.getUserAgentString() + " ClubeDoLivroAndroid/1");
        web.addJavascriptInterface(new Ponte(), "CDLAndroid");

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (ours(u)) return false;
                abrirFora(u);
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            // botão de tela cheia do leitor e vídeos
            @Override
            public void onShowCustomView(View view, CustomViewCallback cb) {
                if (fullView != null) { cb.onCustomViewHidden(); return; }
                fullView = view; fullCb = cb;
                root.addView(view, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
                barras(false);
            }
            @Override
            public void onHideCustomView() { sairTelaCheia(); }

            // enviar livro (admin) e foto de perfil
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (pickCb != null) pickCb.onReceiveValue(null);
                pickCb = cb;
                try { startActivityForResult(p.createIntent(), PICK); }
                catch (ActivityNotFoundException e) { pickCb = null; return false; }
                return true;
            }
        });

        Uri in = getIntent() != null ? getIntent().getData() : null;
        if (saved != null) web.restoreState(saved);
        else web.loadUrl(ours(in) ? in.toString() : START);
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        Uri u = i.getData();
        if (ours(u)) web.loadUrl(u.toString());
    }

    void abrirFora(Uri u) {
        try { startActivity(new Intent(Intent.ACTION_VIEW, u)); }
        catch (ActivityNotFoundException e) { Toast.makeText(this, "Nenhum app abre este link.", Toast.LENGTH_SHORT).show(); }
    }

    void barras(boolean show) {
        if (android.os.Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c == null) return;
            if (show) c.show(WindowInsets.Type.systemBars());
            else { c.hide(WindowInsets.Type.systemBars()); c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(show ? View.SYSTEM_UI_FLAG_VISIBLE
                    : View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        }
    }

    void sairTelaCheia() {
        if (fullView == null) return;
        root.removeView(fullView); fullView = null;
        if (fullCb != null) fullCb.onCustomViewHidden();
        fullCb = null;
        barras(true);
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        if (req == PICK && pickCb != null) {
            pickCb.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(res, data));
            pickCb = null;
            return;
        }
        super.onActivityResult(req, res, data);
    }

    @Override
    public void onBackPressed() {
        if (fullView != null) { sairTelaCheia(); return; }
        if (web.canGoBack()) { web.goBack(); return; }
        super.onBackPressed();
    }

    @Override
    protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }

    @Override
    protected void onPause() { super.onPause(); web.onPause(); }

    @Override
    protected void onResume() { super.onResume(); web.onResume(); }

    /** Compartilhar a imagem de um trecho no WhatsApp etc. (o navegador interno não tem compartilhamento). */
    class Ponte {
        /** Tela acesa enquanto a pessoa lê (o site desliga depois de 15 min sem tocar). */
        @JavascriptInterface
        public void keepAwake(boolean on) {
            runOnUiThread(() -> {
                if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }

        /** Compartilhar a imagem: alvo "" abre a lista do celular; "instagram" e "whatsapp" vão direto. */
        @JavascriptInterface
        public boolean shareTo(String dataUrl, String text, String alvo) {
            String pkg = "instagram".equals(alvo) ? "com.instagram.android" : "whatsapp".equals(alvo) ? "com.whatsapp" : null;
            if (pkg != null && !instalado(pkg)) {
                if ("whatsapp".equals(alvo) && instalado("com.whatsapp.w4b")) pkg = "com.whatsapp.w4b";
                else return false;
            }
            return enviar(dataUrl, "instagram".equals(alvo) ? null : text, pkg);
        }

        @JavascriptInterface
        public void shareImage(String dataUrl, String text) { enviar(dataUrl, text, null); }
    }

    boolean instalado(String pkg) {
        try { getPackageManager().getPackageInfo(pkg, 0); return true; }
        catch (Exception e) { return false; }
    }

    boolean enviar(String dataUrl, String text, String pkg) {
            try {
                if (dataUrl == null || !dataUrl.startsWith("data:image/png;base64,") || dataUrl.length() > 20_000_000) return false;
                byte[] png = Base64.decode(dataUrl.substring(dataUrl.indexOf(',') + 1), Base64.DEFAULT);
                File dir = new File(getCacheDir(), "compartilhar");
                if (!dir.exists() && !dir.mkdirs()) return false;
                File f = new File(dir, "clube-do-livro.png");
                try (FileOutputStream o = new FileOutputStream(f)) { o.write(png); }
                Uri u = FileProvider.getUriForFile(MainActivity.this, "io.github.nadsonrg.clubedolivro.files", f);
                Intent i = new Intent(Intent.ACTION_SEND).setType("image/png")
                        .putExtra(Intent.EXTRA_STREAM, u)
                        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                if (text != null && !text.isEmpty()) i.putExtra(Intent.EXTRA_TEXT, text);
                if (pkg != null) i.setPackage(pkg);
                Intent go = pkg != null ? i : Intent.createChooser(i, "Compartilhar");
                runOnUiThread(() -> {
                    try { startActivity(go); }
                    catch (ActivityNotFoundException e) { Toast.makeText(MainActivity.this, "Não deu para abrir o app.", Toast.LENGTH_SHORT).show(); }
                });
                return true;
            } catch (Exception e) {
                runOnUiThread(() -> Toast.makeText(MainActivity.this, "Não deu para compartilhar.", Toast.LENGTH_SHORT).show());
                return false;
            }
    }
}
