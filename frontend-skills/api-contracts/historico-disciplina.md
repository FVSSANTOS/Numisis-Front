# HistoricoDisciplina

Registro de desempenho de um [Aluno](aluno.md) em uma [Turma](turma.md) (notas, faltas, situação).

## Endpoint Base

`/api/historicos-disciplinas`

## Autenticação e Permissões

| Operação | `ADMIN` | `PROFESSOR` | `ALUNO` |
|---|---|---|---|
| `GET /` e `GET /aluno/{alunoId}` | sim | não (`403`) | não |
| `GET /me` | não | não | sim |
| `GET /turma/{turmaId}` | sim | só turmas que leciona | não |
| `GET /{id}` | sim | só turmas que leciona | não |
| `PUT /{id}` | sim | só turmas que leciona | não |
| `GET /{id}/presencas` | sim | só turmas que leciona | só os próprios |
| `POST` e `DELETE` | sim | não (`403`) | não |

Registro ou turma que o usuário não pode acessar respondem `404`.

Todos os métodos usam o envelope `AuthResponse<T>`.

## Entidade HistoricoDisciplina

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | number | |
| `nota1` | number \| `null` | primeira nota (coluna `nota_1`). `null` = não lançada |
| `nota2` | number \| `null` | segunda nota (coluna `nota_2`). `null` = não lançada |
| `faltas` | number | **somente leitura**: calculado a partir das [chamadas](chamada.md), incluindo as justificadas. Um valor enviado em `POST`/`PUT` é ignorado |
| `ano` | number \| `null` | **não é mais coluna própria** — campo derivado (getter `@Transient`) de `turma.ano`. `null` se o histórico não tiver `turma` vinculada, **ou se a resposta for a de um `criar`/`atualizar` recém-feito** (ver nota abaixo) |
| `semestre` | number \| `null` | idem, derivado de `turma.semestre` |
| `situacao` | `"APROVADO" \| "REPROVADO" \| "EM_ANDAMENTO"` | enum `StatusHistorico` |
| `aluno` | — | **write-only** (`@JsonProperty(access = WRITE_ONLY)`) — aceito no `POST`/`PUT`, nunca aparece na resposta |
| `turma` | — | **write-only**, mesma regra |
| `alunoId` | number \| `null` | campo derivado (getter `@Transient`, não é coluna) — id do aluno do histórico. **Vem preenchido já na resposta de `criar`/`atualizar`** (só depende do `id` que já veio no corpo) |
| `alunoNome` | string \| `null` | campo derivado — nome do aluno (`aluno.nome`). Vem `null` na resposta de `criar`/`atualizar` recém-feito (ver nota abaixo) |
| `disciplina` | string \| `null` | campo derivado (getter `@Transient`, não é coluna no banco) — nome da disciplina da turma, resolvido via `turma.getDisciplinaNome()`. `null` se o histórico não tiver `turma`, a turma não tiver `disciplina` vinculada, ou a resposta for de um `criar`/`atualizar` recém-feito (ver nota abaixo) |
| `professorNome` | string \| `null` | campo derivado, mesmo padrão de `disciplina` — nome do professor da turma, resolvido via `turma.getProfessorNome()`. Mesmas ressalvas: `null` sem `turma`/`professor` vinculado, ou na resposta de `criar`/`atualizar` recém-feito |

`ano`/`semestre` eram redundantes com os mesmos campos em `Turma` — uma turma já representa um ano+semestre específico, então o histórico de um aluno numa turma sempre tem o mesmo ano/semestre da turma. Removi as colunas duplicadas de `historico_disciplina`; `ano`/`semestre` continuam aparecendo no JSON (mesmo nome, mesmo tipo), só que agora são sempre iguais aos da `Turma` associada, nunca dessincronizam.

Para criar, envie `{ "aluno": { "id": ... }, "turma": { "id": ... }, "nota1": ..., "nota2": ..., "situacao": "..." }` — isso vincula de verdade (`aluno`/`turma` usam `@JsonProperty(WRITE_ONLY)`, testado ponta a ponta). **Não envie `ano`/`semestre`**, eles não têm mais setter e são ignorados silenciosamente se enviados.

⚠️ **`ano`, `semestre`, `disciplina` e `alunoNome` vêm `null` na resposta de `POST`, mesmo com o vínculo salvo corretamente.** Isso acontece porque, logo após salvar, os objetos `turma`/`aluno` em memória ainda são só o "esqueleto" que veio do corpo da requisição (`{ "id": ... }`, sem os demais campos carregados do banco) — os getters derivados navegam esses objetos e retornam `null`. `alunoId` é exceção: vem preenchido mesmo na resposta de `criar`/`atualizar`, porque só depende do `id` que já estava no esqueleto. Um `GET /api/historicos-disciplinas/{id}` (ou `listar`/`listar por aluno`/`listar por turma`) logo em seguida já traz todos os campos corretos, porque aí a entidade é recarregada do banco (com `JOIN FETCH` em `aluno`/`turma`, inclusive). Se o frontend precisa desses campos imediatamente após criar, faça um novo `GET` em vez de usar a resposta do `POST` diretamente.

