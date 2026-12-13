# BreakVerso

Inglês e espanhol na prática para b-boys e b-girls: cenas de cypher, batalha e workshop, glossário do breaking, pronúncia, revisão espaçada, kit de networking, agenda de eventos internacionais, mural de parceiros e sala ao vivo para conversar com breakers do mundo todo. Interface em português e inglês.

- **Site:** https://wagnernascimenttoo.github.io/breakverso/
- **Rodar no Windows:** dois cliques em `Abrir-BreakVerso.cmd` (precisa de Python 3). Veja `LEIA-ME.txt`.
- **Conteúdo editável:** `dist/dados.js` (cenas, glossário, frases) e `dist/i18n.js` (textos em inglês).
- **Mural (Supabase):** rode `supabase/mural-supabase.sql` e depois `supabase/mural-editar.sql` no SQL Editor.
- Todo push na branch `main` publica o site automaticamente (GitHub Actions → Pages).

Chamadas ao vivo com [PeerJS](https://peerjs.com) (MIT).
