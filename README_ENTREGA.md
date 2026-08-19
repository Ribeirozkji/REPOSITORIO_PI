# Hospeda+ - Pacote de Entrega (Reestruturacao Arquitetural)

Pacote completo da plataforma SaaS de gestao e consulta de hoteis, com as
seguintes transformacoes:

## 1. Modulo de Cadastro e Gestao de Hoteis (Onboarding de Parceiro)

- Rota: `/cadastro-hotel`
- Arquivo: `frontend/src/pages/CadastroHotel/CadastroHotelPage.js`
- Campos validados e tipados:
  - Nome do Hotel (String)
  - Localidade (Endereco, Cidade, Estado/UF)
  - Preco Base (Numero com formatacao de moeda BRL - Intl.NumberFormat)
  - Reputacao (Score de 1 a 5 estrelas)
  - Qualidade (Dropdown: Economico, Conforto, Luxo, Premium)
  - Servicos Oferecidos (Multi-select de tags: Wi-Fi, Piscina, Estacionamento,
    Cafe da Manha, Ar-Condicionado, Academia, etc.)
- Gestao: listagem "Meus hoteis" com edicao e exclusao.
- Salvamento automatico na tabela `hotels`, sempre com o `user_id` da sessao
  ativa (header `x-user-id` no backend).

## 2. Isolamento do Banco e da Camada de IA (RLS)

- Schema: `database/schema.sql` (tabela `hotels` com `user_id` FK, indices e
  anexo com politicas nativas de RLS para PostgreSQL).
- Regra de ouro: toda query usa `WHERE user_id = ?` com bind param. O prompt
  do usuario NUNCA e interpolado em SQL.
- Rota oficial da IA: `POST /api/ai-search` (ai-service), consulta canonica:
  `SELECT * FROM hotels WHERE user_id = auth.uid()` (no MySQL: `user_id = ?`).
- Usuario sem hoteis: resposta amigavel (HTTP 200), sem erros no console.
- Frontend: `frontend/src/hooks/useAISearch.js` envia o `user_id` no header.

## 3. Cobertura Total do Rodape (zero rotas quebradas)

Componente compartilhado `frontend/src/components/layout/Footer.jsx` com
rotas reais; nenhum link aponta para `#`:

- `/sobre` - visao, missao, valores e metricas
- `/privacidade` - politica de privacidade em secoes
- `/termos` - termos de uso em secoes
- `/faq` - accordion dinamico de duvidas frequentes
- `/contato` - formulario funcional de suporte com validacao (persiste em
  `contatos` via `POST /api/contato`)

## 4. Politica Zero Emojis

- Varredura estatica executada em `.js/.jsx/.ts/.tsx/.json/.css/.html/.sql`:
  0 caracteres de emoji restantes.
- Toda iconografia agora usa `lucide-react` (incluindo substituicao de
  `react-icons`, removida do `package.json`, e dos `bi bi-*` do Bootstrap).

## 5. Como rodar

```bash
# 1. Banco (MySQL 8)
mysql -u root -p < database/schema.sql

# 2. Backend (porta 3001)
cd backend
npm install
npm start

# 3. Servico de IA (porta 3002) - configure GROQ_API_KEY em ai-service/.env
cd ai-service
npm install
npm start

# 4. Frontend (porta 3000)
cd frontend
npm install
npm start
```

Credenciais de demonstracao (seed):
- `ana@marazul.com` / `hash123` (admin, pousada 1)
- `demo@hospeda.com` / `demo123` (parceiro com 3 hoteis para testar a IA)

## Notas de seguranca

- Chaves reais foram removidas dos `.env` (substituidas por placeholders).
- Senha em texto puro apenas para demonstracao local; em producao use
  bcrypt/argon2.
- Rotas legadas (`/pousadas`, `/acomodacoes`) permanecem para compatibilidade;
  os novos modulos (`/hotels`, `/contato`, `/ai-search`) sao 100% escopados.
