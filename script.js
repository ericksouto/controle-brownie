let dados = JSON.parse(localStorage.getItem("controleBrowniePwaV7")) || JSON.parse(localStorage.getItem("controleBrowniePwaV6")) || JSON.parse(localStorage.getItem("controleBrowniePwaV5")) || JSON.parse(localStorage.getItem("controleBrowniePwaV4")) || JSON.parse(localStorage.getItem("controleBrowniePwaV3")) || { sabores: {}, vendas: [] };

let vendaPendente = null;

const cores = ["#6f2e1b","#9b2c2c","#b7791f","#2f855a","#2b6cb0","#6b46c1","#b83280","#285e61","#975a16","#4a5568"];

function salvar() {
  localStorage.setItem("controleBrowniePwaV7", JSON.stringify(dados));
}

function dinheiro(v) {
  return Number(v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function hojeBR() {
  return new Date().toLocaleDateString("pt-BR");
}

function dataISO() {
  return new Date().toISOString();
}

function gerarId() {
  return Date.now().toString() + Math.floor(Math.random() * 1000).toString();
}

function dataVenda(venda) {
  if (venda.iso) return new Date(venda.iso);
  const partes = (venda.data || "").split("/");
  if (partes.length === 3) return new Date(Number(partes[2]), Number(partes[1]) - 1, Number(partes[0]));
  return new Date();
}

function inicioDaSemana() {
  const hoje = new Date();
  const dia = hoje.getDay();
  const diferenca = dia === 0 ? 6 : dia - 1;
  const inicio = new Date(hoje);
  inicio.setDate(hoje.getDate() - diferenca);
  inicio.setHours(0,0,0,0);
  return inicio;
}

function inicioDoMes() {
  const hoje = new Date();
  return new Date(hoje.getFullYear(), hoje.getMonth(), 1);
}

function custoDoSabor(sabor) {
  return Number(dados.sabores[sabor]?.custo || 0);
}

function lucroDaVenda(venda) {
  if (venda.cancelada) return 0;
  const custoUnit = Number(venda.custoUnitario ?? custoDoSabor(venda.sabor) ?? 0);
  return venda.total - (custoUnit * venda.qtd);
}

function adicionarEstoque() {
  const sabor = document.getElementById("saborCadastro").value.trim();
  const qtd = Number(document.getElementById("qtdCadastro").value);
  const preco = Number(document.getElementById("precoCadastro").value);
  const custo = Number(document.getElementById("custoCadastro")?.value || 0);

  if (!sabor || qtd <= 0 || preco <= 0) {
    alert("Preencha sabor, quantidade e preço corretamente.");
    return;
  }

  if (!dados.sabores[sabor]) {
    const total = Object.keys(dados.sabores).length;
    dados.sabores[sabor] = { estoque: 0, produzido: 0, vendido: 0, preco: preco, custo: custo, cor: cores[total % cores.length] };
  }

  dados.sabores[sabor].estoque += qtd;
  dados.sabores[sabor].produzido += qtd;
  dados.sabores[sabor].preco = preco;
  dados.sabores[sabor].custo = custo;

  document.getElementById("saborCadastro").value = "";
  document.getElementById("qtdCadastro").value = "";
  document.getElementById("precoCadastro").value = "";
  if (document.getElementById("custoCadastro")) document.getElementById("custoCadastro").value = "";

  salvar();
  atualizarTela();
}

function produzirRapido(sabor, qtd) {
  if (!dados.sabores[sabor]) return;
  dados.sabores[sabor].estoque += qtd;
  dados.sabores[sabor].produzido += qtd;
  salvar();
  atualizarTela();
}

function prepararVenda(sabor) {
  const item = dados.sabores[sabor];

  if (!item || item.estoque <= 0) {
    alert("Esse sabor está sem estoque.");
    return;
  }

  vendaPendente = sabor;

  document.getElementById("vendaSaborSelecionado").textContent = sabor;
  document.getElementById("vendaPrecoSelecionado").textContent = "Preço unitário: " + dinheiro(item.preco);
  document.getElementById("vendaCustoSelecionado").textContent = "Custo unitário: " + dinheiro(item.custo || 0);
  document.getElementById("vendaEstoqueSelecionado").textContent = "Estoque: " + item.estoque;
  document.getElementById("compradorVenda").value = "";
  document.getElementById("quantidadeVenda").value = 1;
  document.getElementById("areaConfirmarVenda").style.display = "block";
  atualizarTotalVenda();

  window.scrollTo({ top: document.getElementById("areaConfirmarVenda").offsetTop - 10, behavior: "smooth" });
}

function cancelarConfirmacaoVenda() {
  vendaPendente = null;
  document.getElementById("areaConfirmarVenda").style.display = "none";
  document.getElementById("compradorVenda").value = "";
  document.getElementById("quantidadeVenda").value = 1;
}

function quantidadeAtualVenda() {
  let qtd = Number(document.getElementById("quantidadeVenda").value);
  if (isNaN(qtd) || qtd <= 0) qtd = 1;
  return Math.floor(qtd);
}

function atualizarTotalVenda() {
  if (!vendaPendente || !dados.sabores[vendaPendente]) return;

  const item = dados.sabores[vendaPendente];
  let qtd = quantidadeAtualVenda();

  if (qtd > item.estoque) {
    qtd = item.estoque;
    document.getElementById("quantidadeVenda").value = qtd;
  }

  if (qtd < 1) {
    qtd = 1;
    document.getElementById("quantidadeVenda").value = 1;
  }

  document.getElementById("totalVendaSelecionada").textContent = dinheiro(qtd * item.preco);
  document.getElementById("lucroVendaSelecionada").textContent = dinheiro(qtd * (item.preco - (item.custo || 0)));
}

function alterarQuantidadeVenda(valor) {
  let qtd = quantidadeAtualVenda();
  qtd += valor;
  document.getElementById("quantidadeVenda").value = qtd;
  atualizarTotalVenda();
}

function definirQuantidadeVenda(qtd) {
  document.getElementById("quantidadeVenda").value = qtd;
  atualizarTotalVenda();
}

function confirmarVenda() {
  if (!vendaPendente) return;

  const sabor = vendaPendente;
  const item = dados.sabores[sabor];
  const qtd = quantidadeAtualVenda();

  if (!item || item.estoque <= 0) {
    alert("Esse sabor está sem estoque.");
    cancelarConfirmacaoVenda();
    return;
  }

  if (qtd <= 0) {
    alert("Informe uma quantidade válida.");
    return;
  }

  if (qtd > item.estoque) {
    alert("Estoque insuficiente. Você tem apenas " + item.estoque + " unidade(s) em estoque.");
    atualizarTotalVenda();
    return;
  }

  let comprador = document.getElementById("compradorVenda").value.trim();
  if (!comprador) comprador = "Cliente avulso";

  item.estoque -= qtd;
  item.vendido += qtd;

  dados.vendas.unshift({
    id: gerarId(),
    data: hojeBR(),
    iso: dataISO(),
    hora: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
    sabor: sabor,
    comprador: comprador,
    qtd: qtd,
    total: item.preco * qtd,
    valorUnitario: item.preco,
    custoUnitario: item.custo || 0,
    cancelada: false
  });

  cancelarConfirmacaoVenda();
  salvar();
  atualizarTela();
}

function cancelarVendaHistorico(id) {
  const venda = dados.vendas.find(v => v.id === id);
  if (!venda || venda.cancelada) return;

  const comprador = venda.comprador || "Cliente avulso";
  const confirmar = confirm(
    "Cancelar esta venda?\\n\\nComprador: " + comprador +
    "\\nSabor: " + venda.sabor +
    "\\nQuantidade: " + venda.qtd +
    "\\nValor: " + dinheiro(venda.total)
  );
  if (!confirmar) return;

  venda.cancelada = true;

  if (dados.sabores[venda.sabor]) {
    dados.sabores[venda.sabor].estoque += venda.qtd;
    dados.sabores[venda.sabor].vendido -= venda.qtd;
    if (dados.sabores[venda.sabor].vendido < 0) dados.sabores[venda.sabor].vendido = 0;
  }

  salvar();
  atualizarTela();
}

function ajustarEstoque(sabor, valor) {
  if (!dados.sabores[sabor]) return;
  dados.sabores[sabor].estoque += valor;
  if (valor > 0) dados.sabores[sabor].produzido += valor;
  if (dados.sabores[sabor].estoque < 0) dados.sabores[sabor].estoque = 0;
  salvar();
  atualizarTela();
}

function atualizarPreco(sabor) {
  const novo = prompt("Novo preço para " + sabor + ":", dados.sabores[sabor].preco);
  if (novo === null) return;
  const preco = Number(novo.replace(",", "."));
  if (preco <= 0 || isNaN(preco)) {
    alert("Preço inválido.");
    return;
  }
  dados.sabores[sabor].preco = preco;
  salvar();
  atualizarTela();
}

function atualizarCusto(sabor) {
  const atual = dados.sabores[sabor].custo || 0;
  const novo = prompt("Novo custo por brownie para " + sabor + ":", atual);
  if (novo === null) return;
  const custo = Number(novo.replace(",", "."));
  if (custo < 0 || isNaN(custo)) {
    alert("Custo inválido.");
    return;
  }
  dados.sabores[sabor].custo = custo;
  salvar();
  atualizarTela();
}

function editarSabor(sabor) {
  const novoNome = prompt("Novo nome para o sabor:", sabor);
  if (!novoNome) return;

  const nomeFinal = novoNome.trim();
  if (!nomeFinal || nomeFinal === sabor) return;

  if (dados.sabores[nomeFinal]) {
    alert("Já existe um sabor com esse nome.");
    return;
  }

  dados.sabores[nomeFinal] = dados.sabores[sabor];
  delete dados.sabores[sabor];

  dados.vendas.forEach(venda => {
    if (venda.sabor === sabor) venda.sabor = nomeFinal;
  });

  salvar();
  atualizarTela();
}

function excluirSabor(sabor) {
  const confirmar = confirm("Excluir o sabor " + sabor + "? As vendas antigas desse sabor também serão removidas dos relatórios.");
  if (!confirmar) return;

  delete dados.sabores[sabor];
  dados.vendas = dados.vendas.filter(venda => venda.sabor !== sabor);

  salvar();
  atualizarTela();
}

function calcularRelatorios() {
  const inicioSemana = inicioDaSemana();
  const inicioMes = inicioDoMes();

  let qtdSemana = 0, fatSemana = 0, lucroSemana = 0;
  let qtdMes = 0, fatMes = 0, lucroMes = 0;
  const ranking = {};

  dados.vendas.forEach(venda => {
    if (venda.cancelada) return;
    const data = dataVenda(venda);
    const lucro = lucroDaVenda(venda);

    if (data >= inicioSemana) {
      qtdSemana += venda.qtd;
      fatSemana += venda.total;
      lucroSemana += lucro;
    }

    if (data >= inicioMes) {
      qtdMes += venda.qtd;
      fatMes += venda.total;
      lucroMes += lucro;
      ranking[venda.sabor] = (ranking[venda.sabor] || 0) + venda.qtd;
    }
  });

  document.getElementById("vendasSemana").textContent = qtdSemana + " brownies";
  document.getElementById("faturamentoSemana").textContent = "Faturamento: " + dinheiro(fatSemana);
  document.getElementById("lucroSemana").textContent = "Lucro: " + dinheiro(lucroSemana);
  document.getElementById("vendasMes").textContent = qtdMes + " brownies";
  document.getElementById("faturamentoMes").textContent = "Faturamento: " + dinheiro(fatMes);
  document.getElementById("lucroMes").textContent = "Lucro: " + dinheiro(lucroMes);

  const rankingDiv = document.getElementById("rankingSabores");
  const saboresRanking = Object.entries(ranking).sort((a,b) => b[1] - a[1]);

  if (saboresRanking.length === 0) {
    rankingDiv.innerHTML = '<div class="vazio">Sem vendas neste mês ainda.</div>';
    return;
  }

  rankingDiv.innerHTML = "<h3>Mais vendidos no mês</h3>" + saboresRanking.map(([sabor, qtd], index) => `
    <div class="linha-ranking">
      <span>${index + 1}º ${sabor}</span>
      <strong>${qtd} un.</strong>
    </div>
  `).join("");
}

function montarHistoricoPorDia() {
  const hist = document.getElementById("historicoVendas");
  hist.innerHTML = "";

  if (dados.vendas.length === 0) {
    hist.innerHTML = '<div class="vazio">Nenhuma venda registrada ainda.</div>';
    return;
  }

  const grupos = {};
  dados.vendas.slice(0, 80).forEach(v => {
    const dia = v.data || hojeBR();
    if (!grupos[dia]) grupos[dia] = [];
    grupos[dia].push(v);
  });

  Object.keys(grupos).forEach(dia => {
    const vendasDia = grupos[dia];
    let qtdDia = 0, fatDia = 0, lucroDia = 0;

    vendasDia.forEach(v => {
      if (!v.cancelada) {
        qtdDia += v.qtd;
        fatDia += v.total;
        lucroDia += lucroDaVenda(v);
      }
    });

    hist.innerHTML += `
      <div class="grupo-dia">
        <div class="titulo-dia">${dia}</div>
        <div class="resumo-dia">${qtdDia} brownies • ${dinheiro(fatDia)} • Lucro ${dinheiro(lucroDia)}</div>
      </div>
    `;

    vendasDia.forEach(v => {
      const comprador = v.comprador || "Cliente avulso";
      hist.innerHTML += `
        <div class="${v.cancelada ? "item-venda cancelada" : "item-venda"}">
          <div>
            <div class="nome">${comprador}</div>
            <div class="info">${v.sabor} • Qtd: ${v.qtd} • ${v.hora}${v.cancelada ? " • cancelada" : ""}</div>
            <div class="info">Lucro estimado: ${v.cancelada ? "R$ 0,00" : dinheiro(lucroDaVenda(v))}</div>
          </div>
          <div class="acoes">
            <strong>${v.cancelada ? "Cancelada" : dinheiro(v.total)}</strong>
            ${!v.cancelada ? `<button class="cancelar-venda" onclick="cancelarVendaHistorico('${v.id}')">↩ Cancelar</button>` : ""}
          </div>
        </div>
      `;
    });
  });
}

function atualizarTela() {
  const cartoes = document.getElementById("cartoesVenda");
  const estoque = document.getElementById("listaEstoque");
  cartoes.innerHTML = "";
  estoque.innerHTML = "";

  let estoqueTotal = 0;
  let vendidosHoje = 0;
  let faturamentoHoje = 0;
  let lucroHoje = 0;

  const sabores = Object.keys(dados.sabores);

  if (sabores.length === 0) {
    cartoes.innerHTML = '<div class="vazio">Cadastre um sabor primeiro.</div>';
    estoque.innerHTML = '<div class="vazio">Nenhum sabor cadastrado ainda.</div>';
  }

  sabores.forEach(sabor => {
    const item = dados.sabores[sabor];
    if (item.custo === undefined) item.custo = 0;
    estoqueTotal += item.estoque;

    const classe = item.estoque <= 0 ? "cartao-sabor sem-estoque" : "cartao-sabor";

    cartoes.innerHTML += `
      <button class="${classe}" style="background:${item.cor}" onclick="prepararVenda('${sabor}')" ${item.estoque <= 0 ? "disabled" : ""}>
        <div>
          <div class="nome-sabor">${sabor}</div>
          <div class="preco-sabor">${dinheiro(item.preco)}</div>
          <div class="estoque-sabor">Estoque: ${item.estoque}</div>
          <div class="custo-sabor">Custo: ${dinheiro(item.custo || 0)} • Lucro un.: ${dinheiro(item.preco - (item.custo || 0))}</div>
        </div>
        <div class="vender-texto">Vender</div>
      </button>
    `;

    estoque.innerHTML += `
      <div class="item-estoque">
        <div>
          <div class="nome">
            <span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${item.cor};margin-right:6px;"></span>
            ${sabor}
          </div>
          <div class="info">Estoque: ${item.estoque} • Produzidos: ${item.produzido} • Vendidos: ${item.vendido}</div>
          <div class="info">Preço: ${dinheiro(item.preco)} • Custo: ${dinheiro(item.custo || 0)} • Lucro un.: ${dinheiro(item.preco - (item.custo || 0))}</div>
        </div>
        <div class="acoes">
          <button class="mini-largo" onclick="produzirRapido('${sabor}', 10)">+10</button>
          <button class="mini-largo" onclick="produzirRapido('${sabor}', 20)">+20</button>
          <button class="mini-largo" onclick="produzirRapido('${sabor}', 30)">+30</button>
          <button class="mini" onclick="ajustarEstoque('${sabor}', -1)">-</button>
          <button class="mini" onclick="atualizarPreco('${sabor}')">R$</button>
          <button class="mini custo-btn" onclick="atualizarCusto('${sabor}')">C</button>
          <button class="mini editar" onclick="editarSabor('${sabor}')">✏️</button>
          <button class="mini excluir" onclick="excluirSabor('${sabor}')">🗑️</button>
        </div>
      </div>
    `;
  });

  const hoje = hojeBR();

  dados.vendas.forEach(v => {
    if (v.data === hoje && !v.cancelada) {
      vendidosHoje += v.qtd;
      faturamentoHoje += v.total;
      lucroHoje += lucroDaVenda(v);
    }
  });

  montarHistoricoPorDia();

  document.getElementById("estoqueTotal").textContent = estoqueTotal;
  document.getElementById("vendidosHoje").textContent = vendidosHoje;
  document.getElementById("faturamentoHoje").textContent = dinheiro(faturamentoHoje);
  document.getElementById("lucroHoje").textContent = dinheiro(lucroHoje);

  calcularRelatorios();
  salvar();
}

function limparTudo() {
  if (!confirm("Tem certeza que deseja apagar tudo?")) return;

  localStorage.removeItem("controleBrowniePwaV7");
  localStorage.removeItem("controleBrowniePwaV6");
  localStorage.removeItem("controleBrowniePwaV5");
  localStorage.removeItem("controleBrowniePwaV4");
  localStorage.removeItem("controleBrowniePwaV3");
  dados = { sabores: {}, vendas: [] };
  atualizarTela();
}

atualizarTela();
