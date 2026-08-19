/**
 * hotelService.js
 * Servico de hoteis VINCULADO AO BANCO LOCAL do HostFlow.
 *
 * ALTERADO (refatoracao da Home):
 *  - Antes: este arquivo consultava APIs externas (Overpass, Nominatim,
 *    Unsplash e Booking.com) para trazer hoteis do mundo todo.
 *  - Agora: consulta EXCLUSIVAMENTE o backend local em GET /api/hotels
 *    (tabela `hotels` do MySQL/Postgres local), mantendo o isolamento
 *    rigoroso por usuario (header `x-user-id` / query `?user_id=`).
 *  - NENHUMA chamada de rede externa permanece neste arquivo.
 */

import api from './api';

// ---------------------------------------------------------------------------
// 1. FOTOS DE APOIO (placeholder estatico - NAO e busca externa)
//    Apenas imagens decorativas para os cards, assim como o HERO da Home.
// ---------------------------------------------------------------------------

const GENERIC_HOTEL_PHOTOS = [
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=800&q=80",
];

// ---------------------------------------------------------------------------
// 2. MAPEAR linha da tabela local `hotels` -> formato dos cards da Home
// ---------------------------------------------------------------------------

function mapearHotelLocal(h) {
  let servicos = [];
  try {
    servicos = typeof h.servicos === 'string' ? JSON.parse(h.servicos) : h.servicos;
  } catch {
    servicos = [];
  }
  servicos = Array.isArray(servicos) ? servicos : [];

  return {
    id_acomodacao: h.id_hotel,
    nome_acomodacoes: h.nome,
    endereco: [h.endereco, h.cidade, h.estado].filter(Boolean).join(', '),
    cidade: h.cidade || '',
    estado: h.estado || '',
    descricao: '',
    rating: h.reputacao != null ? String(h.reputacao) : null,
    preco_base: h.preco_base,
    imagem_url: h.imagem_url || GENERIC_HOTEL_PHOTOS[0],
    disponivel: true,
    caracteristicas: servicos.length ? servicos : ['Hospedagem'],
    tipo: 'hotel',
    qualidade: h.qualidade || 'Conforto',
  };
}

// ---------------------------------------------------------------------------
// 3. LISTAR hoteis locais do usuario logado (GET /api/hotels)
//    ALTERADO: base local. Requer `usuarioId` da sessao ativa.
// ---------------------------------------------------------------------------

export async function listarHoteisLocais(usuarioId) {
  if (!usuarioId) return { hoteis: [], cidadeEncontrada: null };

  try {
    const { data } = await api.get('/hotels', {
      params: { user_id: usuarioId }
    });
    const hoteis = (data?.hoteis || []).map(mapearHotelLocal);
    return { hoteis, cidadeEncontrada: null };
  } catch (error) {
    console.error('Erro ao listar hoteis locais:', error);
    return { hoteis: [], cidadeEncontrada: null };
  }
}

// ---------------------------------------------------------------------------
// 4. BUSCA por destino/nome no banco LOCAL (filtro em memoria sobre /api/hotels)
//    ALTERADO: antes usava Nominatim + Overpass (externo).
// ---------------------------------------------------------------------------

export async function fetchHotelsByDestino(termo, usuarioId) {
  const { hoteis } = await listarHoteisLocais(usuarioId);

  const t = String(termo || '').trim().toLowerCase();
  if (!t) return { hoteis, cidadeEncontrada: null };

  const filtrados = hoteis.filter((h) =>
    String(h.nome_acomodacoes || '').toLowerCase().includes(t) ||
    String(h.cidade || '').toLowerCase().includes(t) ||
    String(h.endereco || '').toLowerCase().includes(t)
  );

  const cidades = [...new Set(filtrados.map((h) => h.cidade).filter(Boolean))];
  return {
    hoteis: filtrados,
    cidadeEncontrada: cidades[0] || (String(termo || '').trim() || null)
  };
}

// ---------------------------------------------------------------------------
// 5. BUSCA por coordenadas (geolocalizacao)
//    ALTERADO: o banco local `hotels` nao armazena lat/lng. Para preservar a
//    assinatura e o fluxo de geolocalizacao da Home, retorna os hoteis locais
//    do usuario (nao ha como filtrar por distancia sem coordenadas locais).
// ---------------------------------------------------------------------------

export async function fetchHotelsNearCoords(lat, lng, raioMetros = 6000, usuarioId) {
  const { hoteis } = await listarHoteisLocais(usuarioId);
  return hoteis;
}

// ---------------------------------------------------------------------------
// 6. REVERSE GEOCODING
//    ALTERADO: sem Nominatim externo. Retorna um rotulo generico, pois o
//    banco local nao faz geocodificacao reversa.
// ---------------------------------------------------------------------------

export async function reversGeocode(lat, lng) {
  return 'sua localização';
}

// ---------------------------------------------------------------------------
// 7. CALCULAR PRECO TOTAL (com datas) - SEM ALTERACAO
// ---------------------------------------------------------------------------

export function calcularPrecoTotal(precoDiaria, dataCheckin, dataCheckout) {
  if (!dataCheckin || !dataCheckout) return precoDiaria;

  const checkin = new Date(dataCheckin);
  const checkout = new Date(dataCheckout);
  const noites = Math.max(1, Math.ceil((checkout - checkin) / (1000 * 60 * 60 * 24)));

  return {
    diaria: precoDiaria,
    noites,
    subtotal: precoDiaria * noites,
    taxa: Math.round((precoDiaria * noites) * 0.1),
    total: Math.round((precoDiaria * noites) * 1.1),
  };
}
