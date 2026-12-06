const CHAVE = "myFinances_despesasFixas";

let despesas = JSON.parse(localStorage.getItem(CHAVE) || "[]");

function salvarDados() {
  localStorage.setItem(CHAVE, JSON.stringify(despesas));
}

function abrirDespesas() {
  document.getElementById("inicio").classList.add("escondido");
  document.getElementById("telaDespesas").classList.remove("escondido");
  atualizarLista();
}

function voltarInicio() {
  document.getElementById("telaDespesas").classList.add("escondido");
  document.getElementById("inicio").classList.remove("escondido");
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

  document.getElementById("totalDespesas").textContent =
    total.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });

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
    preco.textContent = item.valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });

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

atualizarLista();
