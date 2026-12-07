---
name: music-school-domain
description: Conhecimento do domínio da aplicação para um sistema de gestão de escola de música. O backend já está implementado e define toda a regra de negócio. O frontend deve refletir fielmente essa estrutura.
---

# Objetivo

Construir interfaces consistentes com o domínio da aplicação.

O backend é a fonte da verdade.

Nunca inventar:

- entidades
- relacionamentos
- atributos
- regras de negócio

Caso alguma informação esteja ausente, solicitar esclarecimento ao invés de assumir comportamentos.

---

# Arquitetura

A aplicação segue uma arquitetura Frontend + Backend.

Frontend

↓

Services

↓

API REST

↓

Backend (Spring Boot)

↓

Banco de Dados

Toda regra de negócio pertence ao backend.

O frontend deve apenas:

- apresentar dados
- coletar informações do usuário
- validar entradas básicas
- controlar estados da interface
- consumir a API

Nunca mover regras de negócio para o frontend.

---

# Domínio

A aplicação é um sistema de gestão para uma escola de música.

As principais funcionalidades envolvem:

- cadastro de alunos
- cadastro de professores
- cadastro de cursos
- cadastro de disciplinas
- gerenciamento de turmas
- matrículas
- histórico acadêmico
- autenticação
- controle de usuários
- perfis de acesso

---

# Modelo de Dados

## Usuário

Representa o acesso ao sistema.

Campos:

- id
- login
- senha
- role

Perfis disponíveis:

ADMIN

PROFESSOR

ALUNO

Toda autenticação é baseada em Usuário.

Pessoa possui exatamente um Usuário.

---

## Pessoa

Classe base do domínio.

Contém:

- nome
- idade
- cpf
- dataCadastro
- dataNascimento
- endereço
- usuário
- telefones

Aluno e Professor herdam de Pessoa.

Toda tela relacionada a Aluno ou Professor deve considerar os dados herdados de Pessoa.

---

## Endereço

Relacionamento 1:1 com Pessoa.

Campos:

- rua
- número
- bairro
- cidade
- cep
- complemento

Sempre apresentar os campos de endereço agrupados.

---

## Telefone

Relacionamento 1:N com Pessoa.

Uma pessoa pode possuir vários telefones.

A interface deve permitir:

- adicionar
- editar
- remover

telefones dinamicamente.

---

## Aluno

Especialização de Pessoa.

Campos específicos:

- nomeMae
- nomePai
- condicaoEspecial
- alergia

Relacionamentos:

- matrículas
- histórico escolar

---

## Professor

Especialização de Pessoa.

Campos:

- cargaHoraria
- dados bancários
- turmas

---

## Dados Bancários

Relacionamento 1:1 com Professor.

Campos:

- banco
- agência
- conta
- pix

Sempre apresentar agrupados em uma seção específica.

---

## Curso

Campos:

- nome
- descrição

Relacionamento:

Curso

↓

CursoDisciplina

↓

Disciplina

---

## Disciplina

Campos:

- nome
- descrição

Pode estar vinculada a vários cursos.

---

## CursoDisciplina

Tabela de relacionamento entre Curso e Disciplina.

O frontend normalmente não deve permitir edição direta dessa entidade.

Ela representa apenas o vínculo.

---

## Turma

Campos:

- ano
- semestre
- sala
- horárioInicial
- horárioFinal

Relacionamentos:

Professor

Disciplina

Histórico

---

## Matrícula

Relaciona:

Aluno

↓

Curso

Campos:

- dataMatricula
- situação

---

## HistóricoDisciplina

Representa o desempenho do aluno em uma turma.

Campos:

- nota1
- nota2
- faltas
- ano
- semestre
- status

Relacionamentos:

Aluno

Turma

---

# Enumerações

## Role

ADMIN

PROFESSOR

ALUNO

Nunca utilizar Strings fixas na interface.

Sempre consumir o enum disponibilizado pela API quando aplicável.

---

## StatusHistórico

APROVADO

REPROVADO

EM_ANDAMENTO

Utilizar badges ou cores para representar visualmente os estados.

---

# Organização das telas

Sempre organizar as funcionalidades por domínio.

Exemplo:

Cadastro de Alunos

Cadastro de Professores

Cursos

Disciplinas

Turmas

Matrículas

Histórico

Usuários

Perfil

---

# Formulários

Os formulários devem seguir exatamente a estrutura das entidades.

Nunca solicitar informações inexistentes.

Nunca omitir informações obrigatórias.

Sempre separar os dados em seções.

Exemplo:

Cadastro de Professor

Dados pessoais

↓

Endereço

↓

Telefones

↓

Dados Bancários

↓

Usuário

---

# Listagens

Toda listagem deve possuir:

pesquisa

ordenação

paginação

estado vazio

loading

tratamento de erro

ações

Visualizar

Editar

Excluir

---

# Navegação

A navegação deve refletir o domínio.

Exemplo:

Cadastros

- Alunos
- Professores
- Cursos
- Disciplinas

Acadêmico

- Turmas
- Matrículas
- Histórico

Administração

- Usuários

---

# Consumo da API

O backend é responsável por:

- validações
- regras de negócio
- persistência
- autenticação
- autorização

O frontend nunca deve duplicar essas regras.

Caso exista divergência entre frontend e backend, considerar sempre o backend como correto.

---

# Estados da Interface

Toda tela deve prever:

loading

erro

vazio

sem permissão

sucesso

---

# Boas práticas

Sempre reutilizar componentes.

Nunca duplicar telas.

Nunca criar tipos diferentes para a mesma entidade.

Centralizar chamadas HTTP em services/.

Centralizar tipos em types/.

Utilizar mappers quando necessário para adaptar DTOs.

Nunca acessar diretamente a API dentro de componentes React.

---

# Decisões obrigatórias

Antes de implementar qualquer funcionalidade, verificar:

✓ Qual entidade do domínio está envolvida?

✓ Quais relacionamentos precisam ser exibidos?

✓ Quais endpoints da API serão utilizados?

✓ O usuário possui permissão para essa ação?

✓ Existe estado de loading?

✓ Existe tratamento de erro?

✓ Existe estado vazio?

✓ Existe feedback de sucesso?

✓ A interface representa corretamente o modelo do backend?