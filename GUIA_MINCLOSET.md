# Min Closet

## O que foi integrado

Fluxo organizado do app:

1. Cadastro: nome, e-mail e senha são salvos no MySQL.
2. Login: valida e-mail e senha no MySQL e entra na Home.
3. Home: busca promoções do banco de dados.
4. Categorias: botões de Blusas, Vestidos e Calças abrem produtos vindos do banco.
5. Carrinho: produtos adicionados são gravados na tabela `carrinho_itens`.
6. Pagamento: confirma forma de pagamento e cria pedido no banco.
7. Pedidos: mostra pedidos confirmados do usuário.
8. Perfil: mostra nome/e-mail do usuário logado.
9. Endereços: lista, adiciona e remove endereços no banco.
10. Chat: salva mensagens no banco e mostra resposta automática da loja.
11. Esqueci a senha: gera código, verifica o código e redefine a senha no banco.

## Portas

- Front-end Expo/React Native: geralmente `8081`.
- Back-end Node/Express: `3000`.
- MySQL: geralmente `3306`.

## Como rodar o back-end

Entre na pasta do back-end:

```bash
cd Projeto/back-end
npm install
npm start
```

A API vai abrir em:

```txt
http://localhost:3000
```

## Como rodar o app

Em outro terminal, entre na pasta principal:

```bash
cd Projeto
npm install
npm start
```

Para abrir no navegador:

```bash
npm run web
```

## Configuração do banco

O arquivo do banco está em:

```txt
Projeto/back-end/db.js
```

Por padrão está assim:

```js
host: 'localhost'
user: 'root'
password: 'root@12345'
database: 'min_closet'
```

Se a senha do seu MySQL for diferente, altere no `db.js` ou rode com variável de ambiente.

Exemplo no Windows PowerShell:

```powershell
$env:DB_PASSWORD="sua_senha"
npm start
```

Exemplo no terminal comum:

```bash
DB_PASSWORD=sua_senha npm start
```

## Tabelas criadas automaticamente

Quando o back-end inicia, ele cria/verifica:

- `usuarios`
- `categorias`
- `produtos`
- `carrinho_itens`
- `pedidos`
- `pedido_itens`
- `pagamentos`
- `enderecos`
- `chat_mensagens`

Ele também cadastra/atualiza produtos iniciais:

- Blusa Florida
- Blusa Rosa Encanto
- Vestido Florido
- Vestido Lilás
- Calça Jeans Skinny
- Calça Jeans Destroyed


## Correção da navegação

Esta versão também tem um modo local de segurança. O app tenta usar o back-end normalmente em `http://localhost:3000` ou no IP do Expo. Se a API ou o MySQL não responderem, depois de alguns segundos ele usa dados locais temporários para não travar no Cadastro/Login e permitir abrir as outras telas.

Você pode testar de duas formas:

1. Com banco/back-end ligado: cadastro, login, produtos, carrinho, pedidos, perfil, endereços e chat usam o MySQL.
2. Sem banco/back-end ligado: o app entra em modo local e deixa navegar pelas telas para apresentar o projeto.

Usuário local de teste:

```txt
e-mail: teste@mincloset.com
senha: 123456
```

Também dá para criar qualquer conta pela tela de cadastro quando o app estiver em modo local.
