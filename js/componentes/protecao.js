// Se uma aba der erro, só ela para. O resto do planner continua funcionando.
import {html} from '../base/react.js';

export class Protecao extends React.Component {
  state = {erro: null};
  static getDerivedStateFromError(erro) {
    return {erro};
  }
  render() {
    const {erro} = this.state;
    if (!erro) return this.props.children;
    const detalhe = 'Aba: ' + this.props.aba + '\n' + (erro.stack || erro);
    return html`<section class="card" role="alert">
      <h3>Esta aba teve um problema</h3>
      <p class="my-2">Seus dados continuam salvos e as outras abas funcionam. Copie o texto abaixo e mande para o Claude.</p>
      <textarea class="in w-full" rows="6" readOnly value=${detalhe}></textarea>
      <button class="chip mt-2" onClick=${() => this.setState({erro: null})}>Tentar de novo</button>
    </section>`;
  }
}