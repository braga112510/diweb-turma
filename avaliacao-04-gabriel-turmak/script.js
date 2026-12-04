const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const cartButton = document.getElementById("cartButton");
const cartModal = document.getElementById("cartModal");
const closeModal = document.getElementById("closeModal");
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");
const toast = document.getElementById("toast");
const form = document.getElementById("contactForm");
const formMessage = document.getElementById("formMessage");
const playBeat = document.getElementById("playBeat");
const beatStatus = document.getElementById("beatStatus");

let cart = [];

menuToggle.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", open);
  menuToggle.textContent = open ? "×" : "☰";
});

document.querySelectorAll(".nav-links a").forEach(link => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.textContent = "☰";
  });
});

function money(value) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2200);
}

function renderCart() {
  cartCount.textContent = cart.length;
  if (!cart.length) {
    cartItems.innerHTML = "<p>Seu carrinho está vazio.</p>";
    cartTotal.textContent = money(0);
    return;
  }

  cartItems.innerHTML = cart.map((item, index) => `
    <div class="cart-line">
      <div><strong>${item.name}</strong><br><small>${money(item.price)}</small></div>
      <button data-remove="${index}" aria-label="Remover ${item.name}">Remover</button>
    </div>
  `).join("");

  const total = cart.reduce((sum, item) => sum + item.price, 0);
  cartTotal.textContent = money(total);

  cartItems.querySelectorAll("[data-remove]").forEach(btn => {
    btn.addEventListener("click", () => {
      cart.splice(Number(btn.dataset.remove), 1);
      renderCart();
    });
  });
}

document.querySelectorAll(".add-cart").forEach(button => {
  button.addEventListener("click", () => {
    cart.push({
      name: button.dataset.product,
      price: Number(button.dataset.price)
    });
    renderCart();
    showToast("Produto adicionado ao carrinho!");
  });
});

function openCart() {
  renderCart();
  cartModal.classList.add("open");
  cartModal.setAttribute("aria-hidden", "false");
}

function closeCart() {
  cartModal.classList.remove("open");
  cartModal.setAttribute("aria-hidden", "true");
}

cartButton.addEventListener("click", openCart);
closeModal.addEventListener("click", closeCart);
cartModal.addEventListener("click", e => {
  if (e.target === cartModal) closeCart();
});

document.getElementById("checkoutButton").addEventListener("click", () => {
  if (!cart.length) {
    showToast("Adicione um produto antes de finalizar.");
    return;
  }
  showToast("Pedido demonstrativo enviado!");
  cart = [];
  renderCart();
  closeCart();
});

form.addEventListener("submit", e => {
  e.preventDefault();
  formMessage.textContent = "Mensagem enviada com sucesso! (Demonstração)";
  form.reset();
  showToast("Mensagem enviada!");
});

const pads = document.querySelectorAll(".pad");
const steps = document.querySelectorAll(".steps button");
let sequence = ["kick", "hat", "snare", "hat", "kick", "hat", "snare", "tom"];
let timer = null;
let stepIndex = 0;

function flashPad(type) {
  const pad = document.querySelector(`.pad[data-sound="${type}"]`);
  if (!pad) return;
  pad.classList.add("active");
  setTimeout(() => pad.classList.remove("active"), 130);
}

function fakeDrumSound(type) {
  // Web Audio API simples: gera tons/ruídos curtos sem arquivos externos.
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = fakeDrumSound.ctx || (fakeDrumSound.ctx = new AudioCtx());
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  const now = ctx.currentTime;
  const freq = {kick: 90, snare: 180, hat: 5200, tom: 145}[type] || 220;
  osc.frequency.setValueAtTime(freq, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(45, freq / 2), now + .12);
  gain.gain.setValueAtTime(.0001, now);
  gain.gain.exponentialRampToValueAtTime(type === "hat" ? .08 : .18, now + .005);
  gain.gain.exponentialRampToValueAtTime(.0001, now + (type === "hat" ? .07 : .16));
  osc.start(now);
  osc.stop(now + .18);
}

pads.forEach(pad => {
  pad.addEventListener("click", () => {
    flashPad(pad.dataset.sound);
    fakeDrumSound(pad.dataset.sound);
  });
});

steps.forEach((step, index) => {
  step.addEventListener("click", () => {
    step.classList.toggle("on");
    sequence[index] = step.classList.contains("on") ? ["kick","snare","hat","tom"][index % 4] : null;
  });
  if (index % 2 === 0) step.classList.add("on");
});

function stopBeat() {
  if (timer) clearInterval(timer);
  timer = null;
  playBeat.textContent = "▶ Tocar";
  beatStatus.textContent = "Pronto para tocar";
  steps.forEach(s => s.classList.remove("current"));
}

