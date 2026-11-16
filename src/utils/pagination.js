export function getPaginationParams(query) {
  const pagina = Math.max(1, parseInt(query.pagina) || 1);
  const porPagina = Math.min(100, Math.max(1, parseInt(query.por_pagina) || 20));
  const offset = (pagina - 1) * porPagina;
  return { pagina, porPagina, offset };
}

export function buildPaginationResponse(pagina, porPagina, total) {
  return {
    pagina,
    por_pagina: porPagina,
    total,
    total_paginas: Math.ceil(total / porPagina),
  };
}