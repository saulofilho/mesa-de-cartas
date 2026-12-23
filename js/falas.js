// O que cada um grita. Caixa alta, curto: tem de caber no balão.
const F = {
  jacare: {
    pede: { 3: ['TRUCO, LADRÃO!', 'TRUCO, MANÉ!', 'TRUCO NELES!'], 6: ['SEIS, PATO!', 'SEIS!'], 9: ['NOVE!'], 12: ['DOZE!'] },
    aceita: ['DESCE!', 'CAI DENTRO!', 'PAGO PRA VER!'], corre: ['FUI.', 'ESSA NÃO.'], zap: ['OLHA O ZAP!', 'CHORA!'], vaza: ['HE HE', 'MINHA!'], mao: ['HE HE HE', 'FÁCIL.'], perde: ['HUNF.', 'SORTE...'], onze: ['BORA!'], jogo: ['PAGA A CONTA!'], derrota: ['REVANCHE!'],
  },
  coruja: {
    pede: { 3: ['TRUCO.', 'TRUCO, QUERIDO.'], 6: ['SEIS.'], 9: ['NOVE.'], 12: ['DOZE.'] },
    aceita: ['PODE VIR.', 'ACEITO.'], corre: ['NÃO VALE.', 'PASSO.'], zap: ['ZAP.'], vaza: ['HUM.', 'EU SABIA.'], mao: ['COMO PREVISTO.', 'UH-UH!'], perde: ['CURIOSO.', 'ANOTADO.'], onze: ['VAMOS.'], jogo: ['ERA ÓBVIO.'], derrota: ['MÉRITO SEU.'],
  },
  caramelo: {
    pede: { 3: ['TRUCO, AU!', 'TRUUUCO!'], 6: ['SEIS, AU!'], 9: ['NOVE, AU!'], 12: ['DOZE, AU!'] },
    aceita: ['AU! DESCE!'], corre: ['CAIM...'], zap: ['AU AU AU!'], vaza: ['AU!', 'PEGUEI!'], mao: ['AUUU!', 'BOA, PARÇA!'], perde: ['CAIM...', 'FOI MAL!'], onze: ['BORA!'], jogo: ['GANHAMO! AU!'], derrota: ['MAIS UMA?'],
  },
  voce: { pede: { 3: ['TRUCO!'], 6: ['SEIS!'], 9: ['NOVE!'], 12: ['DOZE!'] }, aceita: ['DESCE!'], corre: ['CORRO.'], zap: ['ZAP!'], onze: ['BORA!'] },
};
export const CONSELHO = { aceita: ['VAI!', 'PAGA!'], corre: ['CORRE!', 'LARGA!'], pede: ['AUMENTA!'], 'joga-onze': ['BORA!'] };
export function fala(quem, t, rnd, vale) { let l = F[quem]?.[t]; if (vale) l = l?.[vale]; return l ? l[Math.floor(rnd() * l.length)] : null; }
