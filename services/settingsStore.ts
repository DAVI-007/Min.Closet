export type AppSettings = {
  notificacoesPedidos: boolean;
  receberPromocoes: boolean;
  salvarCarrinho: boolean;
};

let configuracoes: AppSettings = {
  notificacoesPedidos: true,
  receberPromocoes: true,
  salvarCarrinho: true,
};

export function getAppSettings(): AppSettings {
  return { ...configuracoes };
}

export function setAppSettings(novasConfiguracoes: AppSettings) {
  configuracoes = { ...novasConfiguracoes };
}
