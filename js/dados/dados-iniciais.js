// Dados de exemplo de quem abre o planner pela primeira vez. Todo dado novo precisa de um valor inicial aqui.
import {HOJE, iso} from '../base/datas.js';
import {uid} from '../base/formatos.js';

export const R = (keys, ...rows) =>
  rows.map(r => Object.fromEntries([['id', uid()], ...keys.split(' ').map((k, i) => [k, r[i]])]));
export const SEED = {
  am: R('n p', ['Limpeza', 'Gel de limpeza'], ['Hidratação', 'Hidratante leve'], ['Protetor solar', 'FPS 50']),
  pm: R(
    'n p',
    ['Limpeza', 'Água micelar + gel'],
    ['Sérum / tratamento', 'Niacinamida'],
    ['Hidratação', 'Creme noturno'],
  ),
  meds: R('n dose hora', ['Vitamina D', '1 cápsula', '08:00'], ['Magnésio', '1 cápsula', '22:00']),
  habits: R('n', ['Comer uma fruta'], ['Ler 10 páginas'], ['Alongar']),
  chk: {},
  water: {},
  meta: {kcal: 1800, p: 100, c: 200, f: 60},
  food: {
    [HOJE]: R(
      'meal n g kcal p c f',
      ['Café da manhã', 'Iogurte natural', 170, 110, 7, 9, 5],
      ['Café da manhã', 'Banana', 100, 89, 1, 23, 0],
      ['Almoço', 'Arroz e feijão', 250, 320, 12, 60, 3],
      ['Almoço', 'Frango grelhado', 120, 198, 37, 0, 4],
    ),
  },
  ev: R(
    'date time title desc',
    [HOJE, '09:00', 'Planejar o ano', 'Revisar as metas de 2027'],
    ['2027-01-08', '18:30', 'Consulta de rotina', 'Levar exames'],
  ),
  cyc: {start: '2027-01-05', len: 28, per: 5},
  log: {},
  syms: R(
    'n',
    ['Cólica'],
    ['Dor de cabeça'],
    ['Enjoo'],
    ['Inchaço'],
    ['Acne'],
    ['Humor / TPM'],
    ['Energia alta'],
    ['Energia baixa'],
    ['Sensibilidade nos seios'],
  ),
  sched: ['Descanso', 'A', 'B', 'Descanso', 'C', 'D', 'A'],
  plans: {
    A: R(
      'n s r kg t',
      ['Agachamento livre', 4, '10', 30, 90],
      ['Leg press 45°', 4, '12', 80, 90],
      ['Cadeira extensora', 3, '15', 25, 60],
      ['Elevação pélvica', 4, '12', 40, 75],
    ),
    B: R('n s r kg t', ['Puxada frontal', 4, '12', 30, 60], ['Remada baixa', 3, '12', 25, 60]),
    C: R('n s r kg t', ['Stiff', 4, '10', 30, 90], ['Mesa flexora', 3, '12', 20, 60]),
    D: R('n s r kg t', ['Desenvolvimento', 3, '12', 8, 60], ['Elevação lateral', 3, '15', 5, 45]),
    Descanso: [],
  },
  done: {},
  sem: Object.fromEntries(
    ['2027.1', '2027.2'].map(k => {
      const subs = [1, 2, 3, 4, 5].map((n, i) => ({
        id: uid(),
        n: 'Matéria ' + n,
        prof: '',
        cor: ['#C9184A', '#FF4D6D', '#590D22', '#A4133C', '#FF758F'][i],
        ch: 60,
        faltas: 0,
        notas: '',
      }));
      return [
        k,
        {
          subs,
          grid: {'1-19': subs[0].id, '3-20': subs[1].id},
          tasks: R('mat tipo n date', [
            subs[0].id,
            'Prova',
            'Prova 1 (exemplo)',
            k === '2027.1' ? '2027-03-15' : '2027-09-15',
          ]),
        },
      ];
    }),
  ),
  cons: R(
    'esp nome date time local status nota',
    ['Ginecologista', 'Dra. Exemplo', '2027-01-12', '10:00', 'Clínica', 'Agendado', 'Levar exames anteriores'],
    ['Psicóloga', 'Profissional Exemplo', '2027-01-19', '18:00', 'Online', 'Agendado', 'Pauta: rotina e sono'],
  ),
  sync: true,
  fin: {
    '01': {
      meta: 500,
      guardado: 300,
      items: R(
        'tipo n cat v venc pago',
        ['Receita', 'Salário', 'Salário', 3000, '', false],
        ['Despesa', 'Aluguel', 'Moradia', 1200, '2027-01-10', true],
        ['Despesa', 'Mercado', 'Alimentação', 600, '2027-01-15', false],
      ),
    },
  },
  bio: R(
    'date peso gord musc visc tmb agua',
    ['2027-01-10', 65, 28, 24, 6, 1380, 52],
    ['2027-03-10', 64, 26.5, 24.6, 5, 1400, 53],
  ),
  blood: R(
    'date fer ferr vitd b12 col ldl hdl li liobs',
    ['2027-01-10', 80, 35, 28, 400, 185, 110, 55, '', ''],
    ['2027-04-10', 95, 48, 36, 450, 178, 102, 58, '', ''],
  ),
  markers: [],
  notas: [],
  chat: [],
  humor: {},
  lido: {},
  lim: {},
  plano: {},
  viagens: [
    {
      id: 'v1',
      dest: 'Viagem de exemplo',
      ini: '2027-07-10',
      fim: '2027-07-15',
      orc: 2000,
      guardado: 500,
      mala: [
        {id: 'm1', n: 'Documentos'},
        {id: 'm2', n: 'Remédios e suplementos'},
      ],
      roteiro: [],
    },
  ],
  vision: R('frase cat fav img', ['Um passo de cada vez', 'Vida', true, ''], ['Um canto só meu', 'Casa', false, '']),
  cidade: {modo: 'auto', nome: 'Belo Horizonte, MG', lat: -19.92, lon: -43.94},
  metaSono: {min: 7, max: 8},
  lerNotas: false,
  sono: {
    '2026-12-30': {deitou: '23:30', acordou: '06:30', q: 3, tags: ['acordei à noite'], ex: true},
    '2026-12-31': {deitou: '23:00', acordou: '06:45', q: 4, tags: ['descansada'], ex: true},
    '2027-01-01': {deitou: '00:15', acordou: '07:30', q: 3, tags: [], ex: true},
  },
  cadernos: [
    {id: 'c1', titulo: 'Nota de exemplo', cat: 'Ideias', pin: true, n: 'Toque para editar. Salva sozinho.', mod: 0},
  ],
  bip: Object.fromEntries(
    ['E2', 'E2', 'D2', 'D3', 'E2', 'M3', 'H4', 'H4', 'E3', 'E3'].map((c, i) => {
      const k = new Date(2026, 11, 23 + i, 12),
        e = {D: 'Depressão', E: 'Estável', M: 'Misto', H: 'Hipomania'}[c[0]];
      return [
        iso(k),
        {
          estado: e,
          energia: +c[1],
          irrit: e === 'Estável' ? 1 : 3,
          sint:
            e === 'Depressão'
              ? {lentidao: 2, tristeza: 2, fadiga: 3, hipersonia: 1}
              : e === 'Estável'
                ? i % 2
                  ? {ansiedade: 1, boca: 1}
                  : {sede: 1}
                : {acelerado: 2, sono_menos: 2, insonia: 2, tensao: 1},
          gat: e === 'Estável' ? [] : ['noite mal dormida', e === 'Depressão' ? 'trabalho' : 'faculdade'],
          ex: true,
        },
      ];
    }),
  ),
  diu: {},
  rot: {ini: '08:00', fim: '17:00', dias: [1, 2, 3, 4, 5], treino: '06:00', tdur: 60},
  buf: {on: false, min: 15},
  folga: {},
  noGoogle: {},
  hidr: {meta: 1800, horas: '07:00, 08:30, 10:00, 11:00, 14:30, 16:00, 17:00, 19:00, 21:00'},
  blk: {},
  low: {},
  pmin: 60,
  quick: '',
  ref: {},
  est: {unha: {date: '', prof: '', val: ''}, sob: {date: '', prof: '', val: ''}},
  casa: R(
    'freq n quem ok',
    ['Diário rápido', 'Lavar a pia', 'Eu', false],
    ['Diário rápido', 'Tirar o lixo', 'Namorado', false],
    ['Diário rápido', 'Arrumar a cama', 'Eu', false],
    ['Semanal', 'Trocar roupa de cama', 'Juntos', false],
    ['Semanal', 'Limpar banheiro', 'Juntos', false],
    ['Semanal', 'Lavar roupa', 'Eu', false],
    ['Mensal / Pesado', 'Limpar geladeira', 'Juntos', false],
    ['Mensal / Pesado', 'Organizar armários', 'Eu', false],
  ),
  cursos: R('n plat ch pri status', [
    'Excel para Administração (exemplo)',
    'Plataforma online',
    20,
    'Média',
    'Na fila',
  ]),
  livros: R('n fmt pag micro', ['Livro de exemplo', 'E-book', 'Página 1', '5 páginas por dia']),
  // Metas: como está cada área da vida (em %) e como 2027 vai ser
  roda: {Saúde: 50, 'Carreira/Estudos': 50, Financeiro: 50, Amor: 50, Pessoal: 50, Autocuidado: 50},
  sent: ['radiante', 'calma', 'livre', 'leve', 'amada', 'inspirada', 'forte', 'segura'],
  goals: [
    [
      'Financeiro',
      'Criar reserva de emergência',
      '2027-12-31',
      ['Definir o valor', 'Automatizar aporte', 'Chegar a 50%'],
    ],
  ].map(([cat, title, due, s]) => ({
    id: uid(),
    cat,
    title,
    due,
    steps: s.map(n => ({id: uid(), n, ok: false})),
  })),
};
