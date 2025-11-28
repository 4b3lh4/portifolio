/* =============================
   Utilidades e estado inicial
   ============================= */
const html = document.documentElement;
const cabecalho = document.getElementById('cabecalho');
const anoAtualSpan = document.getElementById('ano-atual');
const alternadorTema = document.getElementById('alternador-tema');
const switchLegenda = document.getElementById('switch-legenda');

/* Sinaliza que o JS está ativo (para animações de revelar) */
html.classList.add('js-preparado');

/* Ano no rodapé (checa existência por segurança) */
if (anoAtualSpan) {
  anoAtualSpan.textContent = new Date().getFullYear();
}

/* =============================
   Tema com persistência (switch)
   ============================= */
const TEMA_CHAVE = 'tema';
const temaSalvo = localStorage.getItem(TEMA_CHAVE);
if (temaSalvo === 'claro' || temaSalvo === 'escuro') {
  html.setAttribute('data-tema', temaSalvo);
}
sincronizarSwitch();

/* Alternar tema pelo switch */
alternadorTema.addEventListener('change', () => {
  const novoTema = alternadorTema.checked ? 'claro' : 'escuro';
  html.setAttribute('data-tema', novoTema);
  localStorage.setItem(TEMA_CHAVE, novoTema);
  atualizarLegenda();
});

/* Atualiza posição do switch e legenda conforme tema atual */
function sincronizarSwitch() {
  const claro = html.getAttribute('data-tema') === 'claro';
  alternadorTema.checked = claro;
  atualizarLegenda();
}
function atualizarLegenda() {
  const claro = html.getAttribute('data-tema') === 'claro';
  if (switchLegenda) switchLegenda.textContent = claro ? 'Light' : 'Dark';
}

/* =============================
   Scroll suave com compensação
   ============================= */
const offset = () => (cabecalho ? cabecalho.getBoundingClientRect().height + 8 : 0);
document.querySelectorAll('a[data-scroll]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const alvo = document.querySelector(a.getAttribute('href'));
    if (alvo) {
      e.preventDefault();
      const topo = window.scrollY + alvo.getBoundingClientRect().top - offset();
      window.scrollTo({ top: topo, behavior: 'smooth' });
    }
  });
});

/* =============================
   Interação #1: Parallax simples
   ============================= */
const fundoHero = document.querySelector('.hero__fundo');
window.addEventListener('scroll', () => {
  if (!fundoHero) return;
  const y = window.scrollY * 0.3;
  fundoHero.style.backgroundPosition = `center ${-y}px`;
});

/* =============================
   Interação #2: Revelar ao rolar
   ============================= */
const revelaveis = document.querySelectorAll('[data-revelar]');
const observador = new IntersectionObserver(
  (entradas) => {
    entradas.forEach((ent) => {
      if (ent.isIntersecting) {
        ent.target.classList.add('visivel');
        observador.unobserve(ent.target);
      }
    });
  },
  { threshold: 0.15 }
);
revelaveis.forEach((el) => observador.observe(el));

/* =============================
   Máscaras e validações do formulário
   ============================= */
const form = document.getElementById('form-contato');
const campoNome = document.getElementById('nome');
const campoTelefone = document.getElementById('telefone');
const campoEmail = document.getElementById('email');
const campoMensagem = document.getElementById('mensagem');
const contadorMensagem = document.getElementById('contador-mensagem');

/* Nome: somente letras/acentos/espaços */
if (campoNome) {
  campoNome.addEventListener('input', () => {
    const anterior = campoNome.value;
    // Mantém letras (inclui acentos), espaço e apóstrofo simples
    campoNome.value = anterior.normalize('NFD').replace(/[^a-zA-Z\u00C0-\u017F ']+/g, '');
  });
}

/* Telefone: máscara (DD) 9XXXX-XXXX */
if (campoTelefone) {
  campoTelefone.addEventListener('input', () => {
    let v = campoTelefone.value.replace(/\D/g, '').slice(0, 11);
    // (11 dígitos) -> (DD) 9XXXX-XXXX  | (10 dígitos) -> (DD) XXXX-XXXX
    if (v.length > 2) {
      v = `(${v.slice(0, 2)}) ${v.slice(2)}`;
    }
    if (v.length >= 10) {
      // insere hífen antes dos últimos 4 dígitos
      const semMascara = v.replace(/\D/g, '');
      if (semMascara.length >= 6) {
        const dd = semMascara.slice(0, 2);
        const resto = semMascara.slice(2);
        const parte1 = resto.length > 5 ? resto.slice(0, resto.length - 4) : resto.slice(0, 5);
        const parte2 = resto.slice(-4);
        v = `(${dd}) ${parte1}-${parte2}`;
      }
    }
    campoTelefone.value = v;
  });
}

/* Email: validação básica */
if (campoEmail) {
  campoEmail.addEventListener('input', () => {
    const valido = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(campoEmail.value.trim());
    campoEmail.style.borderColor = valido ? 'var(--cor-borda)' : 'crimson';
  });
}

/* Mensagem: contador */
if (campoMensagem && contadorMensagem) {
  const maxMsg = parseInt(campoMensagem.getAttribute('maxlength') || '500', 10);
  const atualizarContador = () => {
    const atual = campoMensagem.value.length;
    contadorMensagem.textContent = `${atual}/${maxMsg}`;
  };
  campoMensagem.addEventListener('input', atualizarContador);
  atualizarContador();
}

/* Envio do formulário (demonstração) */
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      alert('Por favor, preencha todos os campos corretamente.');
      return;
    }
    alert('Mensagem enviada! (demonstração)');
    form.reset();
    if (contadorMensagem) contadorMensagem.textContent = `0/${campoMensagem ? campoMensagem.maxLength : 500}`;
  });
}
