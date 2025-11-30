# Quick Start - EcoSelo PWA

## Início Rápido

```bash
# 1. Instalar dependências
npm install

# 2. Iniciar servidor
npm start

# 3. Abrir no navegador
# http://localhost:3000
```

## Funcionalidades Implementadas

- **Cadastro de Empresas** - Formulário completo com validação  
- **Registro de Coletas** - Sistema de tracking de materiais reciclados  
- **Dashboard** - Estatísticas em tempo real  
- **Sistema de Selos** - 4 níveis (Iniciante, Bronze, Prata, Ouro)  
- **API RESTful** - Backend Node.js + Express + SQLite  
- **PWA** - Service Worker e Manifest configurados  
- **Compartilhamento** - Selos podem ser compartilhados  

## Como Usar

1. **Cadastrar Empresa**: Navegue para "Cadastrar Empresa" e preencha os dados
2. **Registrar Coleta**: Selecione a empresa e registre a quantidade em kg
3. **Ver Selo**: O selo é gerado automaticamente baseado no total reciclado
4. **Compartilhar**: Use o botão "Compartilhar Selo" para redes sociais

## Níveis de Selo

- **Iniciante**: 0-99 kg
- **Bronze**: 100-499 kg
- **Prata**: 500-999 kg
- **Ouro**: 1000+ kg

## Tecnologias

- Frontend: HTML5, CSS3, JavaScript (Vanilla)
- Backend: Node.js + Express
- Banco: SQLite (criado automaticamente)
- PWA: Service Worker + Web App Manifest

## Notas

- Banco de dados criado automaticamente na primeira execução
- Ícones do PWA são opcionais (ver `public/icon-placeholder.html`)
- Design simples e responsivo para PoC


