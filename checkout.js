const STORAGE_KEYS = {
  carrinho: "carrinho",
  usuario: "usuarioLogado",
  compras: "historicoCompras"
};

// Carrega o carrinho atual, o utilizador e o historico de compras.
let carrinho = JSON.parse(localStorage.getItem(STORAGE_KEYS.carrinho)) || [];
const usuario = JSON.parse(localStorage.getItem(STORAGE_KEYS.usuario)) || null;
let historicoCompras = JSON.parse(localStorage.getItem(STORAGE_KEYS.compras)) || [];

const checkoutForm = document.getElementById("checkoutForm");
const checkoutName = document.getElementById("checkoutName");
const checkoutEmail = document.getElementById("checkoutEmail");
const checkoutPhone = document.getElementById("checkoutPhone");
const checkoutAddress = document.getElementById("checkoutAddress");
const checkoutItems = document.getElementById("checkoutItems");
const checkoutEmpty = document.getElementById("checkoutEmpty");
const checkoutCount = document.getElementById("checkoutCount");
const checkoutSubtotal = document.getElementById("checkoutSubtotal");
const checkoutTotal = document.getElementById("checkoutTotal");
const checkoutMessage = document.getElementById("checkoutMessage");
const historyList = document.getElementById("historyList");
const historyEmpty = document.getElementById("historyEmpty");
const invoiceCard = document.getElementById("invoiceCard");
const invoiceNumber = document.getElementById("invoiceNumber");
const invoiceClient = document.getElementById("invoiceClient");
const invoiceDate = document.getElementById("invoiceDate");
const invoiceTotal = document.getElementById("invoiceTotal");

// Adapta itens antigos para o formato atual com quantidade.
function normalizarCarrinho() {
  carrinho = carrinho.map((item) => {
    if (item.quantidade) return item;
    return { ...item, quantidade: 1 };
  });
  localStorage.setItem(STORAGE_KEYS.carrinho, JSON.stringify(carrinho));
}

function formatarPreco(valor) {
  return `${Number(valor).toLocaleString("pt-PT")} MT`;
}

function validarEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Conta todas as unidades presentes no pedido.
function getTotalItens() {
  return carrinho.reduce((total, item) => total + item.quantidade, 0);
}

// Soma o total do pedido com base nas quantidades.
function calcularTotal() {
  return carrinho.reduce((total, item) => total + (item.preco * item.quantidade), 0);
}

function preencherUsuario() {
  if (!usuario) return;
  checkoutName.value = usuario.nome || "";
  checkoutEmail.value = usuario.email || "";
}

// Mostra as compras ja finalizadas e guardadas localmente.
function renderHistorico() {
  historyList.innerHTML = "";

  if (historicoCompras.length === 0) {
    historyEmpty.style.display = "block";
    return;
  }

  historyEmpty.style.display = "none";

  [...historicoCompras].reverse().forEach((compra) => {
    const item = document.createElement("li");
    item.innerHTML = `
      <div class="checkout-item-info">
        <strong>${compra.numero}</strong>
        <p class="checkout-note">${compra.nome}</p>
      </div>
      <div class="checkout-item-meta">
        <span class="checkout-qty">${compra.data}</span>
        <strong>${formatarPreco(compra.total)}</strong>
      </div>
    `;
    historyList.appendChild(item);
  });
}

// Apresenta uma fatura simples logo depois da compra.
function mostrarFatura(compra) {
  invoiceCard.classList.remove("hidden");
  invoiceNumber.textContent = `Numero: ${compra.numero}`;
  invoiceClient.textContent = `Cliente: ${compra.nome} - ${compra.email}`;
  invoiceDate.textContent = `Data: ${compra.data}`;
  invoiceTotal.textContent = `Total pago: ${formatarPreco(compra.total)}`;
}

// Atualiza o resumo com itens, quantidades, subtotal e total.
function renderResumo() {
  checkoutItems.innerHTML = "";

  if (carrinho.length === 0) {
    checkoutEmpty.style.display = "block";
    checkoutCount.textContent = "0";
    checkoutSubtotal.textContent = "0 MT";
    checkoutTotal.textContent = "0 MT";
    checkoutForm.querySelector("button").disabled = true;
    if (!checkoutMessage.classList.contains("success-message")) {
      checkoutMessage.textContent = "O carrinho esta vazio. Volte para a loja para adicionar produtos.";
    }
    return;
  }

  checkoutEmpty.style.display = "none";
  checkoutMessage.textContent = "";
  checkoutMessage.className = "";
  invoiceCard.classList.add("hidden");

  carrinho.forEach((produto) => {
    const item = document.createElement("li");
    const subtotal = produto.preco * produto.quantidade;
    item.innerHTML = `
      <div class="checkout-item-info">
        <strong>${produto.nome}</strong>
        <p class="checkout-note">${formatarPreco(produto.preco)} cada</p>
      </div>
      <div class="checkout-item-meta">
        <span class="checkout-qty">Qtd: ${produto.quantidade}</span>
        <strong>${formatarPreco(subtotal)}</strong>
      </div>
    `;
    checkoutItems.appendChild(item);
  });

  checkoutCount.textContent = `${getTotalItens()}`;
  checkoutSubtotal.textContent = formatarPreco(calcularTotal());
  checkoutTotal.textContent = formatarPreco(calcularTotal());
  checkoutForm.querySelector("button").disabled = false;
}

// Valida o formulario, cria a compra, guarda no historico e limpa o carrinho.
checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const nome = checkoutName.value.trim();
  const email = checkoutEmail.value.trim().toLowerCase();
  const telefone = checkoutPhone.value.trim();
  const endereco = checkoutAddress.value.trim();

  if (nome.length < 3) {
    checkoutMessage.textContent = "Digite um nome valido.";
    return;
  }

  if (!validarEmail(email)) {
    checkoutMessage.textContent = "Digite um email valido.";
    return;
  }

  if (telefone.length < 9) {
    checkoutMessage.textContent = "Digite um telefone valido.";
    return;
  }

  if (endereco.length < 8) {
    checkoutMessage.textContent = "Digite um endereco mais completo.";
    return;
  }

  const compra = {
    numero: `FT-${Date.now()}`,
    nome,
    email,
    telefone,
    endereco,
    total: calcularTotal(),
    itens: carrinho,
    data: new Date().toLocaleString("pt-PT")
  };

  historicoCompras.push(compra);
  localStorage.setItem(STORAGE_KEYS.compras, JSON.stringify(historicoCompras));
  localStorage.removeItem(STORAGE_KEYS.carrinho);
  carrinho = [];

  checkoutMessage.textContent = `Compra finalizada com sucesso para ${nome}.`;
  checkoutMessage.className = "success-message";
  checkoutForm.reset();
  checkoutName.value = usuario ? usuario.nome || "" : "";
  checkoutEmail.value = usuario ? usuario.email || "" : "";

  renderResumo();
  renderHistorico();
  mostrarFatura(compra);
});

// Carrega os dados principais da pagina de checkout.
normalizarCarrinho();
preencherUsuario();
renderResumo();
renderHistorico();
