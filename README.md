# ReFashion Tech + EcoSelo

Progressive Web App (PWA) para reciclagem de uniformes corporativos e sistema de certificação sustentável.

## Funcionalidades

- Cadastro de empresas para doação de uniformes e roupas
- Registro de coletas de materiais reciclados
- Acompanhamento da quantidade reciclada por empresa
- Sistema de Selos Sustentáveis com níveis (Iniciante, Bronze, Prata, Ouro)
- Dashboard com estatísticas gerais
- Compartilhamento de selos nas redes sociais

## Tecnologias

- **Frontend**: HTML, CSS, JavaScript (Vanilla)
- **Backend**: Node.js + Express
- **Banco de Dados**: SQLite (não requer servidor separado)
- **PWA**: Service Worker + Manifest

## Instalação

1. **Instalar dependências:**
```bash
npm install
```

2. **Iniciar o servidor:**
```bash
npm start
```

Para desenvolvimento com auto-reload:
```bash
npm run dev
```

3. **Acessar a aplicação:**
Abra o navegador em `http://localhost:3000`

## Estrutura do Projeto

```
RefashionTechApp/
├── server.js              # Servidor Node.js + Express
├── package.json           # Dependências do projeto
├── refashion.db          # Banco de dados SQLite (criado automaticamente)
├── public/               # Frontend PWA
│   ├── index.html        # Página principal
│   ├── styles.css        # Estilos
│   ├── app.js           # Lógica JavaScript
│   ├── sw.js            # Service Worker
│   ├── manifest.json    # Manifest PWA
│   └── icon-*.png       # Ícones 
└── README.md
```

## API Endpoints

### Empresas
- `GET /api/empresas` - Listar todas as empresas
- `POST /api/empresas` - Cadastrar nova empresa
- `GET /api/empresas/:id/estatisticas` - Estatísticas da empresa
- `GET /api/empresas/:id/selo` - Obter selo da empresa

### Coletas
- `GET /api/coletas` - Listar todas as coletas
- `POST /api/coletas` - Registrar nova coleta

## Sistema de Selos

Os selos são calculados automaticamente baseado na quantidade total reciclada:

- **Iniciante**: 0 - 99 kg
- **Bronze**: 100 - 499 kg
- **Prata**: 500 - 999 kg
- **Ouro**: 1000+ kg

## Banco de Dados

O SQLite é criado automaticamente na primeira execução. As tabelas são:

- `empresas` - Dados das empresas cadastradas
- `coletas` - Registro de coletas de materiais
- `selos` - Certificações emitidas

## Notas

- Este é um projeto PoC (Proof of Concept) com design simples
- O banco de dados SQLite é local e não requer configuração de servidor


## Autores

Elisa Antolli, Eliza Christe, Renata Boch, Sofia Shiomi


