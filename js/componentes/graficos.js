// Gráfico de linhas e cores dos gráficos.
import {byDate} from '../base/datas.js';
import {h, html} from '../base/react.js';
import {isM} from './basicos.js';

export const CORES = ['#C9184A', '#FF4D6D', '#A4133C', '#FFB3C1', '#590D22', '#FF758F'];
export function Chart({data, series}) {
  const C = Recharts;
  return html`<${C.ResponsiveContainer} width="100%" height=${280}><${C.LineChart} data=${data}><${C.CartesianGrid} stroke="#FFB3C1" strokeDasharray="3 3"/><${C.XAxis} dataKey="label" stroke="#FF4D6D"/><${C.YAxis} stroke="#FF4D6D" domain=${['auto', 'auto']}/><${C.Tooltip} trigger=${isM() ? 'click' : 'hover'}/><${C.Legend} iconSize=${10} wrapperStyle=${{fontSize: 12}}/>${series.map(([k, n], i) => h(C.Line, {key: k, dataKey: k, name: n, stroke: CORES[i], strokeWidth: 3, connectNulls: true}))}<//><//>`;
}
export const points = (list, keys) =>
  byDate(list).map(x => ({
    label: x.date.split('-').reverse().join('/'),
    ...Object.fromEntries(keys.map(k => [k, x[k] === '' || x[k] == null ? null : +x[k]])),
  }));
