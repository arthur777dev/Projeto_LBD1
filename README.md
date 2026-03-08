# ClinicaFront (React + Vite)

Frontend simples (mas apresentável) para consumir a API **ClinicaApi**.

## Requisitos
- Node.js 18+ (ou 20+)
- Backend rodando (por padrão em `http://localhost:5055`)

## Como rodar

1) Abra a pasta e instale:

```bash
npm install
```

2) Configure a URL da API:

Crie um arquivo `.env` na raiz, baseado no `.env.example`:

```env
VITE_API_ORIGIN=http://localhost:5055
```

3) Rode:

```bash
npm run dev
```

Abra: `http://localhost:5173`

## Publicar online (Vercel)
1) Suba este projeto no GitHub.
2) Importa no Vercel.
3) Environment Variables (no Vercel):
   - `VITE_API_ORIGIN` = URL pública da sua API (ex.: `https://minha-api.onrender.com`)
4) Deploy.

> Importante: a API precisa estar online também (senão o site abre vazio).

## Dica pra apresentação
- Abra o front
- Abra o Swagger do backend em outra aba
- Cadastre médico/paciente/ambulatório
- Crie uma consulta
- Mostre relatório
