// Lê os dados salvos neste aparelho.
import {SEED} from './dados-iniciais.js';

export const load = () => {
  try {
    return {...SEED, ...JSON.parse(localStorage.getItem('planner2027_v1') ?? localStorage.getItem('planner2027'))};
  } catch (e) {
    return SEED;
  }
};
