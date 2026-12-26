package br.cruzalume.app;

import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/** Funções nativas que o jogo chama por window.CruzalumeNativo (ver js/nucleo/cofre.js e js/telas/atualizacao.js). */
public class Ponte implements Runnable {
    /** Só baixa APK das versões publicadas no GitHub do próprio Cruzalume. */
    static final String ORIGEM = "https://github.com/HugoDalboni/cruzalume/releases/download/";

    private final Activity tela;
    private final WebView web;
    private final SharedPreferences dados;
    private volatile boolean baixando = false;

    Ponte(Activity tela, WebView web) {
        this.tela = tela;
        this.web = web;
        this.dados = tela.getSharedPreferences("cruzalume", 0);
    }

    @JavascriptInterface
    public String ler(String chave) {
        return dados.getString(chave, "");
    }

    /** commit() só retorna depois de gravar no disco; por isso não usamos apply(). */
    @JavascriptInterface
    public boolean gravar(String chave, String valor) {
        return dados.edit().putString(chave, valor).commit();
    }

    @JavascriptInterface
    public void sair() {
        tela.runOnUiThread(this);
    }

    @Override
    public void run() {
        tela.finish();
    }

    /* ---------- Atualização ---------- */

    /** O jogo usa isso para saber se está no app (e não no navegador). */
    @JavascriptInterface
    public boolean podeAtualizar() {
        return true;
    }

    /** Baixa o APK novo em segundo plano e abre a tela de instalação do Android. */
    @JavascriptInterface
    public void atualizar(final String url) {
        if (url == null || !url.startsWith(ORIGEM) || !url.endsWith(".apk") || url.contains("..")) {
            avisar("CL.atualizacao.fim(false)");
            return;
        }
        if (baixando) return;
        baixando = true;
        new Thread(() -> {
            try {
                File apk = ArquivoApk.arquivo(tela);
                apk.getParentFile().mkdirs();
                baixar(url, apk);
                Intent i = new Intent(Intent.ACTION_VIEW);
                i.setDataAndType(Uri.parse("content://" + ArquivoApk.AUTORIDADE + "/cruzalume.apk"), ArquivoApk.TIPO);
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                tela.runOnUiThread(() -> tela.startActivity(i));
                avisar("CL.atualizacao.fim(true)");
            } catch (Exception e) {
                avisar("CL.atualizacao.fim(false)");
            } finally {
                baixando = false;
            }
        }).start();
    }

    private void baixar(String url, File destino) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setInstanceFollowRedirects(true);   // o GitHub redireciona para o servidor de arquivos dele (também https)
        c.setConnectTimeout(15000);
        c.setReadTimeout(30000);
        if (c.getResponseCode() != 200) throw new Exception("HTTP " + c.getResponseCode());
        long total = c.getContentLengthLong(), lido = 0;
        int ultimo = -1;
        try (InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(destino)) {
            byte[] b = new byte[64 * 1024];
            for (int n; (n = in.read(b)) > 0; ) {
                out.write(b, 0, n);
                lido += n;
                int pct = total > 0 ? (int) (lido * 100 / total) : -1;
                if (pct >= 0 && pct / 5 != ultimo / 5) {
                    ultimo = pct;
                    avisar("CL.atualizacao.progresso(" + pct + ")");
                }
            }
        } finally {
            c.disconnect();
        }
    }

    private void avisar(final String js) {
        tela.runOnUiThread(() -> web.evaluateJavascript(js, null));
    }
}
