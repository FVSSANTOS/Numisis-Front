# Aviso

## Endpoint Base

`/api/avisos`

## Autenticação e Permissões

`SecurityConfig`:

| Ação | Roles permitidas |
|---|---|
| Listar / buscar por id (`GET`) | `ADMIN`, `PROFESSOR`, `ALUNO` |
| Criar / atualizar / excluir | `ADMIN` |

Todas as respostas (exceto o `DELETE`) usam o envelope `AuthResponse<T>`. Erros de regra de negócio retornam `400` com `{ "message": "..." }` e id inexistente retorna `404`.

## AvisoDTO (retornado por todos os endpoints)

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | number | |
| `titulo` | string | obrigatório |
| `conteudo` | string \| null | até 2000 caracteres |
| `imagemUrl` | string \| null | URL pública da imagem no bucket Cloudflare R2. `null` se o aviso não tem imagem. O banco guarda só a chave do objeto; a URL é montada pelo backend a partir de `r2.public-url` |
| `dataPublicacao` | string (`LocalDateTime`, sem fuso) | definida pelo servidor na criação |

A imagem é carregada direto do R2 (`<img src={imagemUrl}>`): **não** passa pela API e **não** leva o JWT.

---

## Listar

`GET /api/avisos` — paginação: `page`, `size`, `sort` (ex.: `sort=dataPublicacao,desc`).

Retorno: `200 OK`, `{ "message": "Avisos retornados com sucesso!", "dado": { "content": AvisoDTO[], "page", "size", "totalElements", "totalPages" } }`.

## Buscar

`GET /api/avisos/{id}` → `200 OK`, `{ "message": "Aviso encontrado com sucesso!", "dado": AvisoDTO }`, ou `404`.

## Criar

`POST /api/avisos` — **`multipart/form-data`** (não JSON). No front, o `api` (axios) tem `application/json` como padrão e converteria o `FormData` em JSON (resultado: `415 Unsupported Media Type`); por isso a chamada declara `headers: { "Content-Type": "multipart/form-data" }`, e o axios deixa o navegador gerar o `boundary`.

| Campo | Tipo | Obrigatório | Observações |
|---|---|---|---|
| `titulo` | string | sim | vazio → `400` |
| `conteudo` | string | não | |
| `imagem` | arquivo | não | JPEG, PNG ou WebP, até 5 MB (senão `400`) |

Retorno: `201 Created`, `{ "message": "Aviso salvo com sucesso!", "dado": AvisoDTO }`.

## Atualizar

`PUT /api/avisos/{id}` — mesmo formato do criar. Sem `imagem` no envio, a imagem atual é mantida; com `imagem`, a anterior é apagada do bucket.

## Excluir

`DELETE /api/avisos/{id}` → `204 No Content`, sem corpo. Apaga também a imagem no bucket.
