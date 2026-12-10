# Telefone

## Endpoint Base

`/api/telefones`

## Autenticação e Permissões

Sem regra específica em `SecurityConfig` → cai em "qualquer usuário autenticado".

## Entidade Telefone

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | number | |
| `numero` | string | |
| `tipo` | string | texto livre (ex.: "celular", "fixo") — sem enum |
| `pessoa` | — | dono do telefone (`@ManyToOne`). **Nunca aparece na resposta** (`@JsonIgnore`) e é ignorado se enviado no corpo |

Sem validações declaradas.

---

## Listar

`GET /api/telefones`

**Sem paginação.** Retorno: `200 OK`

```json
{ "message": "Telefones retornados com sucesso!", "dado": [ /* Telefone[] */ ] }
```

---

## Buscar

`GET /api/telefones/{id}`

Retorno: `200 OK`, `{ "message": "Telefone encontrado com sucesso!", "dado": { /* Telefone */ } }`, ou `404 Not Found`, `{ "message": "Telefone não encontrado com id: {id}" }` se não existir.

---

## Criar

`POST /api/telefones`

Body: `{ "numero": string, "tipo": string }`. Um telefone criado por este endpoint **não fica ligado a ninguém**; para cadastrar o telefone de um aluno ou professor, envie a lista `telefones` em `/api/alunos` ou `/api/professores`.

Retorno: `201 Created`, `{ "message": "Telefone salvo com sucesso!", "dado": { /* Telefone */ } }`.

---

## Atualizar

`PUT /api/telefones/{id}`

Retorno: `200 OK`, `{ "message": "Telefone atualizado com sucesso!", "dado": { /* Telefone */ } }`. O vínculo com a pessoa é preservado.

---

## Excluir

`DELETE /api/telefones/{id}`

Retorno: `204 No Content`, `{ "message": "Telefone deletado com sucesso!" }`, ou `404 Not Found`, `{ "message": "Telefone não encontrado com id: {id}" }` se não existir.

## Observações

- Os telefones de aluno e professor são gerenciados pela lista `telefones` no corpo de `POST`/`PUT /api/alunos` e `/api/professores`: são gravados em cascata e ligados à pessoa. **No `PUT`, a lista substitui a atual**: mantenha o `id` de cada telefone existente; item removido é excluído, e omitir o campo apaga todos. `/api/telefones` serve para consultar, editar ou excluir um telefone existente.
