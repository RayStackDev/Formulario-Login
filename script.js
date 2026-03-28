/* ===========================
   Seletores
   =========================== */
const form       = document.getElementById('cadastroForm');
const nomeInput  = document.getElementById('nome');
const emailInput = document.getElementById('email');
const senhaInput = document.getElementById('senha');
const submitBtn  = document.getElementById('submitBtn');

const fields = [
  { input: nomeInput,  errorId: 'nome-error',  checkId: 'nome-check' },
  { input: emailInput, errorId: 'email-error', checkId: 'email-check' },
  { input: senhaInput, errorId: 'senha-error', checkId: null },
];

/* ===========================
   Toggle visibilidade da senha
   =========================== */
const EYE_OPEN = `
  <path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z"/>
  <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/>
`;

const EYE_OFF = `
  <path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88"/>
`;

document.getElementById('togglePw').addEventListener('click', function () {
  const isPassword = senhaInput.type === 'password';
  senhaInput.type = isPassword ? 'text' : 'password';
  document.getElementById('eyeIcon').innerHTML = isPassword ? EYE_OFF : EYE_OPEN;
});

/* ===========================
   Força da senha
   =========================== */
senhaInput.addEventListener('input', function () {
  const val   = senhaInput.value;
  const bar   = document.getElementById('strengthBar');
  const label = document.getElementById('strengthLabel');
  const segs  = ['seg1', 'seg2', 'seg3', 'seg4'].map(id => document.getElementById(id));

  if (!val) {
    bar.classList.remove('visible');
    label.textContent = '';
    segs.forEach(s => (s.className = 'strength-seg'));
    return;
  }

  bar.classList.add('visible');

  let score = 0;
  if (val.length >= 8)          score++;
  if (/[A-Z]/.test(val))        score++;
  if (/[0-9]/.test(val))        score++;
  if (/[^A-Za-z0-9]/.test(val)) score++;

  const cls    = score <= 1 ? 'active-weak' : score <= 2 ? 'active-medium' : 'active-strong';
  const labels = ['', 'Fraca', 'Média', 'Forte', 'Muito forte'];
  const colors = {
    'active-weak':   '#f76a7c',
    'active-medium': '#f7b76a',
    'active-strong': '#6af7b7',
  };

  segs.forEach((seg, i) => {
    seg.className = 'strength-seg' + (i < score ? ' ' + cls : '');
  });

  label.textContent  = labels[score] || '';
  label.style.color  = colors[cls] || 'var(--text-muted)';
});

/* ===========================
   Validadores
   =========================== */
function validateNome(val) {
  if (!val.trim())            return 'Nome é obrigatório.';
  if (val.trim().length < 3)  return 'Mínimo 3 caracteres.';
  if (!/\s/.test(val.trim())) return 'Informe nome e sobrenome.';
  return '';
}

function validateEmail(val) {
  if (!val.trim())                              return 'E-mail é obrigatório.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return 'E-mail inválido.';
  return '';
}

function validateSenha(val) {
  if (!val)          return 'Senha é obrigatória.';
  if (val.length < 8) return 'Mínimo 8 caracteres.';
  return '';
}

const validators = [validateNome, validateEmail, validateSenha];

/* ===========================
   Aplicar estado de validação
   =========================== */
function applyValidation(input, errorId, checkId, error) {
  document.getElementById(errorId).textContent = error;
  input.classList.toggle('invalid', !!error);
  input.classList.toggle('valid', !error && input.value.trim() !== '');

  if (checkId) {
    document.getElementById(checkId).classList.toggle('show', !error && input.value.trim() !== '');
  }

  return !error;
}

/* ===========================
   Validação em tempo real (blur + input)
   =========================== */
fields.forEach(({ input, errorId, checkId }, i) => {
  input.addEventListener('blur', () => {
    if (!input.value) return;
    applyValidation(input, errorId, checkId, validators[i](input.value));
  });

  input.addEventListener('input', () => {
    if (input.classList.contains('invalid')) {
      applyValidation(input, errorId, checkId, validators[i](input.value));
    }
  });
});

/* ===========================
   Submit
   =========================== */
form.addEventListener('submit', function (e) {
  e.preventDefault();

  let allValid = true;

  fields.forEach(({ input, errorId, checkId }, i) => {
    const err = validators[i](input.value);
    if (!applyValidation(input, errorId, checkId, err)) allValid = false;
  });

  if (!allValid) {
    const firstInvalid = fields.find(f => f.input.classList.contains('invalid'));
    if (firstInvalid) firstInvalid.input.focus();
    return;
  }

  // Estado de carregamento
  submitBtn.disabled = true;
  submitBtn.classList.add('loading');
  submitBtn.childNodes[0].textContent = 'Criando conta...';

  // Simula requisição e exibe tela de sucesso
  setTimeout(() => {
    document.getElementById('formWrapper').style.display = 'none';
    document.getElementById('successOverlay').classList.add('show');
  }, 1800);
});
