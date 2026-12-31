// Junta tudo em um HTML só (backup e versão para o claude.ai).
// Uso: node ferramentas/gerar-arquivo-unico.mjs
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ler = f => fs.readFileSync(path.join(raiz, f), 'utf8').replace(/\r\n/g, '\n');
const IMPORT = /^import\s[\s\S]*?from\s*'([^']+)';\n/gm;
const prontos = new Map();
const donos = {};

function incluir(arquivo) {
  if (prontos.has(arquivo)) return;
  prontos.set(arquivo, '');
  const codigo = ler(arquivo);
  for (const [, alvo] of codigo.matchAll(IMPORT)) incluir(path.posix.join(path.posix.dirname(arquivo), alvo));
  // No arquivo único tudo divide o mesmo espaço, então dois arquivos não podem usar o mesmo nome
  for (const [, nome] of codigo.matchAll(/^(?:export )?(?:async )?(?:const|let|function|class) (\w+)/gm)) {
    if (donos[nome]) throw new Error(`O nome "${nome}" existe em ${donos[nome]} e em ${arquivo}. Renomeie um deles.`);
    donos[nome] = arquivo;
  }
  const limpo = codigo.replace(IMPORT, '').replace(/^export /gm, '');
  if (/^(import|export)\b/m.test(limpo)) throw new Error('Não entendi um import/export em ' + arquivo);
  prontos.delete(arquivo);
  prontos.set(arquivo, `// ===== ${arquivo} =====\n${limpo.trim()}\n`);
}
incluir('js/app.js');

const trocar = (texto, de, para) => {
  if (!texto.includes(de)) throw new Error('Não achei no index.html: ' + de);
  return texto.replace(de, () => para);
};
let html = ler('index.html');
html = trocar(html, '<link href="estilos.css" rel="stylesheet">', `<style>\n${ler('estilos.css')}</style>`);
html = trocar(html, '<script type="module" src="js/app.js"></script>', `<script>\n${[...prontos.values()].join('\n')}</script>`);
html = html.replace('<!doctype html>', () => '<!doctype html>\n<!-- Gerado automaticamente. Não edite: mude os arquivos em js/ e gere de novo. -->');
const destino = path.join(raiz, 'arquivo-unico', 'planner-2027.html');
fs.mkdirSync(path.dirname(destino), {recursive: true});
fs.writeFileSync(destino, html);
console.log(`Pronto: arquivo-unico/planner-2027.html (${prontos.size} arquivos juntos)`);
