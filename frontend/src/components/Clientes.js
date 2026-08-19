import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function Clientes() {
  const [hospedes, setHospedes] = useState([]);

  useEffect(() => {
    api.get('/hospedes')
      .then(response => setHospedes(response.data))
      .catch(error => console.error('Erro ao buscar hospedes', error));
  }, []);

  return (
    <div className="p-4">
      <h2>Clientes (Hóspedes)</h2>
      <ul>
        {hospedes.map(h => (
          <li key={h.id_hospede}>{h.nome_hospedes} - {h.email}</li>
        ))}
      </ul>
    </div>
  );
}
