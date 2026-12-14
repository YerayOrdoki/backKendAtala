const BILDUMA_API = '/api/bilduma';
const JSON_GOIBURUAK = { 'Content-Type': 'application/json' };

async function bildumaFetch(url, aukerak) {
  const erantzuna = await fetch(url, aukerak);
  if (erantzuna.status === 401) {
    window.location.href = '/login';
    throw new Error('Saioa ez dago hasita');
  }
  return erantzuna;
}

class bildumaStorage {
  static async denakLortu() {
    const erantzuna = await bildumaFetch(BILDUMA_API);
    if (!erantzuna.ok) {
      throw new Error(`HTTP errorea: ${erantzuna.status}`);
    }
    const emaitza = await erantzuna.json();
    return Array.isArray(emaitza.data) ? emaitza.data : [];
  }

  static async itemBezalaLortu() {
    const sarrerak = await this.denakLortu();
    return sarrerak.map(sarrera => Item.fromBildumaApi(sarrera));
  }

  static async gorde(item) {
    const gorputza = { item: item.id };
    if (item.balorazioa !== null && item.balorazioa !== '' && item.balorazioa !== undefined) {
      gorputza.rating = Number(item.balorazioa);
    }
    if (item.iruzkina) {
      gorputza.comment = item.iruzkina;
    }

    const erantzuna = await bildumaFetch(BILDUMA_API, {
      method: 'POST',
      headers: JSON_GOIBURUAK,
      body: JSON.stringify(gorputza)
    });

    if (erantzuna.status === 409) return false;
    if (!erantzuna.ok) {
      throw new Error(`HTTP errorea: ${erantzuna.status}`);
    }
    return true;
  }

  static async ezabatu(userItemId) {
    const erantzuna = await bildumaFetch(`${BILDUMA_API}/${userItemId}`, { method: 'DELETE' });
    return erantzuna.ok;
  }

  static async eguneratu(item) {
    const gorputza = { comment: item.iruzkina || '' };
    if (item.balorazioa !== null && item.balorazioa !== '' && item.balorazioa !== undefined) {
      gorputza.rating = Number(item.balorazioa);
    }

    const erantzuna = await bildumaFetch(`${BILDUMA_API}/${item.userItemId}`, {
      method: 'PATCH',
      headers: JSON_GOIBURUAK,
      body: JSON.stringify(gorputza)
    });
    return erantzuna.ok;
  }

  static async hustu() {
    const erantzuna = await bildumaFetch(BILDUMA_API, { method: 'DELETE' });
    return erantzuna.ok;
  }
}