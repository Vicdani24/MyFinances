const CHAVE = "myFinances_despesasFixas";
const CHAVE_CARTOES = "myFinances_cartoes";

let despesas = JSON.parse(localStorage.getItem(CHAVE) || "[]");
let cartoes = JSON.parse(localStorage.getItem(CHAVE_CARTOES) || "[]");

function moeda(valor) {
  return Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function salvarDados() {
  localStorage.setItem(CHAVE, JSON.stringify(despesas));
}

function salvarCartoes() {
  localStorage.setItem(CHAVE_CARTOES, JSON.stringify(cartoes));
}

function mostrarTela(id) {
  document.querySelectorAll("main, section").forEach(tela => {
    tela.classList.add("escondido");
  });

  const destino = document.getElementById(id);

  if (destino) {
    destino.classList.remove("escondido");
  }
}

function abrirDespesas() {
  mostrarTela("telaDespesas");
  atualizarLista();
}

function abrirCartoes() {
  mostrarTela("telaCartoes");
  atualizarCartoes();
}

function voltarInicio() {
  mostrarTela("inicio");
}

function mostrarFormulario() {
  document.getElementById("formDespesa").classList.remove("escondido");
}

function esconderFormulario() {
  document.getElementById("formDespesa").classList.add("escondido");
  document.getElementById("formDespesa").reset();
}

document.getElementById("formDespesa").addEventListener("submit", function(e) {
  e.preventDefault();

  const nome = document.getElementById("nome").value.trim();
  const valor = Number(document.getElementById("valor").value);
  const vencimento = document.getElementById("vencimento").value;
  const recorrente = document.getElementById("recorrente").checked;

  if (!nome || !valor || valor <= 0 || !vencimento) {
    alert("Confira os dados da despesa.");
    return;
  }

  despesas.push({
    id: Date.now(),
    nome,
    valor,
    vencimento,
    recorrente
  });

  salvarDados();
  esconderFormulario();
  atualizarLista();
});

function atualizarLista() {
  const lista = document.getElementById("listaDespesas");
  const total = despesas.reduce((soma, item) => soma + item.valor, 0);

  document.getElementById("totalDespesas").textContent = moeda(total);
  lista.innerHTML = "";

  if (despesas.length === 0) {
    lista.textContent = "Nenhuma despesa cadastrada.";
    return;
  }

  despesas.forEach(item => {
    const data = new Date(item.vencimento + "T12:00:00");
    const dia = String(data.getDate()).padStart(2, "0");
    const mes = String(data.getMonth() + 1).padStart(2, "0");

    const cartao = document.createElement("div");
    cartao.className = "despesa";

    const titulo = document.createElement("strong");
    titulo.textContent = item.nome;

    const preco = document.createElement("p");
    preco.className = "preco";
    preco.textContent = moeda(item.valor);

    const vencimento = document.createElement("p");
    vencimento.textContent = item.recorrente
      ? "Vencimento: todo dia " + dia
      : "Vencimento: " + dia + "/" + mes;

    const repeticao = document.createElement("p");
    repeticao.textContent = item.recorrente
      ? "Repete todos os meses"
      : "Despesa única";

    const excluir = document.createElement("button");
    excluir.className = "excluir";
    excluir.textContent = "Excluir";
    excluir.onclick = () => excluirDespesa(item.id);

    cartao.append(titulo, preco, vencimento, repeticao, excluir);
    lista.appendChild(cartao);
  });
}

function excluirDespesa(id) {
  if (!confirm("Deseja excluir esta despesa definitivamente?")) return;

  despesas = despesas.filter(item => item.id !== id);
  salvarDados();
  atualizarLista();
}

// CARTÕES DE CRÉDITO

function mostrarFormularioCartao() {
  document.getElementById("formCartao").classList.remove("escondido");
}

function esconderFormularioCartao() {
  document.getElementById("formCartao").classList.add("escondido");
  document.getElementById("formCartao").reset();
}

document.getElementById("formCartao").addEventListener("submit", function(e) {
  e.preventDefault();

  const banco = document.getElementById("banco").value.trim();
  const nome = document.getElementById("nomeCartao").value.trim();
  const limite = Number(document.getElementById("limite").value);
  const fatura = Number(document.getElementById("fatura").value);
  const fechamento = Number(document.getElementById("fechamento").value);
  const vencimento = Number(document.getElementById("diaVencimento").value);

  if (!banco || !nome || limite <= 0 || fatura < 0 ||
      fechamento < 1 || fechamento > 31 ||
      vencimento < 1 || vencimento > 31) {
    alert("Confira os dados do cartão.");
    return;
  }

  if (fatura > limite) {
    if (!confirm("A fatura está maior que o limite. Deseja continuar?")) return;
  }

  cartoes.push({
    id: Date.now(),
    banco,
    nome,
    limite,
    fatura,
    fechamento,
    vencimento
  });

  salvarCartoes();
  esconderFormularioCartao();
  atualizarCartoes();
});

function atualizarCartoes() {
  const lista = document.getElementById("listaCartoes");
  const limiteGeral = cartoes.reduce((soma, item) => soma + item.limite, 0);

  document.getElementById("limiteGeral").textContent = moeda(limiteGeral);
  lista.innerHTML = "";

  if (cartoes.length === 0) {
    lista.textContent = "Nenhum cartão cadastrado.";
    return;
  }

  cartoes.forEach(item => {
    const disponivel = item.limite - item.fatura;

    const cartao = document.createElement("div");
    cartao.className = "cartao";

    const topo = document.createElement("div");
    topo.className = "cartao-topo";

    const banco = document.createElement("span");
    banco.className = "cartao-nome";
    banco.textContent = item.banco;

    const icone = document.createElement("span");
    icone.textContent = "💳";

    topo.append(banco, icone);

    const nome = document.createElement("p");
    nome.style.marginTop = "8px";
    nome.textContent = item.nome;

    const limite = document.createElement("div");
    limite.className = "cartao-limite";
    limite.textContent = moeda(item.limite);

    const legenda = document.createElement("small");
    legenda.textContent = "Limite total";

    const dados = document.createElement("div");
    dados.className = "cartao-dados";

    const coluna1 = document.createElement("div");
    const titulo1 = document.createElement("small");
    titulo1.textContent = "Fatura atual";
    const valor1 = document.createElement("strong");
    valor1.textContent = moeda(item.fatura);
    coluna1.append(titulo1, valor1);

    const coluna2 = document.createElement("div");
    const titulo2 = document.createElement("small");
    titulo2.textContent = "Disponível";
    const valor2 = document.createElement("strong");
    valor2.textContent = moeda(disponivel);
    coluna2.append(titulo2, valor2);

    dados.append(coluna1, coluna2);

    const datas = document.createElement("div");
    datas.className = "cartao-dados";

    const fechamento = document.createElement("small");
    fechamento.textContent = "Fecha dia " + item.fechamento;

    const vencimento = document.createElement("small");
    vencimento.textContent = "Vence dia " + item.vencimento;

    datas.append(fechamento, vencimento);

    cartao.append(topo, nome, limite, legenda, dados, datas);

    const acoes = document.createElement("div");
    acoes.className = "cartao-acoes";

    const editar = document.createElement("button");
    editar.className = "botao-cancelar";
    editar.textContent = "Editar";
    editar.onclick = () => editarCartao(item.id);

    const excluir = document.createElement("button");
    excluir.className = "excluir";
    excluir.textContent = "Excluir";
    excluir.onclick = () => excluirCartao(item.id);

    acoes.append(editar, excluir);
    lista.append(cartao, acoes);
  });
}

function editarCartao(id) {
  const item = cartoes.find(c => c.id === id);
  if (!item) return;

  document.getElementById("banco").value = item.banco;
  document.getElementById("nomeCartao").value = item.nome;
  document.getElementById("limite").value = item.limite;
  document.getElementById("fatura").value = item.fatura;
  document.getElementById("fechamento").value = item.fechamento;
  document.getElementById("diaVencimento").value = item.vencimento;

  cartoes = cartoes.filter(c => c.id !== id);
  salvarCartoes();
  atualizarCartoes();
  mostrarFormularioCartao();

  const formulario = document.getElementById("formCartao");
  formulario.onsubmit = function(e) {
    e.preventDefault();

    const banco = document.getElementById("banco").value.trim();
    const nome = document.getElementById("nomeCartao").value.trim();
    const limite = Number(document.getElementById("limite").value);
    const fatura = Number(document.getElementById("fatura").value);
    const fechamento = Number(document.getElementById("fechamento").value);
    const vencimento = Number(document.getElementById("diaVencimento").value);

    if (!banco || !nome || limite <= 0 || fatura < 0 ||
        fechamento < 1 || fechamento > 31 ||
        vencimento < 1 || vencimento > 31) {
      alert("Confira os dados do cartão.");
      return;
    }

    cartoes.push({ id, banco, nome, limite, fatura, fechamento, vencimento });
    salvarCartoes();
    formulario.onsubmit = null;
    formulario.reset();
    esconderFormularioCartao();
    atualizarCartoes();
  };
}

function excluirCartao(id) {
  if (!confirm("Deseja excluir este cartão?")) return;

  cartoes = cartoes.filter(item => item.id !== id);
  salvarCartoes();
  atualizarCartoes();
}

atualizarLista();
atualizarCartoes();
