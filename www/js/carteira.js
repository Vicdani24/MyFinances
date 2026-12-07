const CHAVE_ENTRADAS = "myFinances_entradas";

function carregarLista(chave) {
  try {
    return JSON.parse(localStorage.getItem(chave) || "[]");
  } catch (erro) {
    return [];
  }
}

let entradas = carregarLista(CHAVE_ENTRADAS);

function salvarEntradas() {
  localStorage.setItem(CHAVE_ENTRADAS, JSON.stringify(entradas));
}

function moedaCarteira(valor) {
  return Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function dataLocalCarteira() {
  const hoje = new Date();
  return [
    hoje.getFullYear(),
    String(hoje.getMonth() + 1).padStart(2, "0"),
    String(hoje.getDate()).padStart(2, "0")
  ].join("-");
}

function abrirCarteira() {
  mostrarTela("telaCarteira");

  const seletor = document.getElementById("mesCarteira");

  if (!seletor.value) {
    seletor.value = dataLocalCarteira().slice(0, 7);
  }

  document.getElementById("dataEntrada").value = dataLocalCarteira();

  atualizarCarteira();
}

document.getElementById("mesCarteira").addEventListener("change", atualizarCarteira);

function mostrarFormEntrada() {
  document.getElementById("formEntrada").classList.remove("escondido");

  if (!document.getElementById("dataEntrada").value) {
    document.getElementById("dataEntrada").value = dataLocalCarteira();
  }
}

function fecharFormEntrada() {
  const form = document.getElementById("formEntrada");
  form.classList.add("escondido");
  form.reset();
}

document.getElementById("formEntrada").addEventListener("submit", function(e) {
  e.preventDefault();

  const descricao = document.getElementById("descricaoEntrada").value.trim();
  const valor = Number(document.getElementById("valorEntrada").value);
  const data = document.getElementById("dataEntrada").value;

  if (!descricao || !valor || valor <= 0 || !data) {
    alert("Confira a descrição, o valor e a data.");
    return;
  }

  entradas.push({
    id: Date.now(),
    descricao,
    valor,
    data
  });

  salvarEntradas();
  fecharFormEntrada();
  atualizarCarteira();

  alert("Entrada salva com sucesso!");
});

function mesDaData(data) {
  return data ? data.slice(0, 7) : "";
}

function calcularDespesasFixas(mes) {
  const despesas = carregarLista("myFinances_despesasFixas");

  return despesas.reduce((total, item) => {
    const mesVencimento = mesDaData(item.vencimento);

    if (!mesVencimento) return total;

    if (!item.recorrente) {
      return total + (mesVencimento === mes ? Number(item.valor) : 0);
    }

    let mesCadastro = mesVencimento;

    if (item.id) {
      const cadastro = new Date(Number(item.id));

      if (!isNaN(cadastro.getTime())) {
        const mesCriacao = [
          cadastro.getFullYear(),
          String(cadastro.getMonth() + 1).padStart(2, "0")
        ].join("-");

        if (mesCriacao > mesCadastro) {
          mesCadastro = mesCriacao;
        }
      }
    }

    return total + (mes >= mesCadastro ? Number(item.valor) : 0);
  }, 0);
}

function atualizarCarteira() {
  const seletor = document.getElementById("mesCarteira");
  if (!seletor || !seletor.value) return;

  const mes = seletor.value;

  const entradasMes = entradas.filter(item => mesDaData(item.data) === mes);

  const totalEntradas = entradasMes.reduce(
    (soma, item) => soma + Number(item.valor), 0
  );

  const despesasDiarias = carregarLista("myFinances_despesasDiarias");

  const totalDiarias = despesasDiarias
    .filter(item => mesDaData(item.data) === mes)
    .reduce((soma, item) => soma + Number(item.valor), 0);

  const totalFixas = calcularDespesasFixas(mes);

  const saldo = totalEntradas - totalDiarias - totalFixas;

  document.getElementById("totalEntradasMes").textContent =
    moedaCarteira(totalEntradas);

  document.getElementById("saldoCarteiraMes").textContent =
    moedaCarteira(saldo);

  document.getElementById("despesasDiariasMes").textContent =
    moedaCarteira(totalDiarias);

  document.getElementById("despesasFixasMes").textContent =
    moedaCarteira(totalFixas);

  const lista = document.getElementById("listaEntradas");
  lista.innerHTML = "";

  if (entradasMes.length === 0) {
    lista.textContent = "Nenhuma entrada registrada neste mês.";
    return;
  }

  [...entradasMes]
    .sort((a, b) => b.data.localeCompare(a.data) || b.id - a.id)
    .forEach(item => {
      const cartao = document.createElement("div");
      cartao.className = "movimento";

      const descricao = document.createElement("strong");
      descricao.textContent = item.descricao;

      const valor = document.createElement("span");
      valor.className = "entrada";
      valor.textContent = "+ " + moedaCarteira(item.valor);

      const data = document.createElement("p");
      const partes = item.data.split("-");
      data.textContent = "Recebido em: " +
        partes[2] + "/" + partes[1] + "/" + partes[0];

      const excluir = document.createElement("button");
      excluir.className = "excluir";
      excluir.style.marginTop = "12px";
      excluir.textContent = "Excluir entrada";
      excluir.onclick = () => excluirEntrada(item.id);

      cartao.append(descricao, valor, data, excluir);
      lista.appendChild(cartao);
    });
}

function excluirEntrada(id) {
  if (!confirm("Deseja excluir esta entrada?")) return;

  entradas = entradas.filter(item => item.id !== id);

  salvarEntradas();
  atualizarCarteira();
}

atualizarCarteira();
