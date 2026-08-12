# Estrutura Web

- `app/`: entradas do App Router e Route Handlers do Next.js.
- `components/`: componentes compartilhados entre features.
- `features/`: componentes, páginas e regras agrupados por domínio.
- `hooks/`: hooks compartilhados de acesso à aplicação.
- `layouts/`: composição de providers e layouts reutilizáveis.
- `pages/`: documentação da convenção de páginas; veja o README da pasta.
- `routes/`: caminhos e constantes de navegação.
- `services/`: clientes HTTP e integrações externas.
- `stores/`: estado global da aplicação.
- `styles/`: estilos globais e tokens CSS.
- `types/`: contratos compartilhados.

Os arquivos em `app/` devem permanecer mínimos e delegar a renderização para
uma página em `features/*/pages`.
