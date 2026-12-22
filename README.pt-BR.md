<div align="center">

# TurtleEye

**Inspetor de Segurança Front-End e Conformidade LGPD para Sites Públicos**

[![CI](https://github.com/joa1paulo/TurtleEye/actions/workflows/ci.yml/badge.svg)](https://github.com/joa1paulo/TurtleEye/actions/workflows/ci.yml)
[![Licença: MIT](https://img.shields.io/badge/Licen%C3%A7a-MIT-22c55e.svg)](./LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=000)](https://react.dev/)

[English](./README.md) · **Português (BR)**

</div>

---

**TurtleEye** é uma aplicação web construída em React, TypeScript e Express que avalia a superfície de exposição front-end e a conformidade com a **LGPD** (Lei Geral de Proteção de Dados) de URLs públicas. A ferramenta analisa o HTML, bundles JavaScript vinculados, caminhos críticos e cabeçalhos HTTP para gerar uma pontuação de segurança (0–100) com recomendações práticas de correção.

> [!IMPORTANT]
> O TurtleEye é uma ferramenta de diagnóstico e educação em segurança. Ela não substitui uma auditoria profissional, testes de invasão autorizados ou consultoria jurídica especializada em LGPD. Execute varreduras apenas em domínios próprios ou com autorização explícita.

## Funcionalidades

| Módulo | O que analisa |
| --- | --- |
| **PII & LGPD** | Detecta CPFs (com validação de dígitos verificadores), telefones brasileiros (com validação de DDD) e e-mails pessoais no HTML e nos bundles JS, aplicando filtro automático de contatos institucionais (SAC, DPO, 0800) e mascaramento antes da exibição. |
| **Hardcoded Secrets** | Identifica chaves e credenciais expostas no código público, incluindo chaves de API Google Maps/Cloud, Stripe secret keys, AWS Access Key IDs e configurações do Firebase com `apiKey`. |
| **Content Leak** | Testa caminhos críticos comuns que podem vazar código, credenciais ou backups (`.env`, `.git/config`, `backup.sql`, `wp-config.php`, `robots.txt`, `sitemap.xml`, entre outros). |
| **Auditoria Avançada** | Avalia exposição de diretório `.git`, indícios de Supabase/Firebase/Hasura/PostgREST sem autenticação aparente, uso inseguro de `innerHTML`, chamadas `fetch()` sem cabeçalhos de auth, validações apenas no cliente, CSP, SRI, `iframe sandbox` e cabeçalhos HTTP de segurança (HSTS, COOP/COEP, etc.). |

## Arquitetura

```mermaid
flowchart LR
    UI["Frontend React + Vite<br/>(Relatório & Score 0-100)"] -->|POST /api/scan| API["Servidor Express<br/>(Rate Limit + Guarda SSRF)"]
    API -->|Validação DNS + HTTP/HTTPS| Target["Site Público Alvo<br/>(HTML + até 5 JS + Rotas)"]
    Target --> Analyzer["Motor de Análise<br/>(PII, Secrets, Leaks, Auditoria)"]
    Analyzer -->|Dados mascarados + Recomendações| UI
```

## Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS 4, Lucide React
- **Backend:** Node.js 20+, Express 4, Cheerio, `tsx` / `esbuild`

## Início Rápido

### Pré-requisitos

- [Node.js](https://nodejs.org/) **20 ou superior**
- `npm`
- Acesso à internet para inspecionar URLs públicas (e autorização do responsável pelo domínio)

### Instalação

```bash
git clone https://github.com/joa1paulo/TurtleEye.git
cd TurtleEye
npm install
```

Configure as variáveis de ambiente (opcional):

```bash
cp .env.example .env
```

```dotenv
PORT=3000
NODE_ENV=development
```

Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

Acesse `http://localhost:3000` no navegador. A interface também inclui um **modo demonstração** com relatório de exemplo para explorar a ferramenta sem precisar disparar uma varredura externa.

### Scripts Disponíveis

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor Express + Vite HMR em modo desenvolvimento |
| `npm run build` | Compila o frontend com Vite e gera o bundle do servidor em `dist/server.cjs` |
| `npm start` | Executa o build de produção a partir de `dist/server.cjs` |
| `npm run preview` | Visualiza o build estático gerado pelo Vite |
| `npm run typecheck` | Executa a checagem de tipos TypeScript (`tsc --noEmit`) |
| `npm run lint` | Alias para `tsc --noEmit` |
| `npm run clean` | Remove o diretório `dist/` (compatível com Windows, Linux e macOS) |

## Referência da API

### `POST /api/scan`

Executa a inspeção de segurança e LGPD para a URL pública informada.

#### Requisição

```json
{
  "url": "https://exemplo.com.br"
}
```

#### Resposta (`200 OK`)

```json
{
  "status": "success",
  "targetUrl": "https://exemplo.com.br/",
  "scannedAt": "2026-10-08T12:00:00.000Z",
  "durationMs": 1234,
  "score": 75,
  "summary": {
    "criticalCount": 0,
    "warningCount": 2,
    "secureCount": 11
  },
  "piiLeaks": {
    "totalCount": 0,
    "items": [],
    "summaryByType": {
      "cpf": 0,
      "phone": 0,
      "email": 0
    }
  },
  "secretsLeaks": {
    "totalCount": 0,
    "items": []
  },
  "contentLeaks": {
    "totalTested": 13,
    "accessibleCount": 0,
    "items": []
  },
  "advancedAudit": {},
  "meta": {
    "pageTitle": "Exemplo",
    "jsFilesAnalyzed": 2,
    "contentLengthBytes": 4567
  }
}
```

#### Códigos de Erro

| Status | Motivo |
| --- | --- |
| `400` | URL ausente, inválida, inacessível ou bloqueada pela proteção SSRF |
| `429` | Limite de requisições por IP excedido (20 requisições a cada 15 minutos) |
| `500` | Erro interno ao processar a inspeção |

## Proteções de Segurança do Servidor

- **Guarda SSRF:** bloqueia protocolos diferentes de `http`/`https`, `localhost`, sufixos internos (`.local`, `.internal`, `.lan`, `.home.arpa`), representações numéricas/hexadecimais de IP e faixas IPv4/IPv6 privadas ou reservadas via resolução DNS.
- **Rate Limiting:** máximo de 20 varreduras por IP a cada janela de 15 minutos.
- **Hardening HTTP:** desativa `X-Powered-By`, limita o corpo JSON a `10kb` e aplica `X-Content-Type-Options`, `X-Frame-Options`, `X-XSS-Protection` e `Referrer-Policy`.
- **Proteção contra falsos positivos e vazamento:** validação matemática de CPF, validação de DDDs brasileiros, filtro de contatos institucionais (SAC/DPO) e mascaramento de dados sensíveis no relatório.

## Estrutura do Projeto

```text
TurtleEye/
├── .github/
│   ├── ISSUE_TEMPLATE/        # Templates de bug report e feature request
│   ├── workflows/ci.yml       # Pipeline de CI (typecheck + build)
│   └── pull_request_template.md
├── src/
│   ├── components/            # Componentes React da interface e relatório
│   ├── data/sampleScan.ts     # Relatório demonstrativo
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── types.ts               # Tipagens compartilhadas do resultado de varredura
├── server.ts                  # API Express, guarda SSRF e motor de varredura
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── CONTRIBUTING.md
├── SECURITY.md
└── LICENSE
```

## Limitações e Uso Ético

- A inspeção cobre apenas o HTML principal, até 5 scripts externos vinculados e um conjunto curado de caminhos críticos.
- Verificações como RLS, autenticação e validação front-end são heurísticas e podem gerar falsos positivos ou falsos negativos.
- Utilize a ferramenta somente em **sistemas próprios, ambientes de homologação, laboratórios ou domínios com autorização formal**.

## Contribuindo e Segurança

- Consulte [CONTRIBUTING.md](./CONTRIBUTING.md) para diretrizes de desenvolvimento e abertura de pull requests.
- Para reportar vulnerabilidades no próprio TurtleEye, siga as instruções em [SECURITY.md](./SECURITY.md).

## Licença

Distribuído sob a licença [MIT](./LICENSE).
