# BreakVerso

Inglês e espanhol na prática para b-boys e b-girls: cenas de cypher, batalha e workshop, glossário do breaking, pronúncia, revisão espaçada, kit de networking, agenda de eventos internacionais, mural de parceiros e sala ao vivo para conversar com breakers do mundo todo. Interface em português, inglês e espanhol.

- **Site:** https://wagnernascimenttoo.github.io/breakverso/
- **Rodar no Windows:** dois cliques em `Abrir-BreakVerso.cmd` (precisa de Python 3). Veja `LEIA-ME.txt`.
- **Conteúdo editável:** `dist/dados.js` (cenas, glossário, frases) e `dist/i18n.js` (textos em inglês).
- **Mural (Supabase):** rode no SQL Editor, nesta ordem: `supabase/mural-supabase.sql`, `supabase/mural-editar.sql` e `supabase/seguranca.sql`.
- Todo push na branch `main` publica o site automaticamente (GitHub Actions → Pages).

Chamadas ao vivo com [PeerJS](https://peerjs.com) (MIT).
