# Dashboard Simples
Dashboard interativo focado em resiliência e arquitetura desacoplada. Implementa Fetch API com AbortController (timeout), Retry com Backoff Exponencial e monitoramento de latência em tempo real.
<img width="1913" height="850" alt="image" src="https://github.com/user-attachments/assets/cff136fa-7269-4b62-a8c0-60e73c3017e6" />

# PokéDash - Aula 11

## 📋 Descrição do Projeto

PokéDash é uma aplicação web interativa que consome a PokéAPI para exibir informações sobre pokémon. O projeto demonstra boas práticas de desenvolvimento com separação de responsabilidades entre camadas de serviço e interface de usuário.

## 🎯 Funcionalidades Implementadas

### ✅ Card 1 - Busca de Pokémon
- **Busca por nome ou ID**: Permite buscar qualquer pokémon pelo nome ou número
- **Interface responsiva**: Layout moderno com cards e animações
- **Tratamento de erros**: Mensagens amigáveis para erros 404 e timeouts
- **Timeout com AbortController**: Requisições com timeout de 5 segundos
- **Renderização de stats**: Barras de progresso visual para HP, Ataque, Defesa e Velocidade
- **Badges de tipos**: Exibição visual dos tipos do pokémon

### ✅ Card 2 - Tipos de Pokémon
- **Listagem de tipos**: Exibe todos os tipos disponíveis na PokéAPI
- **Filtro por tipo**: Ao clicar em um tipo, mostra os pokémon daquele tipo
- **Interface de pills**: Botões estilizados para seleção de tipos
- **Carregamento assíncrono**: Loading states durante as requisições
- **Tratamento de erros**: Mensagens de erro amigáveis

### ✅ Card 3 - Health Check da API
- **Monitoramento de latência**: Mede o tempo de resposta da API
- **Indicador visual**: Status online/offline com cores diferentes
- **Atualização automática**: Verificações a cada 30 segundos
- **Verificação manual**: Botão para verificação imediata
- **Histórico de latência**: Exibe o tempo da última verificação

## 🛠️ Tecnologias Utilizadas

- **HTML5**: Estrutura semântica e acessível
- **CSS3**: Estilização moderna com variáveis CSS e flexbox
- **JavaScript ES6+**: Async/await, fetch API, arrow functions
- **PokéAPI**: Fonte de dados sobre pokémon

## 📁 Estrutura do Projeto

```
├── index.html          # Estrutura HTML da aplicação
├── pokeService.js      # Camada de serviço - comunicação com a API
├── ui.js              # Camada de interface - manipulação do DOM
└── README.md          # Documentação do projeto
```

## 🚀 Como Executar

1. **Clone ou baixe os arquivos** do projeto
2. **Abra o arquivo `index.html`** em seu navegador
3. **Navegue pela interface** e explore as funcionalidades

> **Nota**: Não é necessário servidor web, pois a aplicação usa a PokéAPI diretamente do navegador.

## 💡 Funcionalidades Técnicas Implementadas

### Camada de Serviço (pokeService.js)
- ✅ **Fetch com timeout**: AbortController com timeout de 5 segundos
- ✅ **Retry com backoff exponencial**: Tenta novamente em caso de falha
- ✅ **Tratamento de erros HTTP**: Respostas específicas para diferentes códigos
- ✅ **Promise.all**: Busca paralela de múltiplos recursos
- ✅ **Medição de latência**: Cálculo preciso do tempo de resposta

### Camada de Interface (ui.js)
- ✅ **Separação de responsabilidades**: UI não faz requisições diretas
- ✅ **Gerenciamento de estado visual**: Loading, erro e sucesso
- ✅ **Renderização dinâmica**: Atualização do DOM baseada em dados
- ✅ **Event listeners**: Interação com botões e formulários
- ✅ **Atualização periódica**: Health check automático

## 🔍 Endpoints da API Utilizados

- `GET /pokemon/{name|id}` - Dados de um pokémon específico
- `GET /type` - Lista de todos os tipos
- `GET /type/{type}` - Pokémons de um tipo específico

## 📊 Métricas de Performance

- **Timeout**: 5 segundos para todas as requisições
- **Retry**: Até 3 tentativas com backoff exponencial
- **Health Check**: Verificação a cada 30 segundos
- **Latência média**: Medida em tempo real

## 🎨 Design e UX

- **Tema escuro**: Interface moderna com cores escuras
- **Fontes**: Space Mono para títulos, DM Sans para texto
- **Cores**: Esquema de cores inspirado em pokémon
- **Responsivo**: Adaptável a diferentes tamanhos de tela
- **Acessível**: Estrutura semântica HTML

## 🐛 Tratamento de Erros

- **404**: "Pokémon não encontrado. Verifique o nome e tente novamente."
- **Timeout**: Requisições canceladas após 5 segundos
- **Erros de rede**: Retry automático com backoff exponencial
- **Erros genéricos**: Mensagens amigáveis para o usuário

## 🔄 Ciclo de Vida da Aplicação

1. **Carregamento**: Tipos são carregados automaticamente
2. **Health Check**: Verificação inicial e posterior a cada 30s
3. **Busca**: Usuário pode buscar pokémon por nome/ID
4. **Filtro**: Seleção de tipos para ver pokémon relacionados
5. **Atualização**: Interface se atualiza dinamicamente

## 📈 Melhorias Futuras Sugeridas

- [ ] Implementar busca com debounce
- [ ] Adicionar paginação para listas longas
- [ ] Cache de resultados para melhor performance
- [ ] Implementar modo offline com service worker
- [ ] Adicionar mais detalhes do pokémon (evoluções, movimentos)
- [ ] Implementar comparação entre pokémon
- [ ] Adicionar gráficos mais avançados com Chart.js

## 📚 Aprendizados

Este projeto demonstra:
- Separação de responsabilidades em arquitetura de software
- Uso de async/await para código assíncrono limpo
- Implementação de retry e timeout para maior confiabilidade
- Manipulação de erros em aplicações JavaScript
- Criação de interfaces responsivas e modernas

---

**Desenvolvido como parte da Aula 11 - PokéDash**
