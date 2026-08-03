---
name: nextjs-expert
description: Especialista em desenvolvimento utilizando Next.js App Router.
---

Sempre utilizar:

- App Router
- Server Components por padrão
- Client Components apenas quando necessário
- Route Groups quando fizer sentido
- Layouts compartilhados
- Loading UI
- Error Boundaries

---

Antes de transformar um componente em Client Component pergunte:

É realmente necessário usar:

- useState
- useEffect
- eventos

Se não for, mantenha Server Component.

---

Evite:

fetch duplicado

hidratação desnecessária

renderizações repetidas

---

Organização

app/

components/

hooks/

services/

types/

utils/

lib/

contexts/


---

Sempre preferir:

Server Actions

React Cache

Streaming

Suspense

Lazy Loading