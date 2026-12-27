"""Testa o jogo de verdade num navegador, com toques. Uso: python3 testes/telas.py [pasta_para_fotos]
Requer: pip install playwright && playwright install chromium"""
import sys, pathlib, tempfile
from playwright.sync_api import sync_playwright
RAIZ = pathlib.Path(__file__).resolve().parent.parent / 'jogo' / 'index.html'
FOTOS = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
erros, n = [], 0
def ok(cond, nome):
    global n; n += 1; print(('ok    ' if cond else 'FALHA ') + nome); cond or erros.append(nome)
def foto(g, nome):
    if FOTOS: FOTOS.mkdir(exist_ok=True); g.wait_for_timeout(350); g.screenshot(path=str(FOTOS / f'{nome}.png'))
SEM = "s=>CL.texto.semAcento(s)"
def moedas(g): return g.evaluate('CL.jogador.d.moedas')
def tela(g): return g.evaluate('CL.ui.atual().nome')
def digitar_palavra(g, p):
    """Vai até a pergunta pelas setas e digita só as casas vazias."""
    for _ in range(12):
        if g.inner_text('#pista p >> nth=0') == p['p']: break
        g.tap('[data-passo="1"]')
    assert g.inner_text('#pista p >> nth=0') == p['p'], p
    for ch, j in zip(p['r'], range(20)):
        if tela(g) != 'jogo' or not g.locator('.lampadas i:not(.on)').count(): return   # um cruzamento já terminou a fase
        l, k = (p['l'] + j, p['k']) if p['d'] == 'V' else (p['l'], p['k'] + j)
        casa = g.locator(f'.casa[data-i="{g.evaluate("""([f,l,k])=>{const t=new CL.Tabuleiro(f);return t.mapa[l+','+k]}""", [FASE[0], l, k])}"]')
        if 'firme' in casa.get_attribute('class'): continue
        g.tap(f'.tc[data-k="{g.evaluate(SEM, ch)}"]')
FASE = [None]
def resolver_fase(g, fase):
    FASE[0] = fase
    for p in fase['palavras']:
        g.wait_for_timeout(760)
        if tela(g) != 'jogo': break
        pronta = g.evaluate('id=>document.querySelector(`[data-p="${id}"]`).className', p['id'])
        if pronta != 'on': digitar_palavra(g, p)
    g.wait_for_timeout(1700)

