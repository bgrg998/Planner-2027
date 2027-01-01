// Lê os dados salvos neste aparelho.
import {SEED} from './dados-iniciais.js';

// Duas metas de exemplo antigas eram rotinas e saíram da aba Metas. Se ela mudou o nome ou os passos, a meta fica.
const ROTINAS_ANTIGAS = {
  'Treinar 4x por semana': 'Montar a ficha|Completar o 1º mês|Reavaliar as cargas',
  'Rotina de skincare constante': 'Escolher produtos|30 dias seguidos',
};
export const semRotinas = dados =>
  Array.isArray(dados?.goals)
    ? {...dados, goals: dados.goals.filter(g => ROTINAS_ANTIGAS[g.title] !== (g.steps || []).map(x => x.n).join('|'))}
    : dados;
export const load = () => {
  try {
    return {
      ...SEED,
      ...semRotinas(JSON.parse(localStorage.getItem('planner2027_v1') ?? localStorage.getItem('planner2027'))),
    };
  } catch (e) {
    return SEED;
  }
};
