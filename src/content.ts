import type { ManualContent } from "./types";

/**
 * Textos da prévia do manual da Cabana Canto da Montanha.
 * Campos `{ ph: "[...]" }` são dados que o anfitrião ainda vai preencher:
 * o site mostra o colchete, não inventa senha, código ou telefone.
 * Trechos `{ sug: "..." }` são sugestões editáveis.
 */
export const manual: ManualContent = {
  property: {
    badge: "Prévia",
    eyebrow: "Manual de Boas-vindas",
    name: "Cabana",
    subtitle: "Canto da Montanha",
    guide: "Guia do Hóspede",
    location: "Moeda · Minas Gerais · Serra da Moeda",
    tagline: "“Longe de tudo, perto de nós.”",
    scene: "/paisagem.png",
  },
  footer: "Prévia — manual de boas-vindas digital",
  sections: [
    {
      id: "boas-vindas",
      nav: "Boas-vindas",
      kicker: "Sejam bem-vindos",
      title: "Boas-vindas",
      icon: "home",
      blocks: [
        {
          type: "p",
          variant: "lead",
          parts: [
            "Olá! Que bom ter vocês aqui. A Cabana Canto da Montanha é um refúgio romântico cercado pela natureza, com charme rústico e aconchegante e uma vista incrível, pensado para momentos inesquecíveis a dois.",
          ],
        },
        {
          type: "p",
          parts: [
            "Preparamos este guia para que vocês aproveitem cada cantinho sem preocupação: como chegar, como funciona o check-in, o que a cabana oferece, as regras da casa e as nossas dicas da região de Moeda, aos pés da Serra da Moeda.",
          ],
        },
        {
          type: "p",
          parts: [
            "Do lado de fora, o amplo jardim com chafariz, o deck e a lareira externa convidam a desacelerar. Do lado de dentro, a sala de estar com pé-direito duplo e a ampla fachada de vidro abrem a paisagem para as montanhas. Aproveitem o verde, o canto dos pássaros e, claro, a jacuzzi privativa.",
          ],
        },
        {
          type: "signoff",
          parts: ["Com carinho, ", { ph: "[nome do anfitrião]" }],
        },
        {
          type: "note",
          parts: [
            { b: "Sobre esta prévia:" },
            " os campos destacados em amarelo, como ",
            { ph: "[senha do Wi-Fi]" },
            ", são informações que não estão públicas e que o anfitrião preenche. Os trechos em itálico cinza são sugestões editáveis.",
          ],
        },
        {
          type: "toc",
          title: "Neste guia",
          items: [
            { id: "boas-vindas", n: "01", title: "Boas-vindas", page: "p. 2" },
            { id: "essenciais", n: "02", title: "Informações essenciais", page: "p. 3" },
            { id: "check-in", n: "03", title: "Check-in passo a passo", page: "p. 3" },
            { id: "cabana", n: "04", title: "Conhecendo a cabana", page: "p. 4" },
            { id: "regras", n: "05", title: "Regras da casa", page: "p. 5" },
            { id: "checkout", n: "06", title: "Checklist de check-out", page: "p. 5" },
            { id: "regiao", n: "07", title: "Dicas da região", page: "p. 6" },
            { id: "emergencias", n: "08", title: "Emergências e contatos úteis", page: "p. 7" },
            { id: "despedida", n: "09", title: "Até a próxima!", page: "p. 7" },
          ],
        },
      ],
    },
    {
      id: "essenciais",
      nav: "Essenciais",
      number: "02",
      title: "Informações essenciais",
      icon: "clock",
      blocks: [
        {
          type: "cards",
          items: [
            {
              k: "Check-in",
              v: [{ ph: "[horário de check-in]" }],
              d: ["Self check-in, sem precisar esperar ninguém"],
            },
            {
              k: "Check-out",
              v: [{ ph: "[horário de check-out]" }],
              d: ["Veja o checklist na página 5"],
              dHref: "#checkout",
            },
            {
              k: "Wi-Fi",
              v: ["Rede: ", { ph: "[nome da rede]" }],
              d: ["Senha: ", { ph: "[senha do Wi-Fi]" }],
            },
            {
              k: "Contato do anfitrião",
              v: [{ ph: "[WhatsApp do anfitrião]" }],
              d: ["Qualquer dúvida durante a estadia"],
            },
          ],
        },
        {
          type: "facts",
          title: "Endereço e como chegar",
          rows: [
            {
              label: "Endereço:",
              value: [{ ph: "[endereço completo]" }, " · Moeda, MG"],
            },
            {
              label: "Localização no mapa:",
              value: [{ ph: "[link do Google Maps / Waze]" }],
            },
            {
              label: "Ponto de referência:",
              value: [{ ph: "[referência para chegar]" }],
            },
          ],
        },
        {
          type: "tip",
          parts: [
            "A cabana fica em uma região tranquila e cercada pela natureza, perto de Belo Horizonte. O acesso final é por uma curta estrada de cascalho. ",
            {
              sug: "Sugestão: incluir aqui dicas de trajeto, como sair da BR-040 e onde fica a entrada.",
            },
          ],
        },
      ],
    },
    {
      id: "check-in",
      nav: "Check-in",
      number: "03",
      title: "Check-in passo a passo",
      icon: "key",
      blocks: [
        {
          type: "p",
          parts: [
            "A cabana funciona com ",
            { b: "self check-in" },
            " e tem um ",
            { b: "minicofre para chaves" },
            ". Assim vocês entram no seu tempo, sem depender de horário de recepção.",
          ],
        },
        {
          type: "steps",
          items: [
            [
              { b: "Cheguem a partir do horário de check-in" },
              " (",
              { ph: "[horário de check-in]" },
              ") e estacionem no local. O estacionamento é gratuito.",
            ],
            [
              { b: "Localizem o minicofre de chaves:" },
              " ",
              { ph: "[onde fica o minicofre]" },
              ".",
            ],
            [
              { b: "Abram o minicofre com o código" },
              " ",
              { ph: "[código do minicofre]" },
              " e retirem a chave. ",
              { sug: "Sugestão: fechem o cofre depois de pegar a chave." },
            ],
            [
              { b: "Entrem na cabana" },
              " e, se precisarem, deixem a chave ",
              { ph: "[onde deixar a chave durante a estadia]" },
              ".",
            ],
            [
              { b: "Conectem-se ao Wi-Fi" },
              " com os dados da tabela acima e fiquem à vontade: o deck e o jardim estão totalmente à disposição de vocês.",
            ],
          ],
        },
        {
          type: "tip",
          parts: [
            "Se tiverem qualquer dificuldade para entrar, chamem o anfitrião pelo ",
            { ph: "[WhatsApp do anfitrião]" },
            ".",
          ],
        },
      ],
    },
    {
      id: "cabana",
      nav: "A cabana",
      number: "04",
      title: "Conhecendo a cabana",
      icon: "peak",
      blocks: [
        {
          type: "p",
          parts: [
            "A cabana acomoda até 2 hóspedes e tem 1 quarto, 2 camas e 1 banheiro e meio. O quarto fica na parte superior, então é preciso subir escadas.",
          ],
        },
        {
          type: "amenities",
          items: [
            {
              title: "Jacuzzi privativa",
              text: "Para duas pessoas, disponível o ano todo e 24 horas.",
            },
            {
              title: "Lareira externa",
              text: "Para curtir as noites mais frescas ao ar livre.",
            },
            {
              title: "Deck, jardim e rede",
              text: "Área externa com chafariz, móveis de jardim e rede para relaxar.",
            },
            {
              title: "Sala com vista",
              text: "Pé-direito duplo e ampla fachada de vidro com vista para as montanhas.",
            },
            {
              title: "Cozinha completa",
              text: "Fogão, forno, geladeira, freezer, cafeteira, chaleira elétrica, liquidificador, taças de vinho, pratos e utensílios.",
            },
            { title: "Climatização", text: "Ar-condicionado e aquecedor." },
            { title: "TV com Netflix", text: "Smart TV com Netflix e Chromecast." },
            {
              title: "Banheiro",
              text: "Banheira, água quente, secador de cabelo, xampu, condicionador e sabonete.",
            },
          ],
        },
        {
          type: "howto",
          title: "Como usar",
          items: [
            {
              k: "Jacuzzi",
              body: [
                {
                  ph: "[instruções da jacuzzi: como ligar, temperatura, cuidados]",
                },
              ],
              sug: "Sugestão: tomar banho antes de entrar e não usar produtos que façam espuma.",
            },
            {
              k: "Lareira externa",
              body: [{ ph: "[instruções da lareira e se há lenha disponível]" }],
              sug: "Sugestão: nunca deixar o fogo sem supervisão e apagar antes de dormir.",
            },
            {
              k: "Ar-condicionado e aquecedor",
              body: [{ ph: "[onde fica o controle e como usar]" }],
            },
            {
              k: "TV e Chromecast",
              body: [{ ph: "[como ligar a TV / conectar o celular]" }],
            },
            {
              k: "Cozinha",
              body: [
                "Itens básicos disponíveis: panelas, óleo, sal e pimenta. ",
                { ph: "[itens extras, se houver]" },
              ],
            },
            {
              k: "Lixo",
              body: [{ ph: "[onde descartar o lixo / dia da coleta]" }],
            },
          ],
        },
      ],
    },
    {
      id: "regras",
      nav: "Regras",
      number: "05",
      title: "Regras da casa",
      icon: "rules",
      blocks: [
        {
          type: "p",
          parts: [
            "Para que a estadia seja tranquila e a cabana continue linda para os próximos hóspedes, pedimos atenção a estas regras:",
          ],
        },
        {
          type: "rules",
          items: [
            {
              icon: "guests",
              title: "Até 2 hóspedes",
              text: "Capacidade máxima para pernoite.",
            },
            { icon: "no-pets", title: "Não é permitido animais de estimação" },
            {
              icon: "no-smoke",
              title: "Proibido fumar",
              text: "Incluindo vapes e cigarros eletrônicos.",
            },
            {
              icon: "quiet",
              title: "Horário de silêncio",
              text: "Das 21:00 às 07:00.",
            },
            { icon: "no-party", title: "Não são permitidas festas ou eventos" },
            {
              icon: "no-photo",
              title: "Não é permitido fotografia comercial",
              text: "Incluindo filmagens comerciais.",
            },
            { icon: "lock", title: "Tranque as portas no check-out" },
            {
              icon: "no-candle",
              title: "Não acender velas",
              text: "Por ser uma cabana de madeira, a atenção deve ser redobrada. Não acender nem espalhar velas aromáticas ou decorativas.",
            },
          ],
        },
        {
          type: "warn",
          parts: [
            { b: "Segurança:" },
            " a cabana tem extintor de incêndio e kit de primeiros socorros. Há câmeras de segurança na parte externa, que monitoram a frente e o verso da cabana. ",
            { b: "Não há detector de fumaça nem de monóxido de carbono" },
            ", por isso redobrem o cuidado com fogo.",
          ],
        },
      ],
    },
    {
      id: "checkout",
      nav: "Check-out",
      number: "06",
      title: "Checklist de check-out",
      icon: "check",
      blocks: [
        {
          type: "p",
          parts: [
            "Antes de sair, até ",
            { ph: "[horário de check-out]" },
            ", confiram: ",
            { sug: "(itens em itálico são sugestões editáveis)" },
          ],
        },
        {
          type: "checks",
          items: [
            {
              parts: [
                { b: "Deixar as cortinas fechadas" },
                " e as ",
                { b: "vasilhas limpas" },
                " (pedido do anfitrião).",
              ],
            },
            { parts: [{ b: "Tranque as portas" }, " ao sair."] },
            {
              parts: ["Devolver a chave: ", { ph: "[onde devolver a chave]" }, "."],
            },
            {
              suggested: true,
              parts: ["Apagar as luzes e desligar o ar-condicionado e o aquecedor."],
            },
            {
              suggested: true,
              parts: [
                "Conferir se não esqueceram nada, principalmente carregadores e objetos de valor.",
              ],
            },
            {
              suggested: true,
              parts: ["Descartar o lixo em ", { ph: "[local do lixo]" }, "."],
            },
            {
              suggested: true,
              parts: [
                "Avisar o anfitrião pelo ",
                { ph: "[WhatsApp do anfitrião]" },
                " que já saíram.",
              ],
            },
          ],
        },
      ],
    },
    {
      id: "regiao",
      nav: "Região",
      number: "07",
      title: "Dicas da região",
      icon: "pin",
      blocks: [
        {
          type: "p",
          parts: [
            "Moeda é uma cidadezinha do interior aos pés da Serra da Moeda, no Caminho Velho da Estrada Real, conhecida pelo ecoturismo, pelas cachoeiras, trilhas e pelo patrimônio histórico do ciclo do ouro.",
          ],
        },
        {
          type: "table",
          title: "Onde comer",
          headers: ["Lugar", "Endereço", "Funcionamento"],
          rows: [
            {
              cells: [
                [
                  { b: "Restaurante Fogão A Lenha" },
                  { br: true },
                  "Comida caseira mineira no fogão a lenha",
                ],
                ["R. Gonçalo Flaviano Braga, 62, Centro"],
                ["Seg a sáb, 11h às 14h30", { br: true }, "Domingo fechado"],
              ],
            },
            {
              cells: [
                [
                  { b: "Trem – Gastronomia Raiz" },
                  { br: true },
                  "Culinária mineira, perto da estação ferroviária",
                ],
                ["Av. Valdevino Silva, 122"],
                [
                  "Qui e sex, 17h às 0h",
                  { br: true },
                  "Sáb, 11h à 1h · Dom, 11h/12h às 18h",
                ],
              ],
            },
            {
              cells: [
                [
                  { b: "Restaurante Casa da Moeda Velha" },
                  { br: true },
                  "Comida mineira, área externa",
                ],
                [{ ph: "[endereço]" }],
                ["Sex a dom, 11h às 17h"],
              ],
            },
          ],
        },
        {
          type: "table",
          title: "O que fazer",
          headers: ["Atrativo", "Por que ir"],
          rows: [
            {
              cells: [
                [{ b: "Mirante Vale da Moeda" }],
                [
                  "Logo na entrada da estrada que vem da BR-040, com vista panorâmica do vale. Ótimo para ver o pôr do sol.",
                ],
              ],
            },
            {
              cells: [
                [{ b: "Serra da Moeda" }],
                [
                  "Serra de cerca de 1.400 m, ponto de encontro de praticantes de voo livre (parapente e asa-delta).",
                ],
              ],
            },
            {
              cells: [
                [{ b: "Calçadão dos Escravos" }],
                [
                  "Trilha calçada de pedras com mais de 300 anos, que desce do alto da serra até Moeda Velha.",
                ],
              ],
            },
            {
              cells: [
                [{ b: "Ruínas da Casa de Moeda Falsa e Igreja de São Caetano" }],
                [
                  "Em Moeda Velha (distrito de São Caetano): restos da fundição clandestina de moedas fechada em 1731, que deu nome à cidade.",
                ],
              ],
            },
            {
              cells: [
                [{ b: "Cachoeira do Paiolinho" }],
                [
                  "Em Marinho da Serra, com poço profundo para nadar. Fica em propriedade particular (entrada de aprox. R$ 15).",
                ],
              ],
            },
            {
              cells: [
                [{ b: "Cachoeira do Limoeiro" }],
                [
                  "Queda alta e poço bom para nadar, com piscinas naturais nas pedras acima. Acesso com grande desnível.",
                ],
              ],
            },
            {
              cells: [
                [{ b: "Pinturas rupestres do Jardim das Pedras" }],
                [
                  "Sítio arqueológico no vilarejo do Azevedo, com pinturas de 3 a 4 mil anos.",
                ],
              ],
            },
            {
              cells: [
                [{ b: "Estação Ferroviária de Moeda" }],
                [
                  "Inaugurada em 1919, no centro da cidade; hoje abriga a Biblioteca Pública Municipal.",
                ],
              ],
            },
          ],
        },
        {
          type: "table",
          title: "Compras e serviços em Moeda",
          headers: ["Local", "Endereço", "Funcionamento"],
          rows: [
            {
              cells: [
                [{ b: "Supermercado Ville Moeda" }],
                ["Av. do Comércio, 103, Centro"],
                ["Seg a sáb, 7h às 19h · Dom, 8h às 13h"],
              ],
            },
            {
              cells: [
                [{ b: "Drogaria Moeda" }],
                ["R. Juscelino Luiz do Carmo, 16"],
                ["Todos os dias, 8h às 19h"],
              ],
            },
          ],
        },
        {
          type: "p",
          variant: "sug",
          parts: [
            "Horários de funcionamento podem mudar; vale confirmar antes de ir. ",
            { ph: "[dicas pessoais do anfitrião]" },
          ],
        },
      ],
    },
    {
      id: "emergencias",
      nav: "Emergências",
      number: "08",
      title: "Emergências e contatos úteis",
      icon: "alert",
      blocks: [
        {
          type: "emergency",
          items: [
            { tel: "190", number: "190", label: "Polícia Militar" },
            { tel: "192", number: "192", label: "SAMU" },
            { tel: "193", number: "193", label: "Bombeiros" },
          ],
        },
        {
          type: "table",
          headers: ["Contato", "Informações"],
          rows: [
            {
              cells: [[{ b: "Anfitrião" }], [{ ph: "[WhatsApp do anfitrião]" }]],
            },
            {
              cells: [
                [{ b: "Fundação Municipal de Saúde Américo Fernandes da Silva" }],
                [
                  "Av. do Prateado, 224, Moeda · ",
                  { tel: "+553135751260", label: "(31) 3575-1260" },
                  { br: true },
                  "Seg a sex, 7h às 18h",
                ],
              ],
            },
            {
              cells: [
                [{ b: "Drogaria Moeda" }],
                ["R. Juscelino Luiz do Carmo, 16 · todos os dias, 8h às 19h"],
              ],
            },
            {
              cells: [
                [{ b: "Hospital / pronto atendimento mais próximo" }],
                [{ ph: "[hospital mais próximo e telefone]" }],
              ],
            },
          ],
        },
        {
          type: "warn",
          parts: [
            { b: "Em caso de incêndio:" },
            " a cabana é de madeira e não possui detector de fumaça. Saiam do local, liguem para os Bombeiros (",
            { tel: "193", label: "193" },
            ") e avisem o anfitrião. O extintor de incêndio fica em ",
            { ph: "[local do extintor]" },
            ".",
          ],
        },
        {
          type: "tip",
          parts: [
            { b: "Kit de primeiros socorros:" },
            " ",
            { ph: "[onde fica o kit]" },
            ".",
          ],
        },
      ],
    },
    {
      id: "despedida",
      nav: "Despedida",
      number: "09",
      title: "Até a próxima!",
      icon: "heart",
      blocks: [
        {
          type: "p",
          variant: "lead",
          parts: [
            "Esperamos que vocês tenham vivido momentos especiais aqui, entre o verde, o canto dos pássaros e a vista das montanhas.",
          ],
        },
        {
          type: "p",
          parts: [
            "Se gostaram da estadia, uma avaliação no Airbnb ajuda muito a nossa cabana e outros casais a nos encontrarem. Se algo não saiu como esperado, contem pra gente. Será um prazer receber vocês de novo!",
          ],
        },
        {
          type: "signoff",
          parts: ["Com carinho, ", { ph: "[nome do anfitrião]" }],
          extra: [
            "Instagram: ",
            {
              href: "https://www.instagram.com/cabanacantodamontanha/",
              label: "@cabanacantodamontanha",
            },
          ],
        },
      ],
    },
  ],
};
