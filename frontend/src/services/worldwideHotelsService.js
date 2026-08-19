/**
 * worldwideHotelsService.js
 * Serviço para integração com a API Worldwide Hotels (RapidAPI)
 */

const RAPIDAPI_HOST = 'worldwide-hotels.p.rapidapi.com';
const RAPIDAPI_KEY = process.env.REACT_APP_RAPIDAPI_KEY || 'SUA_RAPIDAPI_KEY_AQUI';
const API_BASE_URL = 'https://worldwide-hotels.p.rapidapi.com';

// ============================================================================
// 1. BUSCA DE LOCALIZAÇÃO (TYPEAHEAD)
// ============================================================================

export async function searchLocation(query, language = 'en_US') {
  try {
    const formData = new URLSearchParams();
    formData.append('q', query);
    formData.append('language', language);

    const response = await fetch(`${API_BASE_URL}/typeahead`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'x-rapidapi-host': RAPIDAPI_HOST,
        'x-rapidapi-key': RAPIDAPI_KEY,
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Erro na busca de localização: ${response.statusText}`);
    }

    const data = await response.json();
    return data.results || [];
  } catch (error) {
    console.error('Erro ao buscar localização:', error);
    return [];
  }
}

// ============================================================================
// 2. BUSCA DE HOTÉIS POR LOCALIZAÇÃO
// ============================================================================

export async function searchHotels(
  locationId,
  language = 'en_US',
  currency = 'USD',
  offset = 0
) {
  try {
    const formData = new URLSearchParams();
    formData.append('location_id', locationId);
    formData.append('language', language);
    formData.append('currency', currency);
    formData.append('offset', offset);

    const response = await fetch(`${API_BASE_URL}/search`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'x-rapidapi-host': RAPIDAPI_HOST,
        'x-rapidapi-key': RAPIDAPI_KEY,
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Erro na busca de hotéis: ${response.statusText}`);
    }

    const data = await response.json();
    
    if (data.results && data.results.data) {
      return mapHotelsToInternalFormat(data.results.data);
    }
    
    return [];
  } catch (error) {
    console.error('Erro ao buscar hotéis:', error);
    return [];
  }
}

// ============================================================================
// 3. DETALHES DO HOTEL
// ============================================================================

export async function getHotelDetails(locationId, language = 'en_US') {
  try {
    const formData = new URLSearchParams();
    formData.append('location_id', locationId);
    formData.append('language', language);

    const response = await fetch(`${API_BASE_URL}/detail`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'x-rapidapi-host': RAPIDAPI_HOST,
        'x-rapidapi-key': RAPIDAPI_KEY,
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Erro ao obter detalhes do hotel: ${response.statusText}`);
    }

    const data = await response.json();
    return data.results || null;
  } catch (error) {
    console.error('Erro ao obter detalhes do hotel:', error);
    return null;
  }
}

// ============================================================================
// 4. FOTOS DO HOTEL
// ============================================================================

export async function getHotelPhotos(locationId) {
  try {
    const formData = new URLSearchParams();
    formData.append('location_id', locationId);

    const response = await fetch(`${API_BASE_URL}/photos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'x-rapidapi-host': RAPIDAPI_HOST,
        'x-rapidapi-key': RAPIDAPI_KEY,
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Erro ao obter fotos do hotel: ${response.statusText}`);
    }

    const data = await response.json();
    
    if (data.results && Array.isArray(data.results)) {
      return data.results.map(photo => ({
        url: photo.images?.medium?.url || photo.images?.thumbnail?.url,
        caption: photo.caption || '',
        id: photo.id,
      }));
    }
    
    return [];
  } catch (error) {
    console.error('Erro ao obter fotos do hotel:', error);
    return [];
  }
}

// ============================================================================
// 5. AVALIAÇÕES DO HOTEL
// ============================================================================

export async function getHotelReviews(locationId, language = 'en_US') {
  try {
    const formData = new URLSearchParams();
    formData.append('location_id', locationId);
    formData.append('language', language);

    const response = await fetch(`${API_BASE_URL}/reviews`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'x-rapidapi-host': RAPIDAPI_HOST,
        'x-rapidapi-key': RAPIDAPI_KEY,
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Erro ao obter avaliações do hotel: ${response.statusText}`);
    }

    const data = await response.json();
    return data.results || [];
  } catch (error) {
    console.error('Erro ao obter avaliações do hotel:', error);
    return [];
  }
}

// ============================================================================
// 6. MAPEAR HOTÉIS PARA FORMATO INTERNO
// ============================================================================

