/* Carrega o núcleo do jogo no Node, na mesma ordem do index.html. */
const path = require('path');
const nucleo = path.join(__dirname, '..', 'jogo', 'js', 'nucleo');
['texto', 'gerador', 'tabuleiro', 'config', 'cofre', 'conteudo', 'jogador', 'diario', 'semanal'].forEach((f) => require(path.join(nucleo, f + '.js')));
module.exports = globalThis.CL;
