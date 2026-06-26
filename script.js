let dados=JSON.parse(localStorage.getItem("controleBrowniePwaV17"))||JSON.parse(localStorage.getItem("controleBrowniePwaV16"))||JSON.parse(localStorage.getItem("controleBrowniePwaV15"))||JSON.parse(localStorage.getItem("controleBrowniePwaV14Corrigido"))||JSON.parse(localStorage.getItem("controleBrowniePwaV13"))||JSON.parse(localStorage.getItem("controleBrowniePwaV12"))||JSON.parse(localStorage.getItem("controleBrowniePwaV11"))||JSON.parse(localStorage.getItem("controleBrowniePwaV10"))||JSON.parse(localStorage.getItem("controleBrowniePwaV8"))||JSON.parse(localStorage.getItem("controleBrowniePwaV7"))||JSON.parse(localStorage.getItem("controleBrowniePwaV6"))||{sabores:{},vendas:[]};
let vendaPendente=null;
let pendentesAberto=false;
const cores=["#6f2e1b","#9b2c2c","#b7791f","#2f855a","#2b6cb0","#6b46c1","#b83280","#285e61","#975a16","#4a5568"];
function salvar(){localStorage.setItem("controleBrowniePwaV17",JSON.stringify(dados))}
function dinheiro(v){return Number(v||0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}
function hojeBR(){return new Date().toLocaleDateString("pt-BR")}
function dataISO(){return new Date().toISOString()}
function gerarId(){return Date.now().toString()+Math.floor(Math.random()*1000)}
function dataVenda(v){if(v.iso)return new Date(v.iso);const p=(v.data||"").split("/");if(p.length===3)return new Date(+p[2],+p[1]-1,+p[0]);return new Date()}
function inicioDaSemana(){const h=new Date(),d=h.getDay(),dif=d===0?6:d-1,i=new Date(h);i.setDate(h.getDate()-dif);i.setHours(0,0,0,0);return i}
function inicioDoMes(){const h=new Date();return new Date(h.getFullYear(),h.getMonth(),1)}
function custoSabor(s){return Number(dados.sabores[s]?.custo||0)}
function lucroDaVenda(v){if(v.cancelada)return 0;const c=Number(v.custoUnitario??custoSabor(v.sabor));return v.total-(c*v.qtd)}
function corDoSabor(sabor){
  return (dados.sabores[sabor] && dados.sabores[sabor].cor) ? dados.sabores[sabor].cor : "#4a1d12";
}

function alternarCadastroSabor(){const area=document.getElementById("areaCadastroSabor");area.style.display=area.style.display==="none"?"block":"none"}
function adicionarEstoque(){const sabor=document.getElementById("saborCadastro").value.trim(),qtd=Number(document.getElementById("qtdCadastro").value),preco=Number(document.getElementById("precoCadastro").value),custo=Number(document.getElementById("custoCadastro").value||0);if(!sabor||qtd<=0||preco<=0){alert("Preencha sabor, quantidade e preço.");return}if(!dados.sabores[sabor]){const total=Object.keys(dados.sabores).length;dados.sabores[sabor]={estoque:0,produzido:0,vendido:0,preco,custo,cor:cores[total%cores.length]}}dados.sabores[sabor].estoque+=qtd;dados.sabores[sabor].produzido+=qtd;dados.sabores[sabor].preco=preco;dados.sabores[sabor].custo=custo;["saborCadastro","qtdCadastro","precoCadastro","custoCadastro"].forEach(id=>document.getElementById(id).value="");document.getElementById("areaCadastroSabor").style.display="none";salvar();atualizarTela()}
function produzirRapido(s,q){if(!dados.sabores[s])return;dados.sabores[s].estoque+=q;dados.sabores[s].produzido+=q;salvar();atualizarTela()}
function prepararVenda(s){const item=dados.sabores[s];if(!item||item.estoque<=0){alert("Esse sabor está sem estoque.");return}vendaPendente=s;document.getElementById("vendaSaborSelecionado").textContent=s;document.getElementById("vendaPrecoSelecionado").textContent="Preço unitário: "+dinheiro(item.preco);document.getElementById("vendaCustoSelecionado").textContent="Custo unitário: "+dinheiro(custoSabor(s));document.getElementById("vendaEstoqueSelecionado").textContent="Estoque: "+item.estoque;document.getElementById("compradorVenda").value="";document.getElementById("quantidadeVenda").value=1;document.getElementById("areaConfirmarVenda").style.display="block";atualizarTotalVenda();window.scrollTo({top:document.getElementById("areaConfirmarVenda").offsetTop-10,behavior:"smooth"})}
function cancelarConfirmacaoVenda(){vendaPendente=null;document.getElementById("areaConfirmarVenda").style.display="none"}
function quantidadeAtualVenda(){let q=Number(document.getElementById("quantidadeVenda").value);if(isNaN(q)||q<=0)q=1;return Math.floor(q)}
function atualizarTotalVenda(){if(!vendaPendente)return;const item=dados.sabores[vendaPendente];let q=quantidadeAtualVenda();if(q>item.estoque){q=item.estoque;document.getElementById("quantidadeVenda").value=q}if(q<1){q=1;document.getElementById("quantidadeVenda").value=1}document.getElementById("totalVendaSelecionada").textContent=dinheiro(q*item.preco);document.getElementById("lucroVendaSelecionada").textContent=dinheiro(q*(item.preco-custoSabor(vendaPendente)))}
function alterarQuantidadeVenda(v){document.getElementById("quantidadeVenda").value=quantidadeAtualVenda()+v;atualizarTotalVenda()}
function definirQuantidadeVenda(q){document.getElementById("quantidadeVenda").value=q;atualizarTotalVenda()}
function confirmarVenda(){if(!vendaPendente)return;const s=vendaPendente,item=dados.sabores[s],q=quantidadeAtualVenda();if(q>item.estoque){alert("Estoque insuficiente.");return}let comprador=document.getElementById("compradorVenda").value.trim()||"Cliente avulso";item.estoque-=q;item.vendido+=q;dados.vendas.unshift({id:gerarId(),data:hojeBR(),iso:dataISO(),hora:new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}),sabor:s,comprador,qtd:q,total:item.preco*q,valorUnitario:item.preco,custoUnitario:custoSabor(s),pago:false,cancelada:false});cancelarConfirmacaoVenda();salvar();atualizarTela()}
function alternarPagamento(id){const v=dados.vendas.find(x=>x.id===id);if(!v||v.cancelada)return;v.pago=!v.pago;salvar();atualizarTela()}
function cancelarVendaHistorico(id){const v=dados.vendas.find(x=>x.id===id);if(!v||v.cancelada)return;if(!confirm("Cancelar esta venda?\n\n"+v.comprador+"\n"+v.sabor+" x"+v.qtd+"\n"+dinheiro(v.total)))return;v.cancelada=true;if(dados.sabores[v.sabor]){dados.sabores[v.sabor].estoque+=v.qtd;dados.sabores[v.sabor].vendido-=v.qtd;if(dados.sabores[v.sabor].vendido<0)dados.sabores[v.sabor].vendido=0}salvar();atualizarTela()}
function ajustarEstoque(s,v){const item=dados.sabores[s];if(!item)return;item.estoque+=v;if(v>0)item.produzido+=v;if(item.estoque<0)item.estoque=0;salvar();atualizarTela()}
function atualizarPreco(s){const n=prompt("Novo preço:",dados.sabores[s].preco);if(n===null)return;const p=Number(n.replace(",","."));if(p<=0||isNaN(p))return alert("Preço inválido.");dados.sabores[s].preco=p;salvar();atualizarTela()}
function atualizarCusto(s){const n=prompt("Novo custo estimado por brownie:",dados.sabores[s].custo||0);if(n===null)return;const c=Number(n.replace(",","."));if(c<0||isNaN(c))return alert("Custo inválido.");dados.sabores[s].custo=c;salvar();atualizarTela()}
function editarSabor(s){const n=prompt("Novo nome:",s);if(!n)return;const nome=n.trim();if(dados.sabores[nome])return alert("Já existe.");dados.sabores[nome]=dados.sabores[s];delete dados.sabores[s];dados.vendas.forEach(v=>{if(v.sabor===s)v.sabor=nome});salvar();atualizarTela()}
function excluirSabor(s){if(!confirm("Excluir sabor?"))return;delete dados.sabores[s];dados.vendas=dados.vendas.filter(v=>v.sabor!==s);salvar();atualizarTela()}
function atualizarFiltro(selectId){const sel=document.getElementById(selectId),atual=sel.value,dias=[...new Set(dados.vendas.map(v=>v.data||hojeBR()))];sel.innerHTML=dias.map(d=>`<option value="${d}">${d}</option>`).join("");if(dias.includes(atual))sel.value=atual;else if(dias.length)sel.value=dias[0]}
function somaVendas(filtro){let q=0,f=0,l=0,pend=0,rank={};dados.vendas.forEach(v=>{if(v.cancelada||!filtro(v))return;q+=v.qtd;f+=v.total;l+=lucroDaVenda(v);if(v.pago===false)pend+=v.total;rank[v.sabor]=(rank[v.sabor]||0)+v.qtd});return{q,f,l,pend,rank}}
function rankingHtml(titulo,rank){const arr=Object.entries(rank).sort((a,b)=>b[1]-a[1]);return arr.length?`<h3>${titulo}</h3>`+arr.map(([s,q],i)=>`<div class="linha-ranking"><span>${i+1}º ${s}</span><strong>${q} un.</strong></div>`).join(""):'<div class="vazio">Sem vendas.</div>'}
function calcularRelatorios(){const is=inicioDaSemana(),im=inicioDoMes(),sem=somaVendas(v=>dataVenda(v)>=is),mes=somaVendas(v=>dataVenda(v)>=im);document.getElementById("vendasSemana").textContent=sem.q+" brownies";document.getElementById("faturamentoSemana").textContent="Faturamento: "+dinheiro(sem.f);document.getElementById("lucroSemana").textContent="Lucro: "+dinheiro(sem.l);document.getElementById("vendasMes").textContent=mes.q+" brownies";document.getElementById("faturamentoMes").textContent="Faturamento: "+dinheiro(mes.f);document.getElementById("lucroMes").textContent="Lucro: "+dinheiro(mes.l);document.getElementById("rankingSabores").innerHTML=rankingHtml("Mais vendidos no mês",mes.rank);calcularRelatorioDiario()}
function calcularRelatorioDiario(){const dia=document.getElementById("filtroDiaRelatorio").value,rel=somaVendas(v=>(v.data||hojeBR())===dia);document.getElementById("vendasDia").textContent=rel.q+" brownies";document.getElementById("faturamentoDia").textContent="Faturamento: "+dinheiro(rel.f);document.getElementById("lucroDia").textContent="Lucro: "+dinheiro(rel.l);document.getElementById("pendenteDia").textContent="Pendente: "+dinheiro(rel.pend);document.getElementById("rankingDia").innerHTML=rankingHtml("Vendidos no dia selecionado",rel.rank)}
function montarHistoricoFiltrado(){const hist=document.getElementById("historicoVendas"),dia=document.getElementById("filtroDiaHistorico").value;const vendas=dados.vendas.filter(v=>(v.data||hojeBR())===dia);if(!vendas.length){hist.innerHTML='<div class="vazio">Nenhuma venda nesse dia.</div>';return}const rel=somaVendas(v=>(v.data||hojeBR())===dia);hist.innerHTML=`<div class="titulo-dia">${dia}</div><div class="resumo-dia">${rel.q} brownies • ${dinheiro(rel.f)} • Lucro ${dinheiro(rel.l)} • Pendente ${dinheiro(rel.pend)}</div>`+vendas.map(v=>`<div class="${v.cancelada?"item-venda cancelada":"item-venda"}"><div><div class="nome">${v.comprador||"Cliente avulso"}</div><div class="info"><span class="tag-sabor" style="background:${corDoSabor(v.sabor)}">${v.sabor} ×${v.qtd}</span> <span class="hora-venda">${v.hora}${v.cancelada?" • cancelada":""}</span></div><div class="info">Lucro: ${v.cancelada?"R$ 0,00":dinheiro(lucroDaVenda(v))}</div></div><div class="acoes"><strong>${v.cancelada?"Cancelada":dinheiro(v.total)}</strong>${!v.cancelada?`<button class="${v.pago===false?"status-toggle status-toggle-pendente":"status-toggle status-toggle-pago"}" onclick="alternarPagamento('${v.id}')">${v.pago===false?"Pendente":"Pago"}</button><button class="cancelar-venda" onclick="cancelarVendaHistorico('${v.id}')">↩ Cancelar</button>`:""}</div></div>`).join("")}


