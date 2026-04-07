/**
 * pokeService.js
 * ─────────────────────────────────────────────────────────────────
 * Camada de serviço: toda comunicação com a PokéAPI passa por aqui.
 * A interface gráfica (ui.js) NUNCA usa fetch() diretamente.
 *
 * Conteúdo revisado neste arquivo:
 *   • Fetch API + async/await
 *   • AbortController (timeout)
 *   • Tratamento de erros HTTP
 *   • Retry com backoff exponencial
 * ─────────────────────────────────────────────────────────────────
 */

const BASE_URL = 'https://pokeapi.co/api/v2';

// ─────────────────────────────────────────────────────────────────
// UTILITÁRIO: requisição com timeout
// ─────────────────────────────────────────────────────────────────

/**
 * Faz uma requisição GET com timeout via AbortController.
 *
 * @param {string} url       - URL completa a buscar
 * @param {number} timeoutMs - Milissegundos antes de abortar (padrão: 5000)
 * @returns {Promise<Response>}
 */
async function fetchComTimeout(url, timeoutMs = 5000) {
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { signal: controller.signal });
    
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Pokémon não encontrado. Verifique o nome e tente novamente.');
      }
      throw new Error(`Erro HTTP ${response.status}: ${response.statusText}`);
    }
    
    return response;
  } finally {
    clearTimeout(timerId);
  }
}


// ─────────────────────────────────────────────────────────────────
// UTILITÁRIO: retry com backoff exponencial
// ─────────────────────────────────────────────────────────────────

/**
 * Tenta executar `fn` até `tentativas` vezes.
 * Aguarda 2^tentativa * baseMs entre cada tentativa.
 *
 * @param {Function} fn         - Função assíncrona a tentar
 * @param {number}   tentativas - Número máximo de tentativas (padrão: 3)
 * @param {number}   baseMs     - Tempo base em ms (padrão: 300)
 * @returns {Promise<any>}
 */
async function comRetry(fn, tentativas = 3, baseMs = 300) {
  for (let i = 0; i < tentativas; i++) {
    try {
      return await fn();
    } catch (err) {
      if (i === tentativas - 1) throw err;
      const espera = Math.pow(2, i) * baseMs;
      await new Promise(r => setTimeout(r, espera));
    }
  }
}


// ─────────────────────────────────────────────────────────────────
// SERVIÇO: buscar um pokémon pelo nome ou ID
// ─────────────────────────────────────────────────────────────────

/**
 * Busca os dados de um pokémon pelo nome (ex.: "pikachu") ou ID (ex.: 25).
 *
 * Retorna um objeto simplificado:
 * {
 *   nome:   string,
 *   sprite: string (url da imagem),
 *   tipos:  string[],
 *   stats:  { hp, ataque, defesa, velocidade }
 * }
 *
 * Lança erro se o pokémon não for encontrado (404).
 *
 * @param {string|number} nomeOuId
 * @returns {Promise<Object>}
 */
async function fetchPokemon(nomeOuId) {
  const url = `${BASE_URL}/pokemon/${nomeOuId}`;
  
  const response = await fetchComTimeout(url);
  const data = await response.json();
  
  return {
    nome: data.name,
    sprite: data.sprites.front_default,
    tipos: data.types.map(t => t.type.name),
    stats: {
      hp: data.stats[0].base_stat,
      ataque: data.stats[1].base_stat,
      defesa: data.stats[2].base_stat,
      velocidade: data.stats[5].base_stat
    }
  };
}


/**
 * Busca os pokémon de um tipo específico e depois busca os detalhes do primeiro da lista.
 * Usa Promise.all para buscar detalhes de múltiplos pokémon em paralelo.
 * 
 * @param {string} tipo - Ex.: 'fire', 'water'
 * @returns {Promise<Object>} - Objeto com informações do tipo e pokémon
 */
async function fetchType(tipo) {
  const url = `${BASE_URL}/type/${tipo}`;
  
  // Primeira chamada: busca os pokémon do tipo
  const response = await comRetry(() => fetchComTimeout(url));
  const data = await response.json();
  
  // Pegar os primeiros 3 pokémon da lista para buscar detalhes
  const primeirosPokemon = data.pokemon.slice(0, 3);
  
  // Segunda chamada: busca os detalhes dos pokémon em paralelo com Promise.all
  const detalhesPokemon = await Promise.all(
    primeirosPokemon.map(async (entrada) => {
      const pokemonResponse = await fetchComTimeout(entrada.pokemon.url);
      const pokemonData = await pokemonResponse.json();
      
      return {
        nome: pokemonData.name,
        sprite: pokemonData.sprites.front_default,
        tipos: pokemonData.types.map(t => t.type.name)
      };
    })
  );
  
  return {
    tipo: data.name,
    pokemons: detalhesPokemon
  };
}


// ─────────────────────────────────────────────────────────────────
// SERVIÇO: listar todos os tipos disponíveis
// ─────────────────────────────────────────────────────────────────

/**
 * Retorna a lista de nomes de todos os tipos de pokémon.
 * Ex.: ['normal', 'fire', 'water', ...]
 *
 * @returns {Promise<string[]>}
 */
async function fetchTodosTipos() {
  const url = `${BASE_URL}/type?limit=20`;
  
  const response = await fetchComTimeout(url);
  const data = await response.json();
  
  // Retornar apenas os nomes, filtrando 'unknown' e 'shadow'
  return data.results
    .map(t => t.name)
    .filter(nome => nome !== 'unknown' && nome !== 'shadow');
}


// ─────────────────────────────────────────────────────────────────
// SERVIÇO: buscar pokémon de um tipo específico
// ─────────────────────────────────────────────────────────────────

/**
 * Retorna os primeiros `limite` nomes de pokémon do tipo informado.
 * Usa comRetry() para lidar com falhas intermitentes.
 *
 * @param {string} tipo   - Ex.: 'fire', 'water'
 * @param {number} limite - Quantos nomes retornar (padrão: 15)
 * @returns {Promise<string[]>}
 */
async function fetchPokemonPorTipo(tipo, limite = 15) {
  const url = `${BASE_URL}/type/${tipo}`;
  
  const response = await comRetry(() => fetchComTimeout(url));
  const data = await response.json();
  
  // data.pokemon é um array de { pokemon: { name, url }, slot }
  return data.pokemon
    .slice(0, limite)
    .map(entrada => entrada.pokemon.name);
}


// ─────────────────────────────────────────────────────────────────
// SERVIÇO: health check (Card 3)
// ─────────────────────────────────────────────────────────────────

/**
 * Verifica se a API está respondendo e mede a latência.
 *
 * Retorna:
 * {
 *   ok:       boolean,
 *   latenciaMs: number,
 *   timestamp:  Date
 * }
 *
 * @returns {Promise<Object>}
 */
async function checkApiHealth() {
  const url = `${BASE_URL}/pokemon/1`; // busca o bulbasaur como "ping"
  const inicio = Date.now();
  
  try {
    await fetchComTimeout(url);
    const latenciaMs = Date.now() - inicio;
    return { ok: true, latenciaMs, timestamp: new Date() };
  } catch (error) {
    return { ok: false, latenciaMs: 0, timestamp: new Date() };
  }
}

// ─── Exportar funções para uso global ─────────────────────────────────
window.fetchPokemon = fetchPokemon;
window.fetchTodosTipos = fetchTodosTipos;
window.fetchPokemonPorTipo = fetchPokemonPorTipo;
window.fetchType = fetchType;
window.checkApiHealth = checkApiHealth;
