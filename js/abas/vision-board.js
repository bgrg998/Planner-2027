// Aba Vision board.
import {reduz} from '../base/arquivos.js';
import {uid} from '../base/formatos.js';
import {html, useState} from '../base/react.js';
import {Confirma} from '../componentes/basicos.js';

export function Vision({s, up}) {
  const CATS = ['Vida', 'Viagens', 'Casa', 'Saúde'],
    [f, setF] = useState('Tudo'),
    [msg, setMsg] = useState(''),
    fotos = s.vision.filter(x => x.img).length;
  const list = s.vision.filter(x => f === 'Tudo' || (f === 'Favoritos' ? x.fav : x.cat === f));
  const novo = o =>
    up(x => {
      x.vision.unshift({
        id: uid(),
        frase: '',
        cat: CATS.includes(f) ? f : 'Vida',
        fav: f === 'Favoritos',
        img: '',
        ...o,
      });
    });
  const foto = async e => {
    const a = e.target.files[0];
    e.target.value = '';
    if (!a) return;
    if (fotos >= 12) return setMsg('Limite de 12 fotos. Exclua uma para adicionar outra.');
    try {
      novo({img: await reduz(a)});
      setMsg('');
    } catch (x) {
      setMsg('Não consegui abrir essa foto. Tente uma JPG ou PNG.');
    }
  };
  const set = (id, k, v) =>
    up(x => {
      x.vision.find(y => y.id === id)[k] = v;
    });
  return html`<div class="space-y-3"><h2 class="text-4xl">Vision <i class="text-[#C9184A]">board</i></h2><div class="flex flex-wrap gap-2"><button class="chip" onClick=${() => novo()}>+ frase</button><label class="btn cursor-pointer">+ imagem<input type="file" accept="image/*" class="sr-only" onChange=${foto}/></label></div>
 <div class="flex flex-wrap gap-2">${['Tudo', 'Favoritos', ...CATS].map(c => html`<button key=${c} class=${'chip ' + (f === c ? 'on' : '')} onClick=${() => setF(c)}>${c}</button>`)}</div>${msg && html`<p role="alert">${msg}</p>`}${!list.length && html`<p>Nada aqui ainda. Adicione uma frase ou imagem.</p>`}
 <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">${list.map(
   (x, i) =>
     html`<div key=${x.id} class="card !p-0 overflow-hidden">${x.img ? html`<img src=${x.img} alt=${x.frase || 'Foto do vision board'} class="w-full h-56 object-cover"/>` : html`<div class=${'h-40 flex items-center justify-center p-4 text-center serif text-3xl ' + ['bg-[#FFB3C1] text-[#590D22]', 'bg-[#C9184A] text-white', 'bg-[#FFF0F3]'][i % 3]}>${x.frase || 'Escreva sua frase'}</div>`}<div class="p-3 space-y-2"><input class="in w-full" aria-label="Frase" placeholder="Frase ou legenda" value=${x.frase} onChange=${e => set(x.id, 'frase', e.target.value)}/><div class="flex gap-2 items-center"><select class="in" aria-label="Categoria" value=${x.cat} onChange=${e => set(x.id, 'cat', e.target.value)}>${CATS.map(c => html`<option key=${c}>${c}</option>`)}</select><button class=${'chip ' + (x.fav ? 'on' : '')} aria-pressed=${!!x.fav} aria-label="Favorito" onClick=${() => set(x.id, 'fav', !x.fav)}>♥</button><${Confirma} texto="×" pergunta="Excluir?" fn=${() =>
       up(y => {
         y.vision = y.vision.filter(z => z.id !== x.id);
       })}/></div></div></div>`,
 )}</div></div>`;
}
