/**
 * ui.js
 * ─────────────────────────────────────────────────────────────────
 * Camada de interface: manipula o DOM e chama pokeService.js.
 * Nenhuma requisição fetch() deve aparecer aqui.
 *
 * Conteúdo revisado neste arquivo:
 *   • Separação de responsabilidades (service vs UI)
 *   • Gerenciamento de estado visual (loading, erro, sucesso)
 *   • Uso de async/await na camada de apresentação
 * ─────────────────────────────────────────────────────────────────
 */

const UI = (() => {

  // ─── Helpers de feedback ─────────────────────────────────────

  /**
   * Exibe uma mensagem no elemento indicado.
   * @param {string} elementId - ID do elemento <p class="message">
   * @param {string} texto     - Texto a exibir
   * @param {'loading'|'error'|'success'} tipo
   */
  function mostrarMsg(elementId, texto, tipo) {
    const el = document.getElementById(elementId);
    el.textContent = texto;
    el.className = `message ${tipo}`;
  }

  function esconderMsg(elementId) {
    const el = document.getElementById(elementId);
    el.className = 'message';
    el.textContent = '';
  }

  // ─── Helpers de renderização ──────────────────────────────────

  /**
   * Renderiza as barras de stat de um pokémon.
   * @param {{ hp, ataque, defesa, velocidade }} stats
   */
  function renderizarStats(stats) {
    const container = document.getElementById('pokemon-stats');
    container.innerHTML = '';

    const labels = {
      hp: 'HP',
      ataque: 'ATK',
      defesa: 'DEF',
      velocidade: 'SPD'
    };

    Object.entries(stats).forEach(([key, valor]) => {
      const row = document.createElement('div');
      row.className = 'stat-row';
      
      const percentage = (valor / 255) * 100;
      
      row.innerHTML = `
        <div class="stat-label">${labels[key]}</div>
        <div class="stat-bar-bg">
          <div class="stat-bar-fill" style="width: ${percentage}%"></div>
        </div>
        <div class="stat-value">${valor}</div>
      `;
      
      container.appendChild(row);
    });
  }

  /**
   * Renderiza os badges de tipo de um pokémon.
   * @param {string[]} tipos
   */
  function renderizarTipos(tipos) {
    const container = document.getElementById('pokemon-types');
    container.innerHTML = '';

    tipos.forEach(tipo => {
      const badge = document.createElement('span');
      badge.className = 'type-badge';
      badge.textContent = tipo;
      container.appendChild(badge);
    });
  }


  // ─────────────────────────────────────────────────────────────
  // AÇÃO: buscar pokémon (Card 1)
  // ─────────────────────────────────────────────────────────────

  /**
   * Chamada pelo main quando o usuário clica em "Buscar" ou pressiona Enter.
   * @param {string|number} nomeOuId
   */
  async function buscarPokemon(nomeOuId) {
    const resultado = document.getElementById('pokemon-result');
    resultado.classList.remove('visible');

    // Mostrar mensagem de loading
    mostrarMsg('search-msg', 'Buscando...', 'loading');

    // Desabilitar o botão de busca enquanto carrega
    document.getElementById('search-btn').disabled = true;

    try {
      // Chamar fetchPokemon(nomeOuId) do pokeService.js
      const pokemon = await fetchPokemon(nomeOuId);

      // Preencher os elementos do DOM
      document.getElementById('pokemon-name').textContent = pokemon.nome;
      document.getElementById('pokemon-sprite').src = pokemon.sprite;

      // Renderizar stats e tipos
      renderizarStats(pokemon.stats);
      renderizarTipos(pokemon.tipos);

      // Esconder a mensagem e exibir o resultado
      esconderMsg('search-msg');
      resultado.classList.add('visible');

    } catch (err) {
      // Mostrar mensagem de erro
      mostrarMsg('search-msg', err.message || 'Erro ao buscar pokémon', 'error');
    } finally {
      // Reabilitar o botão
      document.getElementById('search-btn').disabled = false;
    }
  }


  // ─────────────────────────────────────────────────────────────
  // AÇÃO: carregar tipos (Card 2)
  // ─────────────────────────────────────────────────────────────

  /**
   * Chamada ao iniciar a página: busca todos os tipos e renderiza as pills.
   */
  async function carregarTipos() {
    const container = document.getElementById('type-pills');

    try {
      // Chamar fetchTodosTipos() do pokeService.js
      const tipos = await fetchTodosTipos();

      // Para cada tipo, criar um <button class="type-pill">
      tipos.forEach(tipo => {
        const btn = document.createElement('button');
        btn.className = 'type-pill';
        btn.textContent = tipo;
        btn.addEventListener('click', () => selecionarTipo(tipo, btn));
        container.appendChild(btn);
      });

    } catch (err) {
      console.error('Erro ao carregar tipos:', err);
    }
  }

  /**
   * Chamada quando o usuário clica em um pill de tipo.
   * @param {string} tipo
   * @param {HTMLElement} btn - O botão clicado (para marcar como ativo)
   */
  async function selecionarTipo(tipo, btn) {
    // Marcar pill como ativo
    document.querySelectorAll('.type-pill').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');

    const lista = document.getElementById('type-list');

    // Mostrar loading
    mostrarMsg('type-msg', 'Carregando pokémon do tipo...', 'loading');

    // Limpar a lista
    lista.innerHTML = '';

    try {
      // Chamar fetchPokemonPorTipo(tipo)
      const nomes = await fetchPokemonPorTipo(tipo);

      // Para cada nome, criar um <li> com textContent = nome
      nomes.forEach(nome => {
        const li = document.createElement('li');
        li.textContent = nome;
        lista.appendChild(li);
      });

      // Esconder a mensagem de loading
      esconderMsg('type-msg');

    } catch (err) {
      // Mostrar mensagem de erro
      mostrarMsg('type-msg', err.message || 'Erro ao carregar pokémon do tipo', 'error');
    }
  }


  // ─────────────────────────────────────────────────────────────
  // AÇÃO: verificar status da API (Card 3)
  // ─────────────────────────────────────────────────────────────

  /**
   * Verifica a saúde da API e atualiza o Card 3.
   * Chamada ao iniciar e pelo botão "Verificar agora".
   */
  async function verificarStatus() {
    const dot   = document.getElementById('status-dot');
    const label = document.getElementById('status-label');
    const valor = document.getElementById('latency-value');
    const check = document.getElementById('last-check');

    // Colocar o dot em estado 'loading'
    dot.className = 'status-dot loading';
    label.textContent = 'Verificando…';

    try {
      // Chamar checkApiHealth() do pokeService.js
      const resultado = await checkApiHealth();

      // Atualizar o dot conforme resultado.ok
      dot.className = resultado.ok ? 'status-dot ok' : 'status-dot error';

      // Atualizar label e valor de latência
      label.textContent = resultado.ok ? 'Online' : 'Offline';
      valor.textContent = resultado.ok ? `${resultado.latenciaMs}ms` : '—';

      // Atualizar o horário da última verificação
      check.textContent = 'Última verificação: ' + resultado.timestamp.toLocaleTimeString();

    } catch (err) {
      // Em caso de erro inesperado, mostrar estado de erro
      dot.className = 'status-dot error';
      label.textContent = 'Erro';
      valor.textContent = '—';
    }
  }


  // ─── Inicialização automática ao carregar a página ───────────────
  
  // Executar health check ao carregar a página
  verificarStatus();
  
  // Configurar atualização periódica a cada 30 segundos
  setInterval(verificarStatus, 30000);

  // ─── Exportar apenas o necessário para main.js ───────────────
  return {
    buscarPokemon,
    carregarTipos,
    verificarStatus,
  };

})();
