---
name: frontend-architecture
description: Define a arquitetura da aplicação.
---

Arquitetura

UI

↓

Feature

↓

Hooks

↓

Services

↓

API

↓

Backend

---

Componentes

Nunca chamar API diretamente.

Sempre utilizar:

services/

---

Nunca colocar:

fetch

axios

tratamento de erro

dentro de componentes.

---

Toda regra de negócio deve ficar fora da interface.