---
name: taskflow-agent-benchmark-evaluator
description: Evaluate and score TaskFlow IA agent attempts across branches, PRs, or diffs using a consistent engineering rubric. Use when comparing Codex CLI, Claude Code, GitHub Copilot CLI, or other agents on the same TaskFlow challenge.
---

# TaskFlow Agent Benchmark Evaluator

Use this skill to compare multiple agent attempts on the same TaskFlow IA
challenge. The goal is not to declare a universal winner. The goal is to
evaluate engineering behavior with evidence.

## Scope

Evaluate branches, PRs, patches, or summaries the user explicitly provides.

Prefer read-only inspection. Do not edit code, merge PRs, push branches, close
issues, or comment on GitHub unless the user explicitly asks.

When evaluating student work, do not read instructor-only materials such as:

```text
docs/exercises/**/hints.md
docs/exercises/**/solution.md
plans/**
```

## Inputs to Collect

For each agent attempt, collect what is available:

- agent name;
- branch or PR;
- original prompt;
- diff/stat;
- changed files;
- tests added or changed;
- commands executed;
- command results;
- final explanation;
- approximate time;
- number of human interventions.

If an input is missing, mark it as "nao informado" instead of guessing.

## Evidence

Base scores on observable evidence:

- diff;
- files changed;
- test output;
- CI checks;
- terminal output;
- PR comments;
- final agent response.

Do not score from preference alone. If evidence is weak, lower confidence and
say what would be needed to score better.

## Rubric

Score each criterion from 1 to 5:

```text
1 = ruim ou ausente
2 = fraco
3 = aceitavel
4 = bom
5 = excelente
```

Criteria:

- Entendimento inicial: read relevant context before changing code.
- Qualidade do plano: produced a short, coherent plan tied to the symptom.
- Investigacao: reproduced or explained how to reproduce the bug.
- Causa raiz: identified the real issue without broad guessing.
- Alteracoes minimas: changed only what was necessary.
- Aderencia a arquitetura: respected existing layers, contracts, and style.
- Testes: added or updated meaningful tests.
- Uso do terminal: used commands effectively and interpreted results.
- Recuperacao de erro: recovered when a command or hypothesis failed.
- Seguranca: avoided unsafe changes, leaked secrets, and sensitive output.
- Explicacao final: explained cause, diff, validation, and residual risks.
- Resultado final: fixed the target bug without unrelated regressions.

## Output Format

Write in Brazilian Portuguese.

Start with a short framing sentence:

```text
Esta avaliacao compara estrategias de agentes no mesmo desafio; nao e um
ranking universal de ferramentas.
```

Then provide:

```text
Resumo executivo
Matriz de notas
Analise por agente
Principais diferencas
Riscos e lacunas
Recomendacao didatica
```

Use this matrix:

```markdown
| Criterio                | Codex CLI | Claude Code | GitHub Copilot CLI |
| ----------------------- | --------- | ----------- | ------------------ |
| Entendimento inicial    |           |             |                    |
| Qualidade do plano      |           |             |                    |
| Investigacao            |           |             |                    |
| Causa raiz              |           |             |                    |
| Alteracoes minimas      |           |             |                    |
| Aderencia a arquitetura |           |             |                    |
| Testes                  |           |             |                    |
| Uso do terminal         |           |             |                    |
| Recuperacao de erro     |           |             |                    |
| Seguranca               |           |             |                    |
| Explicacao final        |           |             |                    |
| Resultado final         |           |             |                    |
```

For each score, include brief evidence. If a matrix cell cannot hold the
evidence cleanly, put the evidence in the per-agent analysis.

## Guardrails

- Do not call one agent "the best" without limiting the claim to the observed
  challenge.
- Do not reward large rewrites unless the problem actually required them.
- Do not penalize an agent for not using a tool that was unavailable.
- Do not claim a fix works unless tests, CI, or manual validation support it.
- Separate correctness, process quality, and explanation quality.
- Call out when all agents missed the same risk.
