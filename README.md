# Manual de Boas-vindas · Cabana Canto da Montanha

Site estático do guia do hóspede da **Cabana Canto da Montanha** (Moeda, Minas Gerais, Serra da Moeda). É a versão digital, pensada primeiro para o celular, da prévia do manual de boas-vindas.

Não há backend. O hóspede abre o link, escolhe a seção no menu e lê check-in, Wi-Fi, regras, jacuzzi, lareira, dicas da região, check-out e contatos.

## Onde editar o texto

Todo o conteúdo fica em [`src/content.ts`](src/content.ts). O layout em `src/components/` só desenha esses dados, então o mesmo visual serve para o manual de outro anfitrião: troque o objeto `manual` e mantenha os componentes.

Os campos entre colchetes com fundo amarelo tracejado — senha do Wi-Fi, código do minicofre, WhatsApp, endereço — são **placeholders da prévia**. O site não inventa esses dados. Para publicar o manual de verdade, substitua cada `{ ph: "[...]" }` pelo texto real. Os trechos em itálico cinza (`{ sug: "..." }`) são sugestões editáveis.

## Como rodar

É preciso ter Node.js 20 ou mais recente.

```bash
npm install
npm run dev
```

O guia abre em `http://localhost:5173`.

```bash
npm run build     # gera a pasta dist/
npm run preview   # serve a build localmente
```

## Publicar

Projeto Vite estático. Na Vercel o framework é detectado sozinho: comando `npm run build`, pasta de saída `dist`. Não é preciso `vercel.json`.