function alternarPendentes(){
  pendentesAberto=!pendentesAberto;
  montarPendentes();
}

function montarPendentes(){
  const area=document.getElementById("areaPendentes");
  const lista=document.getElementById("listaPendentes");
  const resumo=document.getElementById("resumoPendentes");
  if(!area||!lista||!resumo)return;

  const pendentes=dados.vendas.filter(v=>!v.cancelada && v.pago===false);
  const total=pendentes.reduce((s,v)=>s+v.total,0);

  const botao=document.getElementById("botaoPendentes");

  if(!pendentes.length){
    pendentesAberto=false;
    area.style.display="none";
    lista.innerHTML="";
    resumo.textContent="0 vendas pendentes • R$ 0,00";
    if(botao) botao.textContent="Ver pendentes";
    return;
  }

  if(botao) botao.textContent=pendentesAberto ? "Ocultar pendentes ("+pendentes.length+")" : "Ver pendentes ("+pendentes.length+") • "+dinheiro(total);

  if(!pendentesAberto){
    area.style.display="none";
    lista.innerHTML="";
    resumo.textContent=pendentes.length+" venda(s) pendente(s) • "+dinheiro(total);
    return;
  }

  area.style.display="block";
  resumo.textContent=pendentes.length+" venda(s) pendente(s) • "+dinheiro(total);

  lista.innerHTML=pendentes.map(v=>`
    <div class="item-pendente">
      <div>
        <div class="nome">${v.comprador||"Cliente avulso"}</div>
        <div class="info">
          <span class="tag-sabor" style="background:${corDoSabor(v.sabor)}">${v.sabor} ×${v.qtd}</span>
          <span class="hora-venda">${v.data} às ${v.hora}</span>
        </div>
      </div>
      <div class="acoes">
        <strong>${dinheiro(v.total)}</strong>
        <button class="status-toggle status-toggle-pendente" onclick="alternarPagamento('${v.id}')">Pendente</button>
      </div>
    </div>
  `).join("");
}