playBeat.addEventListener("click", () => {
  if (timer) {
    stopBeat();
    return;
  }
  playBeat.textContent = "■ Parar";
  beatStatus.textContent = "Tocando sequência...";
  stepIndex = 0;
  timer = setInterval(() => {
    steps.forEach(s => s.classList.remove("current"));
    const current = steps[stepIndex];
    current.classList.add("current");
    const sound = sequence[stepIndex];
    if (sound) {
      flashPad(sound);
      fakeDrumSound(sound);
    }
    stepIndex = (stepIndex + 1) % steps.length;
  }, 360);
});

window.addEventListener("keydown", e => {
  const keyMap = {a:"kick", s:"snare", d:"hat", f:"tom"};
  const sound = keyMap[e.key.toLowerCase()];
  if (sound) {
    flashPad(sound);
    fakeDrumSound(sound);
  }
});


/* ===== LOGIN LOCAL =====
   Este login funciona no navegador usando localStorage.
   Não é um sistema de autenticação com servidor/banco de dados.
*/
document.addEventListener("DOMContentLoaded", () => {
  const overlay = document.getElementById("loginOverlay");
  const openLogin = document.getElementById("openLogin");
  const closeLogin = document.getElementById("loginClose");
  const form = document.getElementById("authForm");
  const switchBtn = document.getElementById("authSwitch");
  const title = document.getElementById("authTitle");
  const subtitle = document.getElementById("authSubtitle");
  const submit = document.getElementById("authSubmit");
  const nameInput = document.getElementById("authName");
  const nameLabel = document.getElementById("nameLabel");
  const emailInput = document.getElementById("authEmail");
  const passwordInput = document.getElementById("authPassword");
  const message = document.getElementById("authMessage");
  const accountBar = document.getElementById("accountBar");
  const accountName = document.getElementById("accountName");
  const logoutBtn = document.getElementById("logoutBtn");

  if (!overlay || !form) return;

  let registerMode = false;

  function showMessage(text, ok=false){
    message.textContent = text;
    message.style.color = ok ? "#63e6be" : "#ff8b8b";
  }

  function renderAuth(){
    title.textContent = registerMode ? "Criar conta" : "Entrar na BeatLab";
    subtitle.textContent = registerMode
      ? "Crie sua conta para acessar o projeto."
      : "Acesse sua conta para continuar.";
    submit.textContent = registerMode ? "Cadastrar" : "Entrar";
    switchBtn.textContent = registerMode ? "Já tenho uma conta" : "Ainda não tenho conta";
    nameInput.classList.toggle("hidden", !registerMode);
    nameLabel.classList.toggle("hidden", !registerMode);
    nameInput.required = registerMode;
    showMessage("");
  }

  function openAuth(){
    overlay.classList.remove("hidden");
    renderAuth();
    emailInput.focus();
  }

  function closeAuth(){
    overlay.classList.add("hidden");
  }

  function updateAccount(){
    const session = JSON.parse(localStorage.getItem("beatlab_session") || "null");
    if(session){
      accountName.textContent = session.name || session.email;
      accountBar.classList.remove("hidden");
      if(openLogin) openLogin.classList.add("hidden");
    }else{
      accountBar.classList.add("hidden");
      if(openLogin) openLogin.classList.remove("hidden");
    }
  }

  openLogin?.addEventListener("click", openAuth);
  closeLogin?.addEventListener("click", closeAuth);
  switchBtn?.addEventListener("click", () => {
    registerMode = !registerMode;
    renderAuth();
  });

  overlay.addEventListener("click", (e) => {
    if(e.target === overlay) closeAuth();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;
    const name = nameInput.value.trim();

    if(registerMode){
      if(!name){ showMessage("Digite seu nome."); return; }
      const users = JSON.parse(localStorage.getItem("beatlab_users") || "[]");
      if(users.some(u => u.email === email)){
        showMessage("Esse e-mail já está cadastrado.");
        return;
      }
      users.push({name, email, password});
      localStorage.setItem("beatlab_users", JSON.stringify(users));
      localStorage.setItem("beatlab_session", JSON.stringify({name, email}));
      showMessage("Conta criada com sucesso!", true);
      setTimeout(() => { closeAuth(); updateAccount(); }, 400);
    }else{
      const users = JSON.parse(localStorage.getItem("beatlab_users") || "[]");
      const user = users.find(u => u.email === email && u.password === password);
      if(!user){
        showMessage("E-mail ou senha incorretos.");
        return;
      }
      localStorage.setItem("beatlab_session", JSON.stringify({name:user.name, email:user.email}));
      showMessage("Login realizado!", true);
      setTimeout(() => { closeAuth(); updateAccount(); }, 300);
    }
  });

  logoutBtn?.addEventListener("click", () => {
    localStorage.removeItem("beatlab_session");
    updateAccount();
  });

  updateAccount();
});
