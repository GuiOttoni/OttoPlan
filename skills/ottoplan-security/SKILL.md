---
name: ottoplan-security
description: Planeja e valida a segurança com OWASP: mapeia o Top 10 ao sistema (o que se aplica, controle, verificação), define o nível ASVS, faz modelo de ameaças (STRIDE) e lista pontos críticos; usa as skills de OWASP quando instaladas. Preenche `seguranca` (aba Segurança) e alimenta a auditoria. Use quando pedirem "segurança", "OWASP", "ASVS", "threat model", "pontos críticos", "pentest", "vulnerabilidades", ou ao auditar um plano.
---

# Segurança com OWASP

Segurança planejada junto do desenho custa menos que a corrigida depois. Esta skill produz o mapa; `ottoplan-audit` o cobra.

## Passo 1: nível de rigor

Escolha `asvsNivel` (ASVS 5.0): **1** (todo software), **2** (a maioria dos apps com dado sensível, a recomendação padrão), **3** (alto valor: financeiro crítico, saúde, infra). Pergunte ao usuário com a sua recomendação; dinheiro, dado pessoal ou saúde sobem para 2 ou 3.

## Passo 2: Top 10 mapeado ao sistema

Para **cada** categoria (10 entradas; as que não se aplicam levam `aplica: false` e a justificativa em `risco`), responda: qual o risco *neste* sistema, qual o controle, como se verifica (teste, analyzer, checklist), status. A lista abaixo é a do Top 10:2025 segundo as fontes consultadas; confirme os nomes em owasp.org/Top10 antes de gravar, porque a versão muda e a skill oficial do playbook pode citar a de 2021.

| Id | Categoria | Pergunta-guia |
|---|---|---|
| A01 | Broken Access Control | Autorização no servidor, por papel **e** por dono/organização? IDOR? |
| A02 | Security Misconfiguration | Headers, CORS, debug, defaults, segredos fora do repo? |
| A03 | Software Supply Chain Failures | Dependências fixadas, SCA no CI, imagens e actions confiáveis, SBOM? |
| A04 | Cryptographic Failures | Dado sensível cifrado em trânsito e repouso? Algoritmos e chaves geridos? |
| A05 | Injection | Consultas parametrizadas, validação de entrada, saída escapada? |
| A06 | Insecure Design | Há modelo de ameaças? Limites de abuso e de negócio (limite, fraude)? |
| A07 | Authentication Failures | MFA, política de senha, sessão, recuperação, brute force? |
| A08 | Software or Data Integrity Failures | Pipeline assinado, deserialização segura, webhooks assinados? |
| A09 | Security Logging and Alerting Failures | Eventos de segurança logados sem dado sensível, com alerta? |
| A10 | Mishandling of Exceptional Conditions | Falha segura (fail closed), erros sem vazar detalhe, timeouts? |

Sistemas com IA/agentes: acrescente OWASP LLM Top 10 e Agentic Top 10 como entradas extras (`id` `LLM01`...). MCP e skills de terceiros entram como risco de cadeia de suprimento.

## Passo 3: ameaças e pontos críticos

- `ameacas[]`: para cada ativo relevante (dado, credencial, fluxo de dinheiro), uma ameaça STRIDE (Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege) e a mitigação. Comece por fronteiras de confiança nos diagramas de container.
- `criticos[]`: o que quebra o negócio se falhar (autorização por organização, idempotência de pagamento, segredo de integração). Cada ponto crítico vira tarefa com `criterioDePronto` testável no roadmap e item MUST na auditoria se estiver sem controle.

## Passo 4: skills de apoio

Se instaladas, use `OWASP/secure-agent-playbook` (`code-review-security`, `sca-audit`, `secrets-scan`) ou `owasp-security` (ver `references/skills-externas.md`) para revisar código existente ou os controles propostos. Cite a versão do Top 10 que elas usam. Ausentes: o mapa acima basta; sugira instalar, não instale.

## Passo 5: gravar

```json
"seguranca": { "resumo": "...", "asvsNivel": 2,
  "owasp": [{ "id": "A01", "categoria": "Broken Access Control", "aplica": true, "risco": "usuário de uma clínica lê outra", "controle": "filtro por organizacao_id na camada de dados + policy", "verificacao": "teste de integração cruzando organizações", "status": "aberto" }],
  "ameacas": [{ "ativo": "token do WhatsApp", "ameaca": "vazamento no repositório", "stride": "Information disclosure", "mitigacao": "cofre + secrets-scan no CI" }],
  "criticos": ["autorização por organização em toda consulta"] }
```

O validador avisa risco aplicável sem `controle` ou sem `verificacao` e cobertura abaixo de 10 categorias.

## Verbosidade

`objetiva`: 1 linha por categoria, só ameaças dos ativos principais. `detalhada`: controle com referência ao requisito ASVS, caso de teste, modelo STRIDE por fronteira.