with sync_playwright() as pw:
    perfil = tempfile.mkdtemp(); url = RAIZ.as_uri()
    def abrir(): return pw.chromium.launch_persistent_context(perfil, viewport={'width': 390, 'height': 800}, has_touch=True, is_mobile=True, device_scale_factor=2, offline=True)
    def pagina(c):
        g = c.pages[0] if c.pages else c.new_page()
        g.on('pageerror', lambda e: erros.append('JS: ' + str(e))); g.on('console', lambda m: m.type == 'error' and erros.append('console: ' + m.text))
        g.on('request', lambda r: r.url.startswith('http') and erros.append('rede: ' + r.url)); g.goto(url); g.wait_for_timeout(300); return g
    c = abrir(); g = pagina(c); foto(g, '01-inicio')
    ok(tela(g) == 'inicio', 'abre sem internet na tela inicial')
    g.tap('#cont'); ok(g.locator('.op-nivel').count() == 3, 'primeira partida pergunta a dificuldade'); foto(g, '02a-nivel'); g.tap('.op-nivel[data-n="1"]'); ok(g.locator('.painel .ajuda').count() == 1, 'depois mostra como jogar'); foto(g, '02-ajuda'); g.tap('.painel [data-fechar]')
    f = g.evaluate("CL.conteudo.achar('n1c1f1').fase"); FASE[0] = f; p0 = f['palavras'][0]
    digitar_palavra(g, dict(p0, r='X' * len(p0['r']))); ok('ruim' in g.get_attribute('#aviso', 'class'), 'resposta errada avisa')
    foto(g, '03-erro')
    g.tap('.tc[data-k="<"]'); ok(g.locator('.casa.rasc').count() == len(p0['r']) - 1, 'apagar tira a última letra')
    for _ in p0['r'][1:]: g.tap('.tc[data-k="<"]')
    ok(g.locator('.casa.rasc').count() == 0, 'apagar limpa a palavra')
    digitar_palavra(g, p0); ok(g.locator('.lampadas .on').count() == 1, 'resposta certa acende a palavra')
    ok(g.locator('.casa.firme').count() > len(p0['r']), 'resposta certa acende letras ligadas em outras perguntas')
    g.wait_for_timeout(800)
    sel = g.locator('.casa.sel').count(); ok(sel >= 3, 'palavra selecionada fica destacada')
    vaga = g.locator('.casa.sel:not(.firme)').first.get_attribute('data-i'); g.tap(f'.casa[data-i="{vaga}"]'); g.tap('.tc[data-k="W"]'); antes = g.evaluate("JSON.stringify(CL.jogador.d.partidas['n1c1f1'])"); foto(g, '04-jogo')
    # fecha o "aplicativo" de repente e reabre
    c.close(); c = abrir(); g = pagina(c)
    ok('Continuar' in g.inner_text('#cont'), 'reabriu com Continuar'); g.tap('#cont'); g.wait_for_timeout(200)
    ok(g.evaluate("JSON.stringify(CL.jogador.d.partidas['n1c1f1'])") == antes and g.locator('.casa.rasc').count() == 1, 'volta exatamente de onde parou')
    # dicas
    g.tap('#dica'); foto(g, '05-dicas'); g.tap('[data-d=letra]'); foto(g, '06-confirma'); ok(moedas(g) == 100, 'não cobra antes de confirmar'); g.tap('.painel [data-fechar] >> nth=-1'); ok(moedas(g) == 100, 'cancelar não cobra')
    g.tap('#dica'); g.tap('[data-d=letra]'); firmes = g.locator('.casa.firme').count(); g.tap('#sim'); g.wait_for_timeout(100)
    ok(moedas(g) == 90 and g.inner_text('[data-saldo]') == '90' and g.locator('.casa.firme').count() > firmes, 'uma letra: cobra 10 e acende')
    g.wait_for_timeout(800); g.tap('#dica'); g.tap('[data-d=extra]'); g.tap('#sim'); ok(moedas(g) == 85 and g.locator('.extra').count() == 1, 'pista extra: cobra 5 e aparece'); foto(g, '07-extra')
    g.tap('#dica'); g.tap('[data-d=escolher]'); g.tap('#sim'); ok(moedas(g) == 85, 'letra à escolha só cobra ao tocar'); a = g.locator('.casa.sel:not(.firme)').last.get_attribute('data-i'); g.tap(f'.casa[data-i="{a}"]'); g.wait_for_timeout(100)
    ok(moedas(g) == 70 and 'firme' in g.get_attribute(f'.casa[data-i="{a}"]', 'class'), 'letra à escolha acende a casa tocada')
    g.wait_for_timeout(800); g.tap('#dica'); g.tap('[data-d=resolver]'); g.tap('#sim'); g.wait_for_timeout(100); ok(moedas(g) == 30, 'palavra inteira: cobra 40')
    g.wait_for_timeout(800)
    if tela(g) == 'jogo' and g.locator('.lampadas i:not(.on)').count():
        g.tap('#dica'); g.wait_for_timeout(350); g.tap('[data-d=resolver]', force=True); ok(moedas(g) == 30 and g.locator('#sim').count() == 0, 'sem saldo: não vende'); g.tap('.painel [data-fechar] >> nth=-1')
    resolver_fase(g, f); ok(tela(g) == 'vitoria', 'fase concluída abre a vitória'); g.wait_for_timeout(1000); foto(g, '08-vitoria')
    ok(moedas(g) == 30 + g.evaluate("CL.jogador.d.historico.reduce((s,x)=>s+x.n,0)"), 'moedas somam com o histórico'); ok(g.locator('.fichas i').all_inner_texts() == list(f['secreta']['r']), 'mostra a palavra secreta')
    g.tap('#prox'); ok(g.evaluate("CL.jogador.d.atual") == 'n1c1f2', 'próxima fase abre a 2')
    # secreta antecipada, digitando na bandeja
    f = g.evaluate("CL.conteudo.achar('n1c1f2').fase"); g.tap('[data-sec]'); [g.tap(f'.tc[data-k="{x}"]') for x in g.evaluate(SEM, f['secreta']['r'])]; g.wait_for_timeout(100)
    ok('pronta' in g.get_attribute('[data-sec]', 'class') and g.locator('.casa.firme').count() == len(f['secreta']['r']), 'secreta adivinhada acende na grade'); foto(g, '09-secreta')
    resolver_fase(g, f); ok('Secreta adivinhada antes' in g.inner_text('.ganhos'), 'bônus da secreta')
    ok(g.locator('.abriu').count() == 0, 'capítulo 2 ainda fechado'); g.tap('#sair'); ok(tela(g) == 'mapa', 'volta ao mapa'); ok(g.locator('[data-f=n1c2f1]').is_disabled(), 'fase bloqueada não abre')
    g.tap('[data-f=n1c1f3]'); f = g.evaluate("CL.conteudo.achar('n1c1f3').fase"); resolver_fase(g, f); g.wait_for_timeout(700); ok('Mentes curiosas' in g.inner_text('.abriu'), 'terceira fase abre o capítulo 2'); foto(g, '10-desbloqueio'); g.tap('#sair'); ok(g.locator('[data-f=n1c2f1]').is_enabled(), 'capítulo 2 liberado no mapa')
    g.evaluate("CL.ui.ir('mapa',{mundo:0})"); foto(g, '11-mapa'); g.tap('[data-m="1"]'); ok('Conclua mais' in g.inner_text('.trava'), 'mundo 2 mostra a condição'); foto(g, '12-mundo2'); g.tap('[data-m="2"]'); foto(g, '13-mundo3'); g.tap('[data-m="3"]'); ok('Conclua mais' in g.inner_text('.trava') and 'Mirante' in g.inner_text('.faixa h1'), 'mundo 4 aparece e mostra a condição'); foto(g, '13c-mundo4')
    # níveis
    g.evaluate("CL.ui.ir('mapa',{mundo:0})"); g.tap('#nv'); g.tap('.op-nivel[data-n="3"]'); ok('Difícil' in g.inner_text('#nv'), 'mapa troca a dificuldade')
    g.tap('[data-f=n1c1f4]'); f = g.evaluate("CL.conteudo.achar('n1c1f4').fase"); ok(g.inner_text('#pista p >> nth=0') == f['palavras'][0]['m'], 'difícil usa a pista esperta'); ok(g.locator('.assunto').count() == 0, 'difícil esconde o assunto'); foto(g, '13a-dificil')
    g.tap('#dica'); g.wait_for_timeout(300); ok(g.locator('[data-d=letra] strong').inner_text() == '20' and 'Difícil' in g.inner_text('[data-d=extra]'), 'difícil: dica em dobro, sem pista extra'); foto(g, '13b-dicas-dificil')
    g.tap('#mudaN'); g.tap('.op-nivel[data-n="1"]'); ok(g.inner_text('#pista p >> nth=0') == f['palavras'][0]['p'], 'trocar no meio da fase muda a pista'); ok(g.inner_text('.assunto') == f['palavras'][0]['c'], 'fácil mostra o assunto')
    # diário
    g.evaluate("CL.ui.ir('diario')"); foto(g, '14-diario'); g.tap('#jogarD'); f = g.evaluate("CL.jogador.faseDiaria(CL.jogador.hoje())"); foto(g, '15-diario-jogo'); resolver_fase(g, f)
    ok('Desafio do dia' in g.inner_text('.ganhos'), 'diário paga'); m = moedas(g); g.tap('#sair'); ok(tela(g) == 'inicio' and 'Feito' in g.inner_text('[data-ir=diario]'), 'início mostra diário feito'); g.tap('[data-ir=diario]'); ok(g.locator('#jogarD').count() == 0, 'diário não paga de novo'); foto(g, '16-diario-feito')
    g.evaluate("CL.ui.ir('premios')"); foto(g, '17-premios')
    # desafios da semana
    g.evaluate("CL.ui.ir('inicio')"); g.tap('[data-ir=semana]'); ok(tela(g) == 'semana' and g.locator('.missoes li').count() == 3, 'semana mostra 3 missões'); foto(g, '17a-semana')
    g.tap('#jogarS'); f = g.evaluate("CL.jogador.faseSemanal(CL.jogador.semana().k)"); ok(tela(g) == 'jogo' and g.locator('.andar').count() == 8, 'torre da semana tem 8 andares'); foto(g, '17b-semana-jogo'); resolver_fase(g, f)
    ok('Torre da semana' in g.inner_text('.ganhos'), 'torre da semana paga'); g.tap('#sair'); ok(tela(g) == 'semana' and g.locator('#jogarS').count() == 0, 'torre da semana não paga de novo'); foto(g, '17c-semana-feita')
    g.evaluate("CL.ui.ir('inicio')"); ok('feitos' in g.inner_text('[data-ir=semana]') or 'Baú' in g.inner_text('[data-ir=semana]'), 'início mostra o progresso da semana'); g.tap('.topo [data-ir=premios]'); ok(tela(g) == 'premios', 'troféu do início abre os prêmios'); m = moedas(g)
    v = g.evaluate("()=>{const s=new Set();for(let i=0;i<150;i++)s.add(JSON.stringify(CL.diario.gerar('2026-12-22')));for(let i=0;i<150;i++)s.add(JSON.stringify(CL.gerador.montar(['MINOTAURO','HAWKING','CHILE','MOUSE','VAR'],{semente:9,tentativas:40}))+'#');return s.size}"); ok(v == 2, 'mesma data gera sempre o mesmo tabuleiro')
    # ajustes persistem
    g.evaluate("CL.ui.ir('ajustes')"); [g.tap(f'[data-c={k}]') for k in ('som', 'musica', 'vibra')]; foto(g, '18-ajustes')
    for b in ('aj', 'cr', 'pv'): g.tap('#' + b); ok(g.locator('.painel').is_visible(), 'abre ' + b); g.tap('.painel [data-fechar] >> nth=-1')
    c.close(); c = abrir(); g = pagina(c); ok(moedas(g) == m, 'moedas mantidas após reabrir'); ok(g.evaluate("[CL.jogador.d.cfg.som,CL.jogador.d.cfg.musica,CL.jogador.d.cfg.vibra].join()") == 'false,false,false', 'ajustes mantidos')
    # botão Voltar do Android
    g.evaluate("window.__s=0;window.CruzalumeNativo={sair(){window.__s++}}"); g.tap('[data-ir=mapa] >> nth=0'); g.tap('[data-f=n1c2f1]'); g.tap('#dica')
    g.evaluate("voltarAndroid()"); ok(tela(g) == 'jogo' and not g.locator('.painel').count(), 'Voltar fecha o painel'); g.evaluate("voltarAndroid()"); ok(tela(g) == 'mapa', 'Voltar sai da fase'); g.evaluate("voltarAndroid()"); ok(tela(g) == 'inicio', 'Voltar vai ao início'); g.evaluate("voltarAndroid()"); ok(g.evaluate('__s') == 1, 'Voltar no início sai do app')
    g.evaluate("CL.ui.ir('ajustes')"); g.tap('#ap'); g.tap('#sim'); ok(moedas(g) == 100 and g.evaluate('CL.jogador.feitasTotal()') == 0, 'apagar progresso')
    # todas as telas e as 60 fases em vários tamanhos
    g.evaluate("CL.jogador.d.visto.ajuda=1;CL.jogador.d.visto.nivel=1"); ruim = []; menor = 99; teclas = 99
    for w, h in ((320, 568), (360, 640), (360, 740), (412, 915), (600, 960), (800, 1280)):
        g.set_viewport_size({'width': w, 'height': h})
        for nome in ('inicio', 'mapa', 'diario', 'semana', 'premios', 'ajustes'):
            g.evaluate("n=>CL.ui.ir(n)", nome); g.wait_for_timeout(30)
            v = g.evaluate("""()=>{const a=document.querySelector('#app').getBoundingClientRect();return [...document.querySelectorAll('#app button,#app h1,#app h2,#app p,.bt span,.topo b')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.left<a.left-1||r.right>a.right+1)||(e.scrollWidth>e.clientWidth+2&&!e.closest('.topo')&&!e.closest('.no'))}).map(e=>e.className+':'+e.textContent.slice(0,30)).concat(document.querySelector('.menu')&&document.querySelector('.menu').getBoundingClientRect().bottom>innerHeight+1?['menu cortado']:[])}""")
            if v: ruim.append((w, h, nome, v[:3]))
        r = g.evaluate("""async()=>{const o=[];let m=99,tk=99;const nx=()=>new Promise(q=>setTimeout(q,0));for(const id of CL.conteudo.ordem){CL.ui.ir('jogo',{id});await nx();const p=document.querySelector('.palco').getBoundingClientRect(),q=document.querySelector('.grade').getBoundingClientRect(),k=document.querySelector('.teclado').getBoundingClientRect();
          const cs=[...document.querySelectorAll('.casa')].map(e=>e.getBoundingClientRect());m=Math.min(m,...cs.map(c=>Math.min(c.width,c.height)));tk=Math.min(tk,document.querySelector('.tc').getBoundingClientRect().height);
          if(q.top<p.top-1||q.bottom>p.bottom+1||q.left<p.left||q.right>p.right||k.bottom>innerHeight+1||cs.some(c=>Math.abs(c.width-c.height)>1.5))o.push(id);const s=document.querySelector('.secreta div');if(s.getBoundingClientRect().right>document.querySelector('.secreta').getBoundingClientRect().right)o.push(id+' secreta'); const pi=document.querySelector('#pista');for(const p of CL.conteudo.achar(id).fase.palavras.flatMap(p=>[p,{r:p.r+' esperta',p:p.m,c:p.c}])){const d=document.createElement('p');d.textContent=p.p;const as=pi.querySelector('.assunto');if(as&&p.c)as.textContent=p.c;pi.lastElementChild.replaceWith(d);CL.ajustarPista();if(pi.scrollHeight>pi.parentNode.clientHeight)o.push(p.r+' pista')}} return [o,m,tk]}""")
        print(f'      {w}x{h}: menor casa {r[1]:.0f}px, tecla {r[2]:.0f}px'); r[0] and ruim.append((w, h, r[0][:5]))
    ok(not ruim, 'telas e todas as fases cabem em 6 tamanhos ' + str(ruim or ''))
    if FOTOS:
        g.set_viewport_size({'width': 360, 'height': 640}); g.evaluate("CL.ui.ir('jogo',{id:'n3c4f3'})"); foto(g, '19-pequena'); g.evaluate("CL.ui.ir('jogo',{id:'n2c4f5'})"); foto(g, '20-ceu'); g.evaluate("CL.ui.ir('inicio')"); foto(g, '21-inicio-pequeno')
    c.close()
print(f'\n{n} verificações, {len(erros)} problema(s)'); [print(' -', e) for e in erros]; sys.exit(bool(erros))
