// Previsão do tempo (Open-Meteo).
import {SEM, dt} from '../base/datas.js';
import {html, useEffect, useState} from '../base/react.js';
import {Card} from './basicos.js';

export const pedidos = {};
export const posicao = () =>
  new Promise(ok => {
    if (!navigator.geolocation) return ok(null);
    navigator.geolocation.getCurrentPosition(
      p => ok({lat: +p.coords.latitude.toFixed(2), lon: +p.coords.longitude.toFixed(2), nome: 'Sua localização'}),
      () => ok(null),
      {timeout: 8000, maximumAge: 18e5},
    );
  });
export async function buscaClima(c) {
  const chave = c.modo === 'auto' ? 'auto' : c.lat + ',' + c.lon;
  let velho = null;
  try {
    velho = JSON.parse(localStorage.getItem('planner2027_clima'));
  } catch (e) {}
  if (velho?.chave !== chave) velho = null;
  if (velho && Date.now() - velho.t < 18e5) return velho;
  try {
    const l = (c.modo === 'auto' && (await posicao())) || c;
    const r = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${l.lat}&longitude=${l.lon}&current=temperature_2m,apparent_temperature,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=4`,
    );
    if (!r.ok) throw 0;
    const novo = {chave, t: Date.now(), nome: l.nome, ...(await r.json())};
    try {
      localStorage.setItem('planner2027_clima', JSON.stringify(novo));
    } catch (e) {}
    return novo;
  } catch (e) {
    if (velho) return {...velho, antigo: true};
    throw e;
  }
}
export function useClima(c) {
  const k = c.modo + c.lat + c.lon,
    [v, setV] = useState(null);
  useEffect(() => {
    let vivo = true;
    const vai = () => {
      pedidos[k] = pedidos[k] || buscaClima(c).finally(() => setTimeout(() => delete pedidos[k], 1000));
      pedidos[k].then(
        x => vivo && setV(x),
        () => vivo && setV({erro: true}),
      );
    };
    vai();
    const i = setInterval(vai, 18e5);
    addEventListener('online', vai);
    return () => {
      vivo = false;
      clearInterval(i);
      removeEventListener('online', vai);
    };
  }, [k]);
  return v;
}
export const tempo_ = w =>
  w === 0
    ? ['☀️', 'Sol']
    : w < 3
      ? ['🌤️', 'Poucas nuvens']
      : w === 3
        ? ['☁️', 'Nublado']
        : w < 50
          ? ['🌫️', 'Neblina']
          : w < 70
            ? ['🌧️', 'Chuva']
            : w < 80
              ? ['❄️', 'Neve']
              : w < 95
                ? ['🌦️', 'Pancadas de chuva']
                : ['⛈️', 'Temporal'];
export const dica = c => {
  const s = c.current.apparent_temperature,
    max = c.daily.temperature_2m_max[0],
    min = c.daily.temperature_2m_min[0];
  return [
    s <= 16
      ? 'Leve um casaco.'
      : s <= 21
        ? 'Leve uma camada leve.'
        : s <= 27
          ? 'Roupa leve e confortável.'
          : 'Roupa fresca e sua garrafa de água.',
    max - min >= 8 ? 'Vá em camadas: a temperatura muda bastante no dia.' : '',
    c.daily.precipitation_probability_max[0] >= 50 ? 'Leve guarda-chuva.' : '',
  ]
    .filter(Boolean)
    .join(' ');
};
export function ClimaMini({s}) {
  const c = useClima(s.cidade);
  return c?.current
    ? html`<span class="cmini text-sm" title=${c.nome}>${tempo_(c.current.weather_code)[0]} ${Math.round(c.current.temperature_2m)}°C</span>`
    : null;
}
export function Clima({s, up}) {
  const c = useClima(s.cidade),
    [q, setQ] = useState(''),
    [msg, setMsg] = useState('');
  const busca = async () => {
    try {
      const r = await (
          await fetch(
            'https://geocoding-api.open-meteo.com/v1/search?count=1&language=pt&name=' + encodeURIComponent(q),
          )
        ).json(),
        x = r.results?.[0];
      if (!x) return setMsg('Cidade não encontrada. Escreva só o nome da cidade.');
      up(y => {
        y.cidade = {
          modo: 'cidade',
          nome: x.name + (x.admin1 ? ', ' + x.admin1 : ''),
          lat: x.latitude,
          lon: x.longitude,
        };
      });
      setMsg('');
    } catch (e) {
      setMsg('Sem conexão para buscar a cidade.');
    }
  };
  return html`<${Card}>${!c ? html`<p>Carregando o clima…</p>` : !c.current ? html`<p class="text-sm">Clima indisponível. Verifique a internet. Na prévia do claude.ai ele não carrega.</p>` : html`<div class="flex flex-wrap gap-3 items-center"><span class="text-5xl" aria-hidden="true">${tempo_(c.current.weather_code)[0]}</span><p class="serif text-5xl text-[#C9184A]">${Math.round(c.current.temperature_2m)}°</p><div class="text-sm flex-1 basis-40"><b>${tempo_(c.current.weather_code)[1]} · ${c.nome}</b><p>Sensação ${Math.round(c.current.apparent_temperature)}° · mín ${Math.round(c.daily.temperature_2m_min[0])}° · máx ${Math.round(c.daily.temperature_2m_max[0])}°</p><p>${dica(c)}</p>${c.antigo && html`<p>Sem conexão: dados de ${new Date(c.t).toLocaleString('pt-BR')}.</p>`}</div></div>`}
 <details class="mt-2 text-sm"><summary class="cursor-pointer">Próximos dias e cidade</summary>${c?.daily && html`<div class="grid grid-cols-4 gap-2 text-center my-2">${c.daily.time.map((k, i) => html`<div key=${k}><b>${SEM[dt(k).getDay()]}</b><p class="text-2xl">${tempo_(c.daily.weather_code[i])[0]}</p>${Math.round(c.daily.temperature_2m_min[i])}° / ${Math.round(c.daily.temperature_2m_max[i])}°</div>`)}</div>`}
 <div class="flex flex-wrap gap-2 mt-2"><input class="in" aria-label="Cidade" placeholder="Cidade" value=${q} onChange=${e => setQ(e.target.value)}/><button class="chip" onClick=${busca}>Usar esta cidade</button><button class="chip" onClick=${() =>
   up(x => {
     x.cidade = {modo: 'auto', nome: 'Belo Horizonte, MG', lat: -19.92, lon: -43.94};
   })}>Usar minha localização</button></div><p role="status">${msg}</p><p class="text-xs">Sem permissão de localização, mostra Belo Horizonte. Dados: Open-Meteo.</p></details><//>`;
}
