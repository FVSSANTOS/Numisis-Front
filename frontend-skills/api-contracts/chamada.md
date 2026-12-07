# Chamada

Registro de presença de uma [Turma](turma.md) em uma data. Cada aluno é identificado pelo seu [HistoricoDisciplina](historico-disciplina.md) na turma, o que separa a frequência por disciplina.

Existe no máximo **uma chamada por turma e data**.

## Endpoint Base

`/api/turmas/{turmaId}/chamadas`

## Autenticação e Permissões

Exige role `ADMIN` ou `PROFESSOR`. O `PROFESSOR` só acessa turmas que leciona; para a turma de outro professor a resposta é `404`. `ALUNO` recebe `403` (para consultar a própria frequência, ver "Frequência" em [HistoricoDisciplina](historico-disciplina.md)).

## StatusPresenca

| Valor | Conta em `faltas`? |
|---|---|
| `PRESENTE` | não |
| `FALTA` | sim |
| `FALTA_JUSTIFICADA` | sim |

---

## Listar chamadas realizadas

`GET /api/turmas/{turmaId}/chamadas`

Query params: `page`, `size`. A ordem é fixa (data mais recente primeiro); `sort` é ignorado. `totalElements` é o número de aulas com chamada registrada.

Retorno: `200 OK`

```json
{
  "message": "Chamadas retornadas com sucesso!",
  "dado": {
    "content": [ { "data": "2026-12-07", "presentes": 2, "faltas": 1 } ],
    "page": 0, "size": 20, "totalElements": 1, "totalPages": 1
  }
}
```

---

## Buscar a chamada de uma data

`GET /api/turmas/{turmaId}/chamadas/{data}` (`data` no formato `AAAA-MM-DD`)

Retorno: `200 OK`

```json
{
  "message": "Chamada retornada com sucesso!",
  "dado": {
    "turmaId": 1,
    "data": "2026-12-07",
    "realizada": true,
    "registradoEm": "2026-12-07T15:20:00",
    "presencas": [
      { "historicoId": 10, "alunoId": 3, "alunoNome": "Ana", "status": "PRESENTE", "observacao": null },
      { "historicoId": 11, "alunoId": 4, "alunoNome": "Bruno", "status": "FALTA_JUSTIFICADA", "observacao": "atestado" }
    ]
  }
}
```

Sem chamada na data, também é `200 OK`, com `"realizada": false`, `"registradoEm": null` e `"presencas": []`. A lista de alunos para uma chamada nova vem de `GET /api/historicos-disciplinas/turma/{turmaId}`.

---

## Registrar ou corrigir a chamada

`PUT /api/turmas/{turmaId}/chamadas/{data}`

Cria a chamada se não existir; caso exista, corrige a da mesma data.

```json
{
  "presencas": [
    { "historicoId": 10, "status": "PRESENTE" },
    { "historicoId": 11, "status": "FALTA_JUSTIFICADA", "observacao": "atestado" }
  ]
}
```

| Campo | Obrigatório | Regra |
|---|---|---|
| `presencas` | sim | não pode ser vazia |
| `historicoId` | sim | histórico de um aluno **desta** turma, sem repetição |
| `status` | sim | `StatusPresenca` |
| `observacao` | não | até 255 caracteres. Omitir apaga a observação anterior daquele aluno |

- **Chamada nova:** precisa incluir **todos** os alunos da turma.
- **Correção:** precisa incluir todos que já constavam na chamada; pode acrescentar quem entrou na turma depois.
- Datas futuras não são aceitas (referência: data do servidor).

Retorno: `200 OK`, `{ "message": "Chamada salva com sucesso!", "dado": { /* mesmo formato de "Buscar" */ } }`.

## Erros

| Status | Quando |
|---|---|
| `400` | data futura, aluno repetido, aluno de outra turma, lista incompleta, corpo ou data inválidos |
| `403` | role sem permissão |
| `404` | turma inexistente ou de outro professor |
| `409` | duas gravações simultâneas da mesma chamada nova |

Os erros de regra (`400`/`404` da tabela) vêm como `{ "message": "..." }`. Erros de formato do corpo usam a resposta padrão do Spring, sem o envelope.

## Observações

- Não há endpoint para excluir uma chamada. Uma chamada registrada na data errada só pode ser corrigida, não removida.
- Excluir um histórico remove as presenças dele.