function atualizarTela(){const cartoes=document.getElementById("cartoesVenda"),estoque=document.getElementById("listaEstoque");cartoes.innerHTML="";estoque.innerHTML="";let et=0,vh=0,fh=0,lh=0;const sabores=Object.keys(dados.sabores);if(!sabores.length){cartoes.innerHTML='<div class="vazio">Cadastre um sabor primeiro.</div>';estoque.innerHTML='<div class="vazio">Nenhum sabor cadastrado ainda.</div>'}sabores.forEach(s=>{const item=dados.sabores[s],c=custoSabor(s);et+=item.estoque;const classe=item.estoque<=0?"cartao-sabor sem-estoque":"cartao-sabor";cartoes.innerHTML+=`<button class="${classe}" style="background:${item.cor}" onclick="prepararVenda('${s}')" ${item.estoque<=0?"disabled":""}><div><div class="nome-sabor">${s}</div><div class="preco-sabor">${dinheiro(item.preco)}</div><div class="estoque-sabor">Estoque: ${item.estoque}</div><div class="custo-sabor">Custo: ${dinheiro(c)} • Lucro un.: ${dinheiro(item.preco-c)}</div></div><div class="vender-texto">Vender</div></button>`;estoque.innerHTML+=`<div class="item-estoque"><div><div class="nome"><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${item.cor};margin-right:6px;"></span>${s}</div><div class="info">Estoque: ${item.estoque} • Produzidos: ${item.produzido} • Vendidos: ${item.vendido}</div><div class="info">Preço: ${dinheiro(item.preco)} • Custo estimado: ${dinheiro(c)} • Lucro un.: ${dinheiro(item.preco-c)}</div></div><div class="acoes"><button class="mini-largo" onclick="produzirRapido('${s}',5)">+5</button><button class="mini-largo" onclick="produzirRapido('${s}',10)">+10</button><button class="mini" onclick="ajustarEstoque('${s}',-1)">-</button><button class="mini" onclick="atualizarPreco('${s}')">R$</button><button class="mini custo-btn" onclick="atualizarCusto('${s}')">C</button><button class="mini editar" onclick="editarSabor('${s}')">✏️</button><button class="mini excluir" onclick="excluirSabor('${s}')">🗑️</button></div></div>`});dados.vendas.forEach(v=>{if(v.data===hojeBR()&&!v.cancelada){vh+=v.qtd;fh+=v.total;lh+=lucroDaVenda(v)}});document.getElementById("estoqueTotal").textContent=et;document.getElementById("vendidosHoje").textContent=vh;document.getElementById("faturamentoHoje").textContent=dinheiro(fh);document.getElementById("lucroHoje").textContent=dinheiro(lh);atualizarFiltro("filtroDiaHistorico");atualizarFiltro("filtroDiaRelatorio");calcularRelatorios();montarHistoricoFiltrado();montarPendentes();salvar()}
function limparTudo(){if(!confirm("Tem certeza que deseja apagar tudo?"))return;["controleBrowniePwaV17","controleBrowniePwaV16","controleBrowniePwaV15","controleBrowniePwaV14Corrigido","controleBrowniePwaV13","controleBrowniePwaV12","controleBrowniePwaV11","controleBrowniePwaV10","controleBrowniePwaV8","controleBrowniePwaV7","controleBrowniePwaV6"].forEach(k=>localStorage.removeItem(k));dados={sabores:{},vendas:[]};atualizarTela()}
atualizarTela();