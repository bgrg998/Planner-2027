// Abre o planner no Chrome, com dados de teste, e confere se tudo funciona.
// Não toca nos dados reais: usa um perfil vazio e um Google de mentira.
// Uso: node ferramentas/testar.mjs          testa a versão em arquivos
//      node ferramentas/testar.mjs unico    testa o arquivo único
//      node ferramentas/testar.mjs fotos    tira fotos da tela (computador e celular)
import fs from 'fs';
import http from 'http';
import os from 'os';
import path from 'path';
import {spawn, spawnSync} from 'child_process';
import {fileURLToPath} from 'url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const modo = process.argv[2] || 'arquivos';
const chrome = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find(x => x && fs.existsSync(x));
if (!chrome) throw new Error('Não achei o Chrome neste computador.');

const TIPOS = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css'};
const ler = f => fs.readFileSync(path.join(raiz, f), 'utf8');
function pagina(teste) {
  const unico = modo === 'unico';
  const base = ler(unico ? 'arquivo-unico/planner-2027.html' : 'index.html');
  if (!teste) return base;
  const codigo = ler('testes/apoio.js') + '\n' + ler(`testes/${teste}.js`);
  // No arquivo único os nomes já estão disponíveis, então os imports saem
  const script = unico
    ? `<script>(async()=>{${codigo.replace(/^import[^;]*;$/gm, '')}\n})()</script>`
    : `<script type="module">${codigo}</script>`;
  return base.replace('</body>', () => script + '</body>');
}
const servidor = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  try {
    if (url.pathname === '/') {
      res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'});
      return res.end(pagina(url.searchParams.get('teste')));
    }
    const arquivo = path.join(raiz, decodeURIComponent(url.pathname));
    if (!arquivo.startsWith(raiz + path.sep) || !TIPOS[path.extname(arquivo)]) throw 0;
    const corpo = fs.readFileSync(arquivo);
    res.writeHead(200, {'Content-Type': TIPOS[path.extname(arquivo)] + '; charset=utf-8'});
    res.end(corpo);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise(ok => servidor.listen(0, '127.0.0.1', ok));
const endereco = `http://127.0.0.1:${servidor.address().port}/`;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'planner-teste-'));

function abrir(nome, url, extras) {
  return new Promise(ok => {
    const p = spawn(chrome, ['--headless=new', '--disable-gpu', '--no-first-run', `--user-data-dir=${path.join(tmp, nome)}`, ...extras, url]);
    let saida = '';
    p.stdout.setEncoding('utf8').on('data', x => (saida += x));
    const limite = setTimeout(() => {
      if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(p.pid), '/T', '/F']);
      else p.kill('SIGKILL');
    }, 55000);
    p.on('close', () => {
      clearTimeout(limite);
      ok(saida);
    });
  });
}
const limpar = t => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

let falhou = false;
if (modo === 'fotos') {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'planner-fotos-'));
  await Promise.all(
    [['computador', '1300,1000'], ['celular', '500,1000']].map(([nome, tamanho]) =>
      abrir(nome, endereco, [`--screenshot=${path.join(pasta, nome + '.png')}`, `--window-size=${tamanho}`, '--hide-scrollbars', '--virtual-time-budget=8000']),
    ),
  );
  console.log('Fotos em: ' + pasta);
} else {
  const testes = fs.readdirSync(path.join(raiz, 'testes')).filter(f => f.endsWith('.js') && f !== 'apoio.js' && !f.startsWith('google-falso')).map(f => f.slice(0, -3));
  const saidas = await Promise.all(testes.map(t => abrir(t, `${endereco}?teste=${t}`, ['--dump-dom', '--window-size=1400,1100', '--virtual-time-budget=45000'])));
  testes.forEach((t, i) => {
    const r = saidas[i].match(/<pre id="RESULTADO">([\s\S]*?)<\/pre>/);
    const texto = r ? limpar(r[1]) : 'FALHA o teste não terminou';
    const ruim = !r || /^(FALHA|PAROU)/m.test(texto) || !texto.includes('ERROS: nenhum');
    if (ruim) falhou = true;
    console.log(`${ruim ? 'FALHOU' : 'OK'}  ${t} (${(texto.match(/^OK/gm) || []).length} verificações)`);
    if (ruim) console.log(texto.split('\n').filter(l => !l.startsWith('OK')).join('\n'));
  });
  console.log(falhou ? '\nNÃO PUBLICAR: há falhas.' : '\nTudo certo.');
}
servidor.close();
servidor.closeAllConnections?.();
try {
  fs.rmSync(tmp, {recursive: true, force: true, maxRetries: 5, retryDelay: 300});
} catch {}
process.exit(falhou ? 1 : 0);
