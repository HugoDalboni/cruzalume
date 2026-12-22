package br.cruzalume.app;

import android.app.Activity;
import android.content.SharedPreferences;
import android.webkit.JavascriptInterface;

/** Funções nativas que o jogo chama por window.CruzalumeNativo (ver js/nucleo/cofre.js). */
public class Ponte implements Runnable {
    private final Activity tela;
    private final SharedPreferences dados;

    Ponte(Activity tela) {
        this.tela = tela;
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
}
