const CHAVE_DESPESAS_DIARIAS = "myFinances_despesasDiarias";

let despesasDiarias = JSON.parse(
  localStorage.getItem(CHAVE_DESPESAS_DIARIAS) || "[]"
);

function salvarDespesasDiarias() {
  localStorage.setItem(
    CHAVE_DESPESAS_DIARIAS,
    JSON.stringify(despesasDiarias)
  );
}

function abrirDespesasDiarias() {
  mostrarTela("telaDespesasDiarias");
  fecharFormDespesaDiaria();
  atualizarDespesasDiarias();
}

function mostrarFormDespesaDiaria() {
  const form = document.getElementById("formDespesaDiaria");
  form.classList.remove("escondido");

  const hoje = new Date();
  const data = [
    hoje.getFullYear(),
    String(hoje.getMonth() + 1).padStart(2, "0"),
    String(hoje.getDate()).padStart(2, "0")
  ].join("-");

  document.getElementById("dataDespesaDiaria").value = data;
}

function fecharFormDespesaDiaria() {
  const form = document.getElementById("formDespesaDiaria");
  form.classList.add("escondido");
  form.reset();
}

function moedaDiaria(valor) {
  return Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

document.getElementById("formDespesaDiaria").addEventListener("submit", function(e) {
  e.preventDefault();

  const descricao = document.getElementById("descricaoDespesaDiaria").value.trim();
  const categoria = document.getElementById("categoriaDespesaDiaria").value;
  const valor = Number(document.getElementById("valorDespesaDiaria").value);
  const data = document.getElementById("dataDespesaDiaria").value;
  const pagamento = document.getElementById("pagamentoDespesaDiaria").value;

  if (!descricao || !categoria || valor <= 0 || !data || !pagamento) {
    alert("Confira todos os campos antes de salvar.");
    return;
  }

  despesasDiarias.push({
    id: Date.now(),
    descricao,
    categoria,
    valor,
    data,
    pagamento
  });

  salvarDespesasDiarias();
  fecharFormDespesaDiaria();
  atualizarDespesasDiarias();

  alert("Despesa salva com sucesso!");
});

function atualizarDespesasDiarias() {
  const lista = document.getElementById("listaDespesasDiarias");
  const total = despesasDiarias.reduce((soma, despesa) => soma + despesa.valor, 0);

  document.getElementById("totalDespesasDiarias").textContent = moedaDiaria(total);

  lista.innerHTML = "";

  if (despesasDiarias.length === 0) {
    lista.textContent = "Nenhuma despesa registrada ainda.";
    return;
  }

  [...despesasDiarias]
    .sort((a, b) => b.data.localeCompare(a.data) || b.id - a.id)
    .forEach(despesa => {
      const item = document.createElement("div");
      item.className = "movimento";

      const titulo = document.createElement("strong");
      titulo.textContent = despesa.descricao;

      const categoria = document.createElement("p");
      categoria.textContent = despesa.categoria + " • " + despesa.pagamento;

      const valor = document.createElement("span");
      valor.className = "saida";
      valor.textContent = "- " + moedaDiaria(despesa.valor);

      const data = document.createElement("p");
      const partes = despesa.data.split("-");
      data.textContent = "Data: " + partes[2] + "/" + partes[1] + "/" + partes[0];

      const excluir = document.createElement("button");
      excluir.className = "excluir";
      excluir.style.marginTop = "12px";
      excluir.textContent = "Excluir despesa";
      excluir.onclick = () => excluirDespesaDiaria(despesa.id);

      item.append(titulo, categoria, valor, data, excluir);
      lista.appendChild(item);
    });
}

function excluirDespesaDiaria(id) {
  if (!confirm("Deseja excluir esta despesa?")) return;

  despesasDiarias = despesasDiarias.filter(d => d.id !== id);

  salvarDespesasDiarias();
  atualizarDespesasDiarias();
}

atualizarDespesasDiarias();
