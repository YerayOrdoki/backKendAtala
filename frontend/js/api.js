const API_BASE_URL = '/api/items';

function saioaEzDago(erantzuna) {
  if (erantzuna.status === 401) {
    window.location.href = '/login';
    return true;
  }
  return false;
}

async function bilatuApi(generoa, plataforma) {
  const parametroak = new URLSearchParams({ generoa, plataforma });
  const erantzuna = await fetch(`${API_BASE_URL}?${parametroak}`);

  if (saioaEzDago(erantzuna)) return [];

  if (!erantzuna.ok) {
    throw new Error(`HTTP errorea: ${erantzuna.status}`);
  }

  const emaitza = await erantzuna.json();

  if (!Array.isArray(emaitza.data)) {
    throw new Error('APIaren erantzuna ez da jokoen zerrenda bat.');
  }

  return emaitza.data;
}

async function bilatuAusazApi() {
  const erantzuna = await fetch(API_BASE_URL);

  if (saioaEzDago(erantzuna)) return undefined;

  if (!erantzuna.ok) {
    throw new Error(`HTTP errorea: ${erantzuna.status}`);
  }

  const emaitza = await erantzuna.json();
  const jokoak = emaitza.data;
  const ausazkoIndizea = Math.floor(Math.random() * jokoak.length);

  return jokoak[ausazkoIndizea];
}