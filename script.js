let dados = JSON.parse(localStorage.getItem("controleBrownieRapidoV2")) || {
  sabores: {},
  vendas: []
};

const cores = [
  "#6f2e1b",
  "#9b2c2c",
  "#b7791f",
  "#2f855a",
  "#2b6cb0",
  "#6b46c1",
  "#b83280",
  "#285e61",
  "#975a16",
  "#4a5568"
];

function salvar() {
  localStorage.setItem("controleBrownieRapidoV2", JSON.stringify(dados));
}

function dinheiro(valor) {
  return Number(valor || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function hojeBR() {
  return new Date().toLocaleDateString("pt-BR");
}

function gerarId() {
  return Date.now().toString() + Math.floor(Math.random() * 1000).toString();
}

function pegarCorDoSabor(sabor) {
  if (!dados.sabores[sabor].cor) {
    const totalSabores = Object.keys(dados.sabores).length;
    dados.sabores[sabor].cor = cores[(totalSabores - 1) % cores.length];
  }

  return dados.sabores[sabor].cor;
}

function adicionarEstoque() {
  const sabor = document.getElementById("saborCadastro").value.trim();
  const qtd = Number(document.getElementById("qtdCadastro").value);
  const preco = Number(document.getElementById("precoCadastro").value);

  if (!sabor || qtd <= 0 || preco <= 0) {
    alert("Preencha sabor, quantidade e preço corretamente.");
    return;
  }

  if (!dados.sabores[sabor]) {
    const totalSabores = Object.keys(dados.sabores).length;

    dados.sabores[sabor] = {
      estoque: 0,
      produzido: 0,
      vendido: 0,
      preco: preco,
      cor: cores[totalSabores % cores.length]
    };
  }

  dados.sabores[sabor].estoque += qtd;
  dados.sabores[sabor].produzido += qtd;
  dados.sabores[sabor].preco = preco;

  document.getElementById("saborCadastro").value = "";
  document.getElementById("qtdCadastro").value = "";
  document.getElementById("precoCadastro").value = "";

  salvar();
  atualizarTela();
}

function venderUm(sabor) {
  const item = dados.sabores[sabor];

  if (!item || item.estoque <= 0) {
    alert("Esse sabor está sem estoque.");
    return;
  }

  item.estoque -= 1;
  item.vendido += 1;

  dados.vendas.unshift({
    id: gerarId(),
    data: hojeBR(),
    hora: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
    sabor: sabor,
    qtd: 1,
    total: item.preco,
    cancelada: false
  });

  salvar();
  atualizarTela();
}

function cancelarVenda(id) {
  const venda = dados.vendas.find(v => v.id === id);

  if (!venda || venda.cancelada) return;

  if (!confirm("Cancelar essa venda? A unidade voltará para o estoque.")) return;

  venda.cancelada = true;

  if (dados.sabores[venda.sabor]) {
    dados.sabores[venda.sabor].estoque += venda.qtd;
    dados.sabores[venda.sabor].vendido -= venda.qtd;

    if (dados.sabores[venda.sabor].vendido < 0) {
      dados.sabores[venda.sabor].vendido = 0;
    }
  }

  salvar();
  atualizarTela();
}

function ajustarEstoque(sabor, valor) {
  if (!dados.sabores[sabor]) return;

  dados.sabores[sabor].estoque += valor;

  if (valor > 0) {
    dados.sabores[sabor].produzido += valor;
  }

  if (dados.sabores[sabor].estoque < 0) {
    dados.sabores[sabor].estoque = 0;
  }

  salvar();
  atualizarTela();
}

function atualizarPreco(sabor) {
  const novoPreco = prompt("Novo preço para " + sabor + ":", dados.sabores[sabor].preco);

  if (novoPreco === null) return;

  const preco = Number(novoPreco.replace(",", "."));

  if (preco <= 0 || isNaN(preco)) {
    alert("Preço inválido.");
    return;
  }

  dados.sabores[sabor].preco = preco;
  salvar();
  atualizarTela();
}

function atualizarTela() {
  const botoesVenda = document.getElementById("botoesVenda");
  const listaEstoque = document.getElementById("listaEstoque");
  const ultimasVendas = document.getElementById("ultimasVendas");

  botoesVenda.innerHTML = "";
  listaEstoque.innerHTML = "";
  ultimasVendas.innerHTML = "";

  let estoqueTotal = 0;
  let vendidosHoje = 0;
  let faturamentoHoje = 0;

  const sabores = Object.keys(dados.sabores);

  if (sabores.length === 0) {
    botoesVenda.innerHTML = `<div class="vazio">Cadastre um sabor primeiro.</div>`;
    listaEstoque.innerHTML = `<div class="vazio">Nenhum sabor cadastrado ainda.</div>`;
  }

  sabores.forEach(sabor => {
    const item = dados.sabores[sabor];
    const cor = pegarCorDoSabor(sabor);

    estoqueTotal += item.estoque;

    const classe = item.estoque <= 0 ? "botao-sabor sem-estoque" : "botao-sabor";

    botoesVenda.innerHTML += `
      <button class="${classe}" style="background:${cor}" onclick="venderUm('${sabor}')" ${item.estoque <= 0 ? "disabled" : ""}>
        +1 ${sabor}
        <small>${item.estoque} em estoque • ${dinheiro(item.preco)}</small>
      </button>
    `;

    listaEstoque.innerHTML += `
      <div class="item-estoque">
        <div>
          <div class="nome">
            <span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${cor};margin-right:6px;"></span>
            ${sabor}
          </div>
          <div class="info">
            Estoque: ${item.estoque} • Produzidos: ${item.produzido} • Vendidos: ${item.vendido} • Preço: ${dinheiro(item.preco)}
          </div>
        </div>
        <div class="acoes">
          <button class="mini" onclick="ajustarEstoque('${sabor}', -1)">-</button>
          <button class="mini" onclick="ajustarEstoque('${sabor}', 1)">+</button>
          <button class="mini" onclick="atualizarPreco('${sabor}')">R$</button>
        </div>
      </div>
    `;
  });

  const hoje = hojeBR();

  dados.vendas.forEach(venda => {
    if (venda.data === hoje && !venda.cancelada) {
      vendidosHoje += venda.qtd;
      faturamentoHoje += venda.total;
    }
  });

  dados.vendas.slice(0, 12).forEach(venda => {
    const textoCancelada = venda.cancelada ? " • CANCELADA" : "";
    const totalTexto = venda.cancelada ? "Cancelada" : dinheiro(venda.total);

    ultimasVendas.innerHTML += `
      <div class="item-venda">
        <div>
          <div class="nome">${venda.sabor}</div>
          <div class="info">${venda.data} às ${venda.hora}${textoCancelada}</div>
        </div>
        <div class="acoes">
          <strong>${totalTexto}</strong>
          ${!venda.cancelada ? `<button class="cancelar" onclick="cancelarVenda('${venda.id}')">Cancelar</button>` : ""}
        </div>
      </div>
    `;
  });

  if (dados.vendas.length === 0) {
    ultimasVendas.innerHTML = `<div class="vazio">Nenhuma venda registrada ainda.</div>`;
  }

  document.getElementById("estoqueTotal").textContent = estoqueTotal;
  document.getElementById("vendidosHoje").textContent = vendidosHoje;
  document.getElementById("faturamentoHoje").textContent = dinheiro(faturamentoHoje);

  salvar();
}

function limparTudo() {
  if (!confirm("Tem certeza que deseja apagar tudo?")) return;

  localStorage.removeItem("controleBrownieRapidoV2");
  dados = {
    sabores: {},
    vendas: []
  };
  atualizarTela();
}

atualizarTela();