function mapHotelsToInternalFormat(hotels) {
  return hotels.map((hotel) => {
    // Extrair fotos
    const fotos = [];
    if (hotel.photo && hotel.photo.images) {
      hotel.photo.images.forEach((img) => {
        if (img.medium?.url) {
          fotos.push(img.medium.url);
        } else if (img.thumbnail?.url) {
          fotos.push(img.thumbnail.url);
        }
      });
    }

    // Extrair características
    const caracteristicas = [];
    if (hotel.amenities) {
      hotel.amenities.forEach((amenity) => {
        caracteristicas.push(amenity);
      });
    }

    // Preço
    const preco = hotel.price_label ? parseFloat(hotel.price_label.replace(/[^\d.]/g, '')) : 0;

    return {
      id_acomodacao: hotel.location_id,
      nome_acomodacoes: hotel.name,
      endereco: hotel.location_string || 'Endereço não disponível',
      descricao: hotel.description || `${hotel.name} - ${hotel.location_string}`,
      rating: hotel.rating ? parseFloat(hotel.rating).toFixed(1) : null,
      preco_base: preco,
      fotos: fotos.slice(0, 6), // Limitar a 6 fotos
      imagem_url: fotos[0] || null,
      disponivel: true,
      caracteristicas: caracteristicas.length > 0 ? caracteristicas : ['Hospedagem'],
      latitude: parseFloat(hotel.latitude),
      longitude: parseFloat(hotel.longitude),
      telefone: hotel.phone || null,
      website: hotel.website || null,
      tipo: 'hotel',
      num_reviews: hotel.num_reviews || 0,
      location_id: hotel.location_id, // Importante para chamadas futuras
    };
  });
}

// ============================================================================
// 7. BUSCA COMBINADA (LOCALIZAÇÃO + HOTÉIS)
// ============================================================================

export async function searchHotelsByDestino(destino, language = 'en_US', currency = 'USD') {
  try {
    // Primeiro, buscar a localização
    const locations = await searchLocation(destino, language);
    
    if (locations.length === 0) {
      return { hoteis: [], cidadeEncontrada: null };
    }

    // Pegar o primeiro resultado
    const location = locations[0];
    const locationId = location.gaiaId || location.location_id;
    const cidadeEncontrada = location.name || destino;

    // Depois, buscar os hotéis
    const hoteis = await searchHotels(locationId, language, currency, 0);

    return { hoteis, cidadeEncontrada };
  } catch (error) {
    console.error('Erro na busca combinada:', error);
    return { hoteis: [], cidadeEncontrada: null };
  }
}

// ============================================================================
// 8. CALCULAR PREÇO TOTAL (COM DATAS)
// ============================================================================

export function calcularPrecoTotal(precoDiaria, dataCheckin, dataCheckout) {
  if (!dataCheckin || !dataCheckout) return precoDiaria;

  const checkin = new Date(dataCheckin);
  const checkout = new Date(dataCheckout);
  const noites = Math.max(1, Math.ceil((checkout - checkin) / (1000 * 60 * 60 * 24)));

  return {
    diaria: precoDiaria,
    noites,
    subtotal: precoDiaria * noites,
    taxa: Math.round((precoDiaria * noites) * 0.1), // Taxa de 10%
    total: Math.round((precoDiaria * noites) * 1.1),
  };
}

// ============================================================================
// 9. OBTER MOEDAS SUPORTADAS
// ============================================================================

export async function getCurrencies() {
  try {
    const response = await fetch(`${API_BASE_URL}/currencies`, {
      method: 'GET',
      headers: {
        'x-rapidapi-host': RAPIDAPI_HOST,
        'x-rapidapi-key': RAPIDAPI_KEY,
      },
    });

    if (!response.ok) {
      throw new Error(`Erro ao obter moedas: ${response.statusText}`);
    }

    const data = await response.json();
    return data.results || [];
  } catch (error) {
    console.error('Erro ao obter moedas:', error);
    return [];
  }
}

// ============================================================================
// 10. OBTER IDIOMAS SUPORTADOS
// ============================================================================

export async function getLanguages() {
  try {
    const response = await fetch(`${API_BASE_URL}/languages`, {
      method: 'GET',
      headers: {
        'x-rapidapi-host': RAPIDAPI_HOST,
        'x-rapidapi-key': RAPIDAPI_KEY,
      },
    });

    if (!response.ok) {
      throw new Error(`Erro ao obter idiomas: ${response.statusText}`);
    }

    const data = await response.json();
    return data.results || [];
  } catch (error) {
    console.error('Erro ao obter idiomas:', error);
    return [];
  }
}
