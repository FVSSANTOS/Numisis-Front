# Usuario

Credenciais de login (usado por `Aluno`/`Professor` via relação `usuario`, e para autenticação em `/api/auth/login`).

## Endpoint Base

`/api/usuarios`

## Autenticação e Permissões

`SecurityConfig`: exige role `ADMIN` para **todas** as operações.

## Entidade Usuario

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | number | |
| `login` | string | único no banco |
| `senha` | string | **somente escrita**: aceita em `POST`/`PUT`, nunca aparece em nenhuma resposta (nem o hash) |
| `role` | `"ALUNO" \| "PROFESSOR" \| "ADMIN"` | enum `Role` |

---

## Listar

`GET /api/usuarios`

**Sem paginação.** Retorno: `200 OK`

```json
{ "message": "Usuários retornados com sucesso!", "dado": [ /* Usuario[] (sem senha) */ ] }
```

---

## Buscar

`GET /api/usuarios/{id}`

Retorno: `200 OK`, `{ "message": "Usuário encontrado com sucesso!", "dado": { /* Usuario */ } }`, ou `404 Not Found`, `{ "message": "Usuário não encontrado com id: {id}" }` se não existir.

---

## Criar

`POST /api/usuarios`

Body: `{ "login": string, "senha": string (texto puro), "role": "ALUNO" | "PROFESSOR" | "ADMIN" }`.

A senha enviada em texto puro é criptografada (BCrypt) pelo `UsuarioService` antes de salvar — diferente do que acontece ao enviar um `usuario` embutido em `POST /api/alunos` ou `/api/professores`, onde **não** há criptografia automática.

`login` duplicado → `RegraNegocioException` ("Já existe um usuário com esse login."), retornada como `400 Bad Request`, `{ "message": "Já existe um usuário com esse login." }` (checado via `existsByLogin` antes de salvar, só quando é criação — `usuario.id == null`).

Retorno (sucesso): `201 Created`, `{ "message": "Usuário salvo com sucesso!", "dado": { /* Usuario, sem senha */ } }`.

---

## Atualizar

`PUT /api/usuarios/{id}`

Mesmo body de Criar. **A `senha` é obrigatória em todo `PUT`** e é sempre recriptografada; as respostas não a devolvem, então peça a senha no formulário de edição.

Retorno: `200 OK`, `{ "message": "Usuário atualizado com sucesso!", "dado": { /* Usuario */ } }`.

---

## Excluir

`DELETE /api/usuarios/{id}`

Retorno: `204 No Content`, `{ "message": "Usuário deletado com sucesso!" }`, ou `404 Not Found`, `{ "message": "Usuário não encontrado com id: {id}" }` se não existir.

## Observações

- Único endpoint da API restrito exclusivamente a `ADMIN`.
- No formulário de edição de usuário, a senha precisa ser informada novamente.
