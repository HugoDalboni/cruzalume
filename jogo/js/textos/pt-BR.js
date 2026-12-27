/* Todos os textos da interface. Para traduzir, copie este arquivo, troque o código
   do idioma e carregue-o no index.html. As fases ficam em conteudo/. */
(function (CL) {
  'use strict';
  CL.idiomas = CL.idiomas || {};
  CL.idiomas['pt-BR'] = {
    nomeIdioma: 'Português (Brasil)',
    continuar: 'Continuar', jogar: 'Jogar', mapa: 'Mapa', escolherFase: 'Escolher fase no mapa', primeiraFase: 'Começar a primeira fase',
    diario: 'Desafio do dia', diarioFeito: 'Feito! Volte amanhã', diarioChamada: 'Vale {n} moedas', premios: 'Prêmios', ajustes: 'Ajustes', voltar: 'Voltar',
    progressoGeral: '{a} de {b} fases', tudoFeito: 'Você concluiu todas as fases',
    fase: 'Fase {n}', moedas: 'moedas', saldo: 'Saldo: {n} moedas',
    letras: '{n} letras', horizontal: 'horizontal', vertical: 'vertical', secreta: 'Palavra secreta', secretaDica: 'Toque para arriscar e ganhar bônus',
    dica: 'Dica', pistaAnterior: 'Pista anterior', proximaPista: 'Próxima pista', apagar: 'Apagar', acento: 'Trocar acento da última letra',
    errou: 'Ainda não é essa. Confira as letras.', acertou: 'Palavra certa!', acertouLiberou: 'Certa! +{n} letras acesas na torre', acertouLiberou1: 'Certa! +1 letra acesa na torre', pergunta: 'Pergunta {n}', secretaAntes: 'Você achou a palavra secreta!', jaPronta: 'Esta palavra já está pronta.',
    dicasTitulo: 'Escolha uma dica', dicasPara: 'Para a palavra selecionada',
    dExtra: 'Pista extra', dExtraSobre: 'Mais uma informação sobre a resposta', dDireta: 'Pista direta', dDiretaSobre: 'Mostra a pista do nível Fácil', dLetra: 'Uma letra', dLetraSobre: 'Acende uma letra sorteada',
    dEscolher: 'Letra à sua escolha', dEscolherSobre: 'Você toca na casa que quer acender', dResolver: 'Palavra inteira', dResolverSobre: 'Mostra a resposta completa',
    gastar: 'Gastar {n} moedas', gastarPergunta: 'Usar "{d}"?', gastarConta: 'Seu saldo vai de {a} para {b} moedas.', cancelar: 'Cancelar',
    semSaldo: 'Faltam {n} moedas. Conclua fases ou o desafio do dia para ganhar mais.', semExtraSecreta: 'A palavra secreta não tem pista extra.', extraAberta: 'A pista extra já está aberta.',
    toqueCasa: 'Toque na casa que quer acender.', escolhaCancelada: 'Nada foi gasto.', casaInvalida: 'Escolha uma casa vazia da palavra selecionada.',
    vitoria: 'Tudo aceso!', palavrasAchadas: 'Palavras', recebidas: 'Moedas ganhas', proximaFase: 'Próxima fase', verMapa: 'Voltar ao mapa', inicio: 'Voltar ao início',
    gratisN: 'Grátis ×{n}', presenteTitulo: 'Presente!', presenteSobre: 'Dicas grátis, que não gastam moedas:', presenteFalta: 'Próximo presente em {n} fases', presenteFalta1: 'Próximo presente na próxima fase',
    presenteItens: { letra: '{n} × Uma letra', escolher: '{n} × Letra à sua escolha', resolver: '{n} × Palavra inteira' }, presentes: 'Presentes', presentesSobre: 'A cada {n} fases novas você ganha dicas grátis. Elas aparecem no botão Dica e são usadas antes das moedas.', presentesEstoque: 'Guardadas agora',
    motivo: { fase: 'Fase concluída', secreta: 'Palavra secreta', secretaAntes: 'Secreta adivinhada antes', semDicas: 'Sem usar dicas', capitulo: 'Capítulo completo', mundo: 'Mundo completo', diario: 'Desafio do dia', semanal: 'Torre da semana', missao: 'Missão da semana', bau: 'Baú da semana', sequencia: 'Dia de jogo em sequência' },
    semPremio: 'Você já tinha recebido o prêmio deste nível.', abriuCapitulo: 'Novo capítulo aberto: {n}', abriuMundo: 'Novo mundo aberto: {n}',
    capitulo: 'Capítulo {n}', fechadoCap: 'Conclua mais {n} do capítulo anterior', fechadoCap1: 'Conclua mais 1 fase do capítulo anterior', fechadoMundo: 'Conclua mais {n} em {m} para abrir', faseN: '{n} fases', fase1: '1 fase',
    rejogar: 'Jogar de novo?', rejogarSobre: 'Você concluiu a {t} no nível {n}. Rejogar num nível mais alto paga a diferença do prêmio.', rejogarSim: 'Jogar de novo',
    diarioTema: 'Desafio de hoje', diarioJogar: 'Jogar o desafio', diarioContinuar: 'Continuar o desafio', diarioSobre: 'Uma torre nova por dia, com perguntas de temas diferentes, montada no seu aparelho. Funciona sem internet.', diarioConcluido: 'Desafio de hoje concluído. O próximo abre à meia-noite.', diarioHistorico: 'Últimos 14 dias', diarioSecreta: 'Secreta: {s}',
    semana: 'Desafios da semana', semanaChamada: '{a} de {b} feitos', semanaPeriodo: 'Semana de {a} a {b}', semanaFimHoje: 'Termina hoje à meia-noite', semanaFimN: 'Faltam {n} dias',
    semanaTorre: 'Torre da semana', semanaTorreSobre: 'Uma torre especial de 8 perguntas, cada uma de um tema diferente. Muda toda segunda-feira e funciona sem internet.', semanaVale: 'Vale {n} moedas',
    semanaJogar: 'Jogar a torre da semana', semanaContinuar: 'Continuar a torre da semana', semanaTorreFeita: 'Torre da semana concluída! A próxima chega na segunda-feira.', verSemana: 'Voltar aos desafios',
    missoesTitulo: 'Missões da semana', missoesSobre: 'Cada missão cumprida vale {n} moedas, pagas na hora.',
    missaoTexto: { torres: 'Conclua {n} torres: do mapa, do dia ou da semana', novas: 'Conclua {n} fases novas do mapa', diarios: 'Faça {n} desafios do dia', semDicas: 'Termine {n} torres sem usar dicas', secretasAntes: 'Adivinhe {n} palavras secretas antes de terminar a torre', palavras: 'Acerte {n} respostas', dias: 'Conclua torres em {n} dias diferentes', dificil: 'Conclua {n} torres no nível Difícil' },
    bauTitulo: 'Baú da semana', bauSobre: 'Termine a torre da semana e as {n} missões para abrir: {m} moedas e dicas grátis.', bauAberto: 'Baú aberto! As dicas grátis já estão no botão Dica.', bauFalta: '{a} de {b} prontos', bauGanhou: 'Baú da semana aberto!', bauItens: 'Dicas grátis:',
    sequencia: 'Sequência de dias', sequenciaN: '{n} dias seguidos', sequencia1: '1 dia seguido', sequencia0: 'Conclua uma fase hoje para começar', sequenciaMelhor: 'Recorde: {n}', diaN: 'Dia {n}', ganhou: 'pago',
    comoGanhar: 'Como ganhar moedas', precos: 'Preço das dicas', historico: 'Últimos prêmios', historicoVazio: 'Seus prêmios aparecem aqui assim que você concluir a primeira fase.', numeros: 'Seus números',
    est: { fases: 'fases concluídas', palavras: 'palavras descobertas', secretasAntes: 'secretas adivinhadas antes', semDicas: 'fases sem dicas', dicas: 'dicas usadas', melhor: 'recorde de dias seguidos' },
    nivel: 'Dificuldade', nomesNivel: ['Fácil', 'Médio', 'Difícil'], nivelTitulo: 'Escolha a dificuldade', nivelAjuda: 'Dá para mudar quando quiser, no mapa, em Dica ou em Ajustes.', mudarNivel: 'Dificuldade: {n}', nivelMenor: 'Nesta partida, o prêmio segue o nível mais fácil que você usar.', nivelVale: '{n} por fase', nivelMudou: 'Dificuldade: {n}',
    sobreNivel: ['Pistas diretas.', 'Pistas espertas, que pedem raciocínio. Dá para comprar a pista direta.', 'Pistas espertas, sem mostrar o assunto, sem pista extra e com dicas pelo dobro do preço.'],
    novaTitulo: 'Chegou a torre de perguntas', novaTexto: ['Agora cada fase é uma torre: todas as respostas têm o mesmo número de letras, e cada acerto acende letras nas outras perguntas.', 'A cada 5 fases novas você ganha um presente com dicas grátis.', 'Como as fases mudaram, o mapa recomeça do início. Suas moedas, estatísticas e sequência de dias continuam.'],
    semExtraDificil: 'No Difícil não há pista extra.',
    som: 'Efeitos sonoros', musica: 'Música', vibracao: 'Vibração', idioma: 'Idioma', ligado: 'ligado', desligado: 'desligado',
    comoJogar: 'Como jogar', creditos: 'Créditos', privacidade: 'Política de privacidade', apagarTudo: 'Apagar meu progresso', apagarPergunta: 'Apagar todo o progresso?', apagarSobre: 'Fases, moedas e estatísticas voltam ao zero. Não dá para desfazer.', apagarSim: 'Apagar tudo', apagado: 'Progresso apagado.',
    versao: 'Versão {v}', atuProcurar: 'Procurar versão nova', atuProcurando: 'Procurando versão nova…', atuEmDia: 'Você já tem a versão mais nova.', atuSemInternet: 'Não consegui verificar agora. Confira a internet.',
    atuTitulo: 'Nova versão {v}', atuSobre: 'Seu progresso continua salvo depois de atualizar.', atuAgora: 'Atualizar', atuDepois: 'Agora não', atuBaixando: 'Baixando… {n}%', atuInstalar: 'Toque em Instalar na tela do Android. Se ele pedir, permita que o Cruzalume instale apps.', atuFalhou: 'Não consegui baixar. Tente de novo com internet.', falhaSalvar: 'Não consegui salvar. Verifique o espaço livre do aparelho.', entendi: 'Entendi', fechar: 'Fechar', maisIdiomas: 'Outros idiomas poderão ser adicionados em atualizações.',
    ajuda: [
      ['Escolha uma pergunta', 'Toque num andar da torre. A pista aparece logo acima do teclado. Todas as respostas têm o mesmo número de letras.'],
      ['Digite a resposta', 'Não precisa de acento: MACA vale como MAÇÃ. Se quiser acentuar, use a tecla Á depois da letra.'],
      ['Acenda letras nas outras', 'Casas com o mesmo número pequeno têm a mesma letra. Acertou uma resposta? A letra acende na casa ligada da outra pergunta.'],
      ['Descubra a secreta', 'As casas com número vermelho no canto formam a palavra secreta, nessa ordem. Adivinhe antes do fim e ganhe bônus.']
    ],
    textoCreditos: ['Cruzalume é um jogo original: nome, mascote, ilustrações, sons, código e perguntas foram criados para ele.', 'Conteúdo, código e arte produzidos com apoio de inteligência artificial (Claude, da Anthropic).', 'Fontes: Grandstander e Atkinson Hyperlegible, sob a licença SIL Open Font License 1.1.'],
    textoPrivacidade: ['O Cruzalume não coleta, não envia e não compartilha dados pessoais.', 'Progresso, moedas e ajustes ficam somente neste aparelho. O jogo funciona sem internet.',
      'O aplicativo Android usa a internet só para procurar versões novas do Cruzalume no GitHub e baixá-las quando você pede. Nenhum dado do seu progresso é enviado.', 'Não há anúncios, compras, cadastro nem rastreamento nesta versão.', 'As permissões usadas são vibração (dá para desligar em Ajustes), internet e instalar apps, essas duas só para as atualizações.', 'Para apagar seus dados, use "Apagar meu progresso" em Ajustes ou desinstale o aplicativo.']
  };
  let atual = 'pt-BR';
  CL.definirIdioma = (i) => { if (CL.idiomas[i]) atual = i; };
  CL.t = function (k, v) {
    const s = k.split('.').reduce((o, x) => (o ? o[x] : undefined), CL.idiomas[atual]) ?? k;
    return typeof s === 'string' && v ? s.replace(/\{(\w+)\}/g, (_, x) => v[x]) : s;
  };
})(globalThis.CL = globalThis.CL || {});
