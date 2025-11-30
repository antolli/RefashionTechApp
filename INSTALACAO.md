# Guia de Instalação - EcoSelo PWA

## Pré-requisitos

- Node.js (versão 14 ou superior)
- npm (geralmente vem com Node.js)

## Passo a Passo

### 1. Instalar Node.js (se ainda não tiver)

Baixe e instale o Node.js de: https://nodejs.org/

### 2. Instalar dependências do projeto

Abra o terminal na pasta do projeto e execute:

```bash
npm install
```

Isso instalará:
- Express (servidor web)
- SQLite3 (banco de dados)
- CORS (para permitir requisições)
- Body-parser (para processar JSON)

### 3. Iniciar o servidor

```bash
npm start
```

Ou para desenvolvimento com auto-reload:

```bash
npm run dev
```

### 4. Acessar a aplicação

Abra seu navegador em: **http://localhost:3000**


## Testando a Aplicação

1. **Cadastrar uma empresa:**
   - Clique em "Cadastrar Empresa"
   - Preencha os dados (nome e email são obrigatórios)
   - Clique em "Cadastrar"

2. **Registrar uma coleta:**
   - Clique em "Registrar Coleta"
   - Selecione a empresa
   - Informe a quantidade em kg
   - Clique em "Registrar Coleta"

3. **Ver o selo:**
   - Clique em "Meus Selos"
   - Veja o selo gerado automaticamente baseado na quantidade reciclada

## Sistema de Selos

Os selos são calculados automaticamente:

- **Iniciante**: 0 - 99 kg
- **Bronze**: 100 - 499 kg  
- **Prata**: 500 - 999 kg
- **Ouro**: 1000+ kg

## Banco de Dados

O banco SQLite é criado automaticamente como `refashion.db` na raiz do projeto na primeira execução.

## Solução de Problemas

### Erro: "Cannot find module"
Execute `npm install` novamente.

### Erro: "Port already in use"
Altere a porta no arquivo `server.js` ou feche o processo que está usando a porta 3000.