O `PUT` substitui o registro inteiro: envie sempre `nota1` e `nota2`, pois um campo omitido é gravado como `null`.

---

## Listar

`GET /api/historicos-disciplinas`

Query params de paginação: `page`, `size`, `sort`.

Retorno: `200 OK`

```json
{
  "message": "Históricos retornados com sucesso!",
  "dado": {
    "content": [ /* HistoricoDisciplina[] */ ],
    "page": 0, "size": 20, "totalElements": 7, "totalPages": 1
  }
}
```

---

## Listar por aluno

`GET /api/historicos-disciplinas/aluno/{alunoId}`

Query params de paginação: `page`, `size`, `sort`. Filtra por `HistoricoDisciplina.aluno.id` — implementado como `@Query` explícito com `JOIN FETCH hd.aluno, hd.turma` (não é query derivada por nome de método: colidiria com o getter `@Transient getAlunoId()` — ver aviso em `SKILL.md`).

Retorno: `200 OK`

```json
{
  "message": "Históricos do aluno retornados com sucesso!",
  "dado": {
    "content": [ /* HistoricoDisciplina[] (apenas os do aluno informado) */ ],
    "page": 0, "size": 20, "totalElements": 3, "totalPages": 1
  }
}
```

Se `alunoId` não existir ou o aluno não tiver históricos, retorna `200 OK` com `content: []` (não há checagem de existência do aluno — mesmo padrão dos demais endpoints de listagem da API, que não validam ids usados como filtro).

---

## Listar por turma

`GET /api/historicos-disciplinas/turma/{turmaId}`

Query params de paginação: `page`, `size`, `sort`. Filtra por `HistoricoDisciplina.turma.id` (`@Query` com `JOIN FETCH`, mesmo padrão de "Listar por aluno").

Retorno: `200 OK`

```json
{
  "message": "Históricos da turma retornados com sucesso!",
  "dado": {
    "content": [
      { "id": 1, "nota1": null, "nota2": null, "faltas": 0, "situacao": "EM_ANDAMENTO", "ano": 2026, "semestre": 1, "disciplina": "Cálculo I", "professorNome": "Ciclano", "alunoId": 2, "alunoNome": "Fulano" }
    ],
    "page": 0, "size": 20, "totalElements": 1, "totalPages": 1
  }
}
```

**Este é o endpoint pra montar a tela de "alunos matriculados numa turma" (chamada de turma/diário de classe)**: cada item já traz `alunoId`/`alunoNome`, sem precisar de outro request pra resolver quem é o aluno. Para `ADMIN`, um `turmaId` inexistente retorna `200 OK` com `content: []`. Para `PROFESSOR`, turma inexistente ou de outro professor retorna `404`.

---

## Buscar

`GET /api/historicos-disciplinas/{id}`

Retorno: `200 OK`, `{ "message": "Histórico encontrado com sucesso!", "dado": { /* HistoricoDisciplina */ } }`.

Id inexistente, ou de turma que o professor não leciona: `404`.

---

## Frequência

`GET /api/historicos-disciplinas/{id}/presencas`

Datas de [chamada](chamada.md) do aluno naquela turma, da mais recente para a mais antiga. `faltas` inclui `faltasJustificadas`.

Retorno: `200 OK`

```json
{
  "message": "Frequência retornada com sucesso!",
  "dado": {
    "historicoId": 11,
    "totalAulas": 2,
    "faltas": 1,
    "faltasJustificadas": 1,
    "presencas": [
      { "data": "2026-12-07", "status": "FALTA_JUSTIFICADA", "observacao": "atestado" },
      { "data": "2026-11-30", "status": "PRESENTE", "observacao": null }
    ]
  }
}
```

---

## Criar

`POST /api/historicos-disciplinas`

Retorno: `201 Created`, `{ "message": "Histórico salvo com sucesso!", "dado": { /* HistoricoDisciplina */ } }`.

---

## Atualizar

`PUT /api/historicos-disciplinas/{id}`

Grava `nota1`, `nota2` e `situacao` (um campo omitido vira `null`).

- `PROFESSOR`: não pode trocar `aluno` nem `turma`. Pode omiti-los ou enviar os mesmos ids.
- `ADMIN`: pode trocar `aluno`/`turma` (omitir remove o vínculo), exceto quando o registro já tem chamadas.

Retorno: `200 OK`, `{ "message": "Histórico atualizado com sucesso!", "dado": { /* HistoricoDisciplina */ } }`.

Erros: `404` (inexistente ou sem acesso), `400` (troca de aluno/turma não permitida).

---

## Excluir

`DELETE /api/historicos-disciplinas/{id}`

Retorno: `204 No Content`, `{ "message": "Histórico deletado com sucesso!" }`. As presenças do registro são excluídas junto.

## Observações

- Para registrar faltas, use os endpoints de [Chamada](chamada.md); não há como editar `faltas` diretamente.
