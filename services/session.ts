export type Usuario = {
  id: number;
  nome: string;
  email: string;
};

let usuarioAtual: Usuario | null = null;
let recuperacao = {
  email: '',
  codigo: '',
};

export function setCurrentUser(usuario: Usuario) {
  usuarioAtual = usuario;
}

export function getCurrentUser() {
  return usuarioAtual;
}

export function clearCurrentUser() {
  usuarioAtual = null;
}

export function setRecoveryData(email: string, codigo = '') {
  recuperacao = { email, codigo };
}

export function getRecoveryData() {
  return recuperacao;
}
