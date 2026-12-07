const CHAVE_COFRES = "myFinances_listaCofres";

let cofres = JSON.parse(localStorage.getItem(CHAVE_COFRES) || "[]");
let cofreAtual = null;
let tipoMovimento = "entrada";

function salvarCofres() {
  localStorage.setItem(CHAVE_COFRES, JSON.stringify(cofres));
}

function saldoDoCofre(cofre) {
  return cofre.movimentos.reduce((saldo, movimento) => {
    return saldo + (movimento.tipo === "entrada"
      ? movimento.valor
      : -movimento.valor);
  }, 0);
}

function abrirCofres() {
  mostrarTela("telaCofres");
  document.getElementById("listaCofres").classList.remove("escondido");
  document.getElementById("detalheCofre").classList.add("escondido");
  atualizarCofres();
}

function mostrarNovoCofre() {
  document.getElementById("formNovoCofre").classList.remove("escondido");
}

function fecharNovoCofre() {
  document.getElementById("formNovoCofre").classList.add("escondido");
  document.getElementById("formNovoCofre").reset();
}

document.getElementById("formNovoCofre").addEventListener("submit", function(e) {
  e.preventDefault();

  const nome = document.getElementById("nomeCofre").value.trim();

  if (!nome) {
    alert("Digite o nome do cofre.");
    return;
  }

  cofres.push({
    id: Date.now(),
    nome,
    movimentos: []
  });

  salvarCofres();
  fecharNovoCofre();
  atualizarCofres();
});

function atualizarCofres() {
  const lista = document.getElementById("listaCofres");
  const total = cofres.reduce((soma, cofre) => soma + saldoDoCofre(cofre), 0);

  document.getElementById("totalCofres").textContent = moeda(total);
  lista.innerHTML = "";

  if (cofres.length === 0) {
    lista.textContent = "Você ainda não criou nenhum cofre.";
    return;
  }

  cofres.forEach(cofre => {
    const item = document.createElement("div");
    item.className = "cofre-item";

    const nome = document.createElement("strong");
    nome.textContent = "🔐 " + cofre.nome;

    const saldo = document.createElement("div");
    saldo.className = "cofre-saldo";
    saldo.textContent = moeda(saldoDoCofre(cofre));

    const botao = document.createElement("button");
    botao.className = "botao-adicionar";
    botao.style.marginTop = "15px";
    botao.style.marginBottom = "0";
    botao.textContent = "Abrir cofre";
    botao.onclick = () => abrirDetalheCofre(cofre.id);

    item.append(nome, saldo, botao);
    lista.appendChild(item);
  });
}

function abrirDetalheCofre(id) {
  cofreAtual = cofres.find(c => c.id === id);
  if (!cofreAtual) return;

  document.getElementById("listaCofres").classList.add("escondido");
  document.getElementById("detalheCofre").classList.remove("escondido");

  atualizarDetalheCofre();
}

function voltarListaCofres() {
  cofreAtual = null;
  document.getElementById("detalheCofre").classList.add("escondido");
  document.getElementById("listaCofres").classList.remove("escondido");
  atualizarCofres();
}

function atualizarDetalheCofre() {
  if (!cofreAtual) return;

  document.getElementById("tituloCofre").textContent = cofreAtual.nome;
  document.getElementById("saldoCofre").textContent = moeda(saldoDoCofre(cofreAtual));

  const historico = document.getElementById("historicoCofre");
  historico.innerHTML = "";

  if (cofreAtual.movimentos.length === 0) {
    historico.textContent = "Nenhuma movimentação neste cofre.";
    return;
  }

  [...cofreAtual.movimentos]
    .sort((a, b) => b.id - a.id)
    .forEach(movimento => {
      const item = document.createElement("div");
      item.className = "movimento";

      const descricao = document.createElement("strong");
      descricao.textContent = movimento.descricao;

      const valor = document.createElement("span");
      valor.className = movimento.tipo;
      valor.textContent = (movimento.tipo === "entrada" ? "+ " : "- ")
        + moeda(movimento.valor);

      const data = document.createElement("p");
      const partes = movimento.data.split("-");
      data.textContent = "Data: " + partes[2] + "/" + partes[1] + "/" + partes[0];

      item.append(descricao, valor, data);
      historico.appendChild(item);
    });
}

function mostrarMovimento(tipo) {
  tipoMovimento = tipo;

  document.getElementById("tituloMovimento").textContent =
    tipo === "entrada" ? "Adicionar dinheiro" : "Retirar dinheiro";

  document.getElementById("dataMovimento").value =
    new Date().toLocaleDateString("en-CA");

  document.getElementById("formMovimento").classList.remove("escondido");
}

function fecharMovimento() {
  document.getElementById("formMovimento").classList.add("escondido");
  document.getElementById("formMovimento").reset();
}

document.getElementById("formMovimento").addEventListener("submit", function(e) {
  e.preventDefault();

  if (!cofreAtual) return;

  const valor = Number(document.getElementById("valorMovimento").value);
  const descricao = document.getElementById("descricaoMovimento").value.trim();
  const data = document.getElementById("dataMovimento").value;

  if (!valor || valor <= 0 || !descricao || !data) {
    alert("Confira o valor, a descrição e a data.");
    return;
  }

  if (tipoMovimento === "saida" && valor > saldoDoCofre(cofreAtual)) {
    alert("O valor da retirada é maior que o saldo disponível.");
    return;
  }

  cofreAtual.movimentos.push({
    id: Date.now(),
    tipo: tipoMovimento,
    valor,
    descricao,
    data
  });

  salvarCofres();
  fecharMovimento();
  atualizarDetalheCofre();
}

);

function excluirCofre() {
  if (!cofreAtual) return;

  if (!confirm("Excluir este cofre e todo o seu histórico? Essa ação não poderá ser desfeita.")) {
    return;
  }

  cofres = cofres.filter(c => c.id !== cofreAtual.id);
  salvarCofres();

  cofreAtual = null;
  document.getElementById("detalheCofre").classList.add("escondido");
  document.getElementById("listaCofres").classList.remove("escondido");

  atualizarCofres();
}

atualizarCofres();
