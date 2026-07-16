export interface NoticiaComprec {
  id: string;
  titulo: string;
  resumoCurto: string;
  imagem: string;
  data: string;
  autor: string;
  tempoLeitura: string;
  conteudo: string[];
  subtitulo?: string;
}

export interface ArtigoBlog {
  id: string;
  titulo: string;
  resumo: string;
  imagem: string;
  autor: string;
  data: string;
  link: string;
  fonte: string;
}

export const noticiasComprec: NoticiaComprec[] = [
  {
    id: 'comprec-1',
    titulo:
      'O que a Diretoria da COMPREC espera do mercado de precatórios para 2026',
    resumoCurto:
      'Uma visão estratégica sobre as novas resoluções do STF e como elas impactam credores e investidores neste ano.',
    imagem:
      'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=800',
    data: '20 de Fevereiro de 2026',
    autor: 'CEO COMPREC',
    tempoLeitura: '4 min de leitura',
    conteudo: [
      'O ano de 2026 marca um ponto de virada crucial para o mercado de ativos judiciais no Brasil.',
      'Com as recentes movimentações no Supremo Tribunal Federal e os ajustes no Orçamento da União, prevemos um cenário de maior previsibilidade para os credores. A fila de pagamentos federais começou a andar em um ritmo mais consistente, o que aquece o mercado secundário.',
      'Na COMPREC, nossa estratégia para este ano é ampliar as operações de antecipação, garantindo taxas ainda mais justas para os nossos clientes. Acreditamos que a transparência e a segurança jurídica serão os diferenciais competitivos.',
      'Muitos credores que aguardavam na fila há anos agora têm a oportunidade de monetizar seus direitos de forma segura. Nosso time de análise técnica foi dobrado para dar vazão à demanda de 2026 com agilidade máxima.',
    ],
    subtitulo: 'A Oportunidade para Credores',
  },
  {
    id: 'comprec-2',
    titulo:
      'Expansão de Parcerias: Como escritórios estão alavancando receitas',
    resumoCurto:
      'Conheça o novo modelo de indicações da COMPREC que está revolucionando a forma como advogados monetizam carteiras travadas.',
    imagem:
      'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&q=80&w=800',
    data: '15 de Fevereiro de 2026',
    autor: 'Diretoria de Parcerias',
    tempoLeitura: '3 min de leitura',
    conteudo: [
      'Escritórios de advocacia em todo o Brasil enfrentam um problema comum: carteiras de clientes repletas de processos ganhos, mas cujos valores estão travados na fila de precatórios.',
      'A COMPREC reformulou seu programa de parcerias para resolver exatamente essa dor. Agora, advogados parceiros podem indicar processos com total sigilo e receber comissionamento rápido assim que a negociação for concluída.',
      'O novo portal do parceiro já está em fase de testes e será liberado para todos os escritórios credenciados até o final deste semestre.',
    ],
  },
  {
    id: 'comprec-3',
    titulo: 'Segurança da Informação: Nossos novos protocolos de análise',
    resumoCurto:
      'Implementamos novas tecnologias de verificação de processos para garantir transações 100% à prova de fraudes.',
    imagem:
      'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&q=80&w=800',
    data: '05 de Fevereiro de 2026',
    autor: 'Equipe Jurídica COMPREC',
    tempoLeitura: '5 min de leitura',
    conteudo: [
      'No mercado de cessão de crédito, a segurança jurídica é o pilar fundamental. Por isso, a COMPREC investiu pesadamente na modernização de seus protocolos de Due Diligence.',
      'Nossa nova esteira de análise cruza dados de tribunais em tempo real, mitigando qualquer risco de penhoras ocultas ou disputas de titularidade que possam prejudicar o cedente ou o investidor.',
      'Com esse novo sistema, reduzimos o tempo médio de avaliação técnica de 7 dias úteis para apenas 48 horas, permitindo que a oferta de compra chegue muito mais rápido ao credor final.',
    ],
  },
];
