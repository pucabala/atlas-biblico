export const EDITORIAL_CATEGORIES = {
  textual: {
    id: 'textual',
    label: 'Confirmação textual',
    description: 'O marco é reportado explicitamente no texto bíblico citado.'
  },
  tradition: {
    id: 'tradition',
    label: 'Tradição histórica',
    description: 'A informação depende de tradição ou fonte extra-bíblica pós-bíblica.'
  },
  reconstruction: {
    id: 'reconstruction',
    label: 'Reconstrução editorial',
    description: 'Data, deslocamento ou localização é aproximado ou usa evidência indireta.'
  }
};

export function classifyEventContent(event) {
  if (!event) return EDITORIAL_CATEGORIES.reconstruction;
  if (event.source === 'tradition') return EDITORIAL_CATEGORIES.tradition;
  if (event.approx === true || event.dashed === true) {
    return EDITORIAL_CATEGORIES.reconstruction;
  }
  return EDITORIAL_CATEGORIES.textual;
}

export function getMethodologyText() {
  return 'As datas são aproximações editoriais; não substituem cronologias acadêmicas. Os polos geográficos representam regiões canônicas e os sublocais são posições ilustrativas definidas para leitura do mapa. Pergaminhos, referências extra-bíblicas e tradições pós-bíblicas não são apresentados como afirmações diretas do texto bíblico.';
}
