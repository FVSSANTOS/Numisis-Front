---
name: ui-ux
description: Desenvolvimento de interfaces modernas, consistentes, acessíveis e responsivas utilizando Tailwind CSS em aplicações Next.js.
---

# Objetivo

Construir interfaces que sejam:

- intuitivas
- consistentes
- responsivas
- acessíveis
- performáticas
- fáceis de manter

Toda decisão de interface deve priorizar a experiência do usuário.

---

# Tailwind CSS

Utilizar Tailwind CSS como única ferramenta de estilização.

Evitar CSS tradicional, CSS Modules e estilos inline, exceto quando houver necessidade técnica claramente justificada.

Sempre utilizar classes utilitárias do Tailwind.

---

# Organização das classes

Organizar as classes seguindo uma ordem consistente:

1. Layout
2. Flex/Grid
3. Espaçamento
4. Tamanho
5. Bordas
6. Background
7. Tipografia
8. Sombras
9. Transições
10. Estados

Exemplo:

className="
flex
items-center
justify-between
gap-4
p-4
rounded-lg
border
bg-white
text-sm
font-medium
shadow-sm
transition-colors
hover:bg-gray-100
"

---

# Componentização

Nunca repetir grandes conjuntos de classes Tailwind.

Quando houver repetição:

- criar componentes reutilizáveis
- criar variantes
- utilizar utilitários como clsx ou class-variance-authority (cva), quando disponíveis

Evitar copiar e colar blocos de classes.

---

# Responsividade

Sempre desenvolver utilizando Mobile First.

Utilizar breakpoints do Tailwind.

sm:

md:

lg:

xl:

2xl:

Evitar valores fixos quando existirem utilidades responsivas.

---

# Espaçamento

Preferir sempre a escala padrão do Tailwind.

Exemplo:

p-2

p-4

gap-4

space-y-6

Evitar:

padding: 13px

margin: 17px

width: 327px

Sempre utilizar a escala do Tailwind.

---

# Cores

Utilizar exclusivamente as cores definidas pelo Design System.

Nunca utilizar cores aleatórias.

Sempre utilizar tokens como:

bg-primary

text-primary

bg-background

text-muted

border-border

Caso o projeto ainda não possua tokens, sugerir sua criação.

---

# Tipografia

Utilizar hierarquia consistente.

Evitar:

font-size arbitrário

font-weight inconsistente

Sempre utilizar:

text-xs

text-sm

text-base

text-lg

text-xl

font-medium

font-semibold

font-bold

---

# Layout

Priorizar:

Flexbox

Grid

Container

Gap

Space

Minimamente utilizar margens para alinhamento.

Preferir gap.

---

# Componentes

Todos os componentes devem possuir:

hover

focus

disabled

loading

erro

estado vazio

feedback visual

---

# Formulários

Todos os formulários devem possuir:

labels

mensagens de erro

validação

estado de loading

feedback de sucesso

placeholder apenas como auxílio.

Nunca substituir labels por placeholders.

---

# Botões

Todo botão deve indicar claramente seu propósito.

Sempre possuir:

hover

focus

disabled

loading

Nunca utilizar apenas mudança de cor para indicar estado.

---

# Inputs

Utilizar componentes reutilizáveis.

Nunca repetir estrutura de input.

Todo input deve possuir:

label

mensagem de erro

descrição quando necessário

ícone apenas quando agregar valor.

---

# Cards

Os cards devem possuir:

espaçamento consistente

hierarquia visual

sombra discreta

bordas suaves

boa legibilidade

---

# Tabelas

Sempre prever:

estado vazio

loading

erro

ordenação

paginação quando necessário

responsividade

---

# Modais

Evitar excesso de modais.

Todo modal deve:

fechar por ESC

fechar por clique externo quando apropriado

manter foco

possuir botão cancelar

possuir botão confirmar

---

# Feedback

Toda ação deve fornecer retorno.

Exemplos:

Toast

Alert

Skeleton

Loading

Progress

Empty State

---

# Ícones

Utilizar preferencialmente Lucide React.

Nunca utilizar emojis como ícones da interface.

---

# Animações

Utilizar animações discretas.

Preferir:

transition

duration

ease

animate-spin

animate-pulse

Evitar animações excessivas.

---

# Acessibilidade

Sempre utilizar:

HTML semântico

aria-label

focus visível

contraste adequado

navegação por teclado

Nunca depender exclusivamente de cor para transmitir informação.

---

# Performance

Evitar:

DOM excessivamente profundo

componentes gigantes

classes duplicadas

renderizações desnecessárias

---

# Checklist

Antes de finalizar qualquer tela verificar:

☐ Layout consistente

☐ Responsividade

☐ Classes Tailwind organizadas

☐ Componentes reutilizáveis

☐ Boa hierarquia visual

☐ Estados de loading

☐ Estado vazio

☐ Tratamento de erro

☐ Hover

☐ Focus

☐ Disabled

☐ Acessibilidade

☐ Performance

☐ Sem classes duplicadas

☐ Código legível