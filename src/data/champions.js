/**
 * Curated LCS/LCK Pro-Meta Champion Dataset (45 champions across all 5 roles).
 * Includes role flexibility, damage split, 5-axis comp ratings, power spike curves,
 * pro priority, and matchup/synergy tags for explainable Fearless Draft scoring.
 */

export const ROLES = ['TOP', 'JGL', 'MID', 'BOT', 'SUP'];

export const CHAMPIONS = [
  // TOP (9)
  { id: 'ksante', name: "K'Sante", roles: ['TOP'], cls: 'Tank', tier: 'S+', dmg: [75, 5, 20], axes: [78, 25, 86, 62, 84], curve: [60, 84, 86], tags: ['frontline', 'peel', 'skirmish'], counters: ['renata', 'jhin', 'rumble'], synergies: ['azir', 'ori', 'jinx'] },
  { id: 'rumble', name: 'Rumble', roles: ['TOP'], cls: 'AP Fighter', tier: 'S+', dmg: [10, 90, 0], axes: [72, 74, 94, 88, 72], curve: [88, 92, 72], tags: ['ap', 'teamfight', 'early', 'zone'], counters: ['ksante', 'ornn', 'gnar'], synergies: ['jarvan', 'vi', 'sejuani', 'rell'] },
  { id: 'gnar', name: 'Gnar', roles: ['TOP'], cls: 'Fighter', tier: 'S', dmg: [88, 12, 0], axes: [82, 58, 86, 70, 80], curve: [68, 86, 82], tags: ['engage', 'split', 'teamfight'], counters: ['renekton', 'ornn', 'sion'], synergies: ['ori', 'azir', 'varus'] },
  { id: 'renekton', name: 'Renekton', roles: ['TOP'], cls: 'Bruiser', tier: 'A', dmg: [92, 8, 0], axes: [74, 20, 68, 94, 52], curve: [94, 78, 50], tags: ['early', 'dive', 'skirmish'], counters: ['jax', 'yone', 'aatrox'], synergies: ['nidalee', 'taliyah', 'sejuani'] },
  { id: 'jax', name: 'Jax', roles: ['TOP'], cls: 'Skirmisher', tier: 'S', dmg: [65, 35, 0], axes: [68, 20, 74, 64, 94], curve: [62, 82, 95], tags: ['split', 'scaling', 'dive'], counters: ['camille', 'gnar', 'aatrox'], synergies: ['ori', 'lulu', 'sejuani'] },
  { id: 'ornn', name: 'Ornn', roles: ['TOP'], cls: 'Tank', tier: 'A', dmg: [40, 60, 0], axes: [94, 30, 92, 54, 92], curve: [54, 82, 94], tags: ['engage', 'frontline', 'scaling'], counters: ['jayce', 'renekton'], synergies: ['jinx', 'azir', 'varus', 'aphelios'] },
  { id: 'aatrox', name: 'Aatrox', roles: ['TOP'], cls: 'Bruiser', tier: 'A', dmg: [95, 5, 0], axes: [66, 42, 84, 76, 72], curve: [76, 88, 70], tags: ['skirmish', 'frontline', 'teamfight'], counters: ['ornn', 'sion', 'ksante'], synergies: ['sejuani', 'vi', 'ori'] },
  { id: 'jayce', name: 'Jayce', roles: ['TOP', 'MID'], cls: 'Artillery', tier: 'A', dmg: [92, 8, 0], axes: [28, 96, 62, 88, 66], curve: [88, 86, 64], tags: ['poke', 'early', 'split'], counters: ['rumble', 'renekton'], synergies: ['nidalee', 'varus', 'ezreal', 'maokai'] },
  { id: 'camille', name: 'Camille', roles: ['TOP'], cls: 'Diver', tier: 'A', dmg: [68, 4, 28], axes: [84, 22, 72, 62, 90], curve: [62, 84, 92], tags: ['pick', 'dive', 'split', 'scaling'], counters: ['gnar', 'jayce', 'jinx'], synergies: ['galio', 'taliyah', 'vi'] },

  // JGL (9)
  { id: 'vi', name: 'Vi', roles: ['JGL'], cls: 'Diver', tier: 'S+', dmg: [96, 4, 0], axes: [96, 18, 82, 80, 68], curve: [80, 88, 68], tags: ['engage', 'pick', 'dive'], counters: ['kalista', 'jinx', 'ahri'], synergies: ['ahri', 'taliyah', 'ori', 'rumble'] },
  { id: 'sejuani', name: 'Sejuani', roles: ['JGL'], cls: 'Tank', tier: 'S', dmg: [35, 65, 0], axes: [92, 22, 88, 70, 76], curve: [70, 86, 76], tags: ['engage', 'frontline', 'peel'], counters: ['vi', 'lee'], synergies: ['yone', 'renekton', 'jax', 'sylas'] },
  { id: 'maokai', name: 'Maokai', roles: ['JGL', 'SUP'], cls: 'Tank', tier: 'S+', dmg: [15, 85, 0], axes: [90, 52, 92, 68, 82], curve: [68, 88, 82], tags: ['engage', 'zone', 'frontline', 'ap'], counters: ['nidalee', 'lee'], synergies: ['jayce', 'varus', 'corki', 'rumble'] },
  { id: 'viego', name: 'Viego', roles: ['JGL'], cls: 'Skirmisher', tier: 'S', dmg: [90, 10, 0], axes: [60, 20, 84, 74, 86], curve: [74, 86, 86], tags: ['skirmish', 'reset', 'scaling'], counters: ['maokai', 'sejuani'], synergies: ['nautilus', 'lissandra', 'ahri', 'rell'] },
  { id: 'nidalee', name: 'Nidalee', roles: ['JGL'], cls: 'AP Assassin', tier: 'A', dmg: [18, 82, 0], axes: [26, 92, 54, 96, 54], curve: [96, 78, 52], tags: ['ap', 'early', 'poke', 'tempo'], counters: ['viego', 'sejuani'], synergies: ['renekton', 'jayce', 'taliyah', 'caitlyn'] },
  { id: 'jarvan', name: 'Jarvan IV', roles: ['JGL'], cls: 'Diver', tier: 'A', dmg: [90, 10, 0], axes: [94, 24, 84, 86, 62], curve: [86, 84, 62], tags: ['engage', 'early', 'dive'], counters: ['jinx', 'varus', 'aphelios'], synergies: ['rumble', 'ori', 'galio', 'kaisa'] },
  { id: 'xin', name: 'Xin Zhao', roles: ['JGL'], cls: 'Fighter', tier: 'S', dmg: [92, 8, 0], axes: [84, 18, 78, 92, 60], curve: [92, 84, 60], tags: ['early', 'skirmish', 'dive'], counters: ['nidalee', 'viego', 'lee'], synergies: ['ori', 'ahri', 'kaisa', 'rakan'] },
  { id: 'lee', name: 'Lee Sin', roles: ['JGL'], cls: 'Fighter', tier: 'A', dmg: [90, 10, 0], axes: [78, 30, 70, 94, 54], curve: [94, 80, 52], tags: ['early', 'pick', 'tempo'], counters: ['viego', 'maokai'], synergies: ['ahri', 'leblanc', 'kaisa'] },
  { id: 'zyra', name: 'Zyra', roles: ['JGL'], cls: 'AP Control', tier: 'A', dmg: [6, 94, 0], axes: [54, 84, 86, 84, 74], curve: [84, 88, 74], tags: ['ap', 'zone', 'poke', 'tempo'], counters: ['sejuani', 'maokai'], synergies: ['varus', 'jhin', 'ashe', 'ksante'] },

  // MID (9)
  { id: 'azir', name: 'Azir', roles: ['MID'], cls: 'Control Mage', tier: 'S+', dmg: [8, 92, 0], axes: [74, 72, 94, 62, 96], curve: [62, 86, 96], tags: ['ap', 'scaling', 'teamfight', 'zone'], counters: ['ori', 'taliyah', 'galio'], synergies: ['ksante', 'ornn', 'sejuani', 'rell'] },
  { id: 'ori', name: 'Orianna', roles: ['MID'], cls: 'Control Mage', tier: 'S+', dmg: [8, 92, 0], axes: [68, 76, 94, 74, 88], curve: [74, 90, 88], tags: ['ap', 'teamfight', 'zone', 'peel'], counters: ['sylas', 'ahri'], synergies: ['vi', 'jarvan', 'xin', 'gnar', 'rell'] },
  { id: 'taliyah', name: 'Taliyah', roles: ['MID', 'JGL'], cls: 'Control Mage', tier: 'S', dmg: [6, 94, 0], axes: [66, 74, 84, 80, 82], curve: [80, 88, 82], tags: ['ap', 'zone', 'pick', 'anti-dash'], counters: ['vi', 'sylas', 'kaisa', 'rakan'], synergies: ['renekton', 'vi', 'nautilus', 'camille'] },
  { id: 'ahri', name: 'Ahri', roles: ['MID'], cls: 'Mage Assassin', tier: 'S', dmg: [8, 78, 14], axes: [76, 62, 78, 82, 74], curve: [82, 88, 74], tags: ['ap', 'pick', 'skirmish', 'tempo'], counters: ['ori', 'corki'], synergies: ['vi', 'xin', 'lee', 'viego'] },
  { id: 'corki', name: 'Corki', roles: ['MID', 'BOT'], cls: 'Marksman', tier: 'S', dmg: [82, 18, 0], axes: [30, 86, 78, 80, 84], curve: [80, 88, 84], tags: ['poke', 'scaling', 'early'], counters: ['azir', 'sylas'], synergies: ['maokai', 'rumble', 'zyra', 'sejuani'] },
  { id: 'yone', name: 'Yone', roles: ['MID', 'TOP'], cls: 'Skirmisher', tier: 'S', dmg: [62, 30, 8], axes: [84, 24, 90, 62, 92], curve: [62, 86, 94], tags: ['engage', 'scaling', 'skirmish', 'teamfight'], counters: ['azir', 'corki', 'jhin'], synergies: ['sejuani', 'maokai', 'rell', 'zyra'] },
  { id: 'sylas', name: 'Sylas', roles: ['MID'], cls: 'AP Bruiser', tier: 'A', dmg: [10, 90, 0], axes: [78, 30, 84, 72, 82], curve: [72, 88, 82], tags: ['ap', 'skirmish', 'dive'], counters: ['gnar', 'maokai', 'alistar', 'rakan'], synergies: ['sejuani', 'vi', 'xin'] },
  { id: 'galio', name: 'Galio', roles: ['MID', 'SUP'], cls: 'Warden', tier: 'A', dmg: [12, 88, 0], axes: [90, 38, 90, 74, 78], curve: [74, 88, 78], tags: ['ap', 'engage', 'peel', 'anti-ap'], counters: ['rumble', 'ahri', 'leblanc'], synergies: ['camille', 'jarvan', 'vi', 'kaisa'] },
  { id: 'leblanc', name: 'LeBlanc', roles: ['MID'], cls: 'AP Assassin', tier: 'A', dmg: [12, 88, 0], axes: [58, 72, 62, 92, 64], curve: [92, 86, 62], tags: ['ap', 'pick', 'early', 'tempo'], counters: ['azir', 'jinx', 'varus'], synergies: ['lee', 'vi', 'maokai'] },

  // BOT (9)
  { id: 'varus', name: 'Varus', roles: ['BOT'], cls: 'Marksman', tier: 'S+', dmg: [72, 28, 0], axes: [70, 88, 82, 88, 76], curve: [88, 86, 76], tags: ['poke', 'early', 'pick'], counters: ['kalista', 'caitlyn'], synergies: ['ashe', 'renata', 'maokai', 'jayce', 'tahm'] },
  { id: 'kalista', name: 'Kalista', roles: ['BOT'], cls: 'Marksman', tier: 'S+', dmg: [94, 6, 0], axes: [76, 30, 76, 96, 56], curve: [96, 82, 56], tags: ['early', 'tempo', 'objective'], counters: ['ezreal', 'jinx'], synergies: ['renata', 'nautilus', 'rell', 'alistar'] },
  { id: 'kaisa', name: "Kai'Sa", roles: ['BOT'], cls: 'Marksman', tier: 'S', dmg: [64, 36, 0], axes: [66, 58, 84, 66, 92], curve: [66, 86, 92], tags: ['dive', 'scaling', 'skirmish'], counters: ['jhin', 'ashe'], synergies: ['nautilus', 'rell', 'rakan', 'vi', 'galio'] },
  { id: 'ezreal', name: 'Ezreal', roles: ['BOT'], cls: 'Marksman', tier: 'S', dmg: [74, 26, 0], axes: [24, 92, 74, 78, 82], curve: [78, 92, 80], tags: ['poke', 'safe', 'skirmish'], counters: ['nautilus', 'vi', 'jarvan'], synergies: ['karma', 'braum', 'jayce', 'leona'] },
  { id: 'jinx', name: 'Jinx', roles: ['BOT'], cls: 'Hypercarry', tier: 'S', dmg: [95, 5, 0], axes: [28, 66, 94, 54, 98], curve: [54, 80, 98], tags: ['scaling', 'teamfight', 'reset'], counters: ['ezreal', 'jhin'], synergies: ['tahm', 'lulu', 'braum', 'ornn', 'ksante'] },
  { id: 'jhin', name: 'Jhin', roles: ['BOT'], cls: 'Utility ADC', tier: 'A', dmg: [94, 6, 0], axes: [68, 78, 76, 82, 74], curve: [82, 86, 74], tags: ['pick', 'poke', 'tempo'], counters: ['varus', 'ashe'], synergies: ['nautilus', 'zyra', 'leona', 'karma'] },
  { id: 'ashe', name: 'Ashe', roles: ['BOT', 'SUP'], cls: 'Utility ADC', tier: 'S', dmg: [88, 12, 0], axes: [88, 68, 80, 86, 74], curve: [86, 84, 74], tags: ['engage', 'pick', 'early'], counters: ['kaisa', 'viego'], synergies: ['braum', 'zyra', 'renata', 'varus'] },
  { id: 'caitlyn', name: 'Caitlyn', roles: ['BOT'], cls: 'Siege ADC', tier: 'A', dmg: [96, 4, 0], axes: [30, 90, 74, 92, 84], curve: [92, 72, 86], tags: ['early', 'poke', 'zone'], counters: ['kaisa', 'jinx'], synergies: ['lux', 'karma', 'nidalee', 'nautilus'] },
  { id: 'aphelios', name: 'Aphelios', roles: ['BOT'], cls: 'Hypercarry', tier: 'A', dmg: [94, 6, 0], axes: [46, 56, 94, 56, 96], curve: [56, 82, 96], tags: ['scaling', 'teamfight', 'zone'], counters: ['kalista', 'ezreal'], synergies: ['lulu', 'tahm', 'braum', 'ornn'] },

  // SUP (9)
  { id: 'rell', name: 'Rell', roles: ['SUP'], cls: 'Engage Tank', tier: 'S+', dmg: [18, 82, 0], axes: [98, 14, 96, 76, 80], curve: [76, 90, 80], tags: ['engage', 'frontline', 'teamfight'], counters: ['tahm', 'lulu', 'karma'], synergies: ['rumble', 'ori', 'azir', 'kaisa', 'kalista'] },
  { id: 'nautilus', name: 'Nautilus', roles: ['SUP'], cls: 'Engage Tank', tier: 'S+', dmg: [18, 82, 0], axes: [96, 18, 84, 88, 68], curve: [88, 86, 68], tags: ['engage', 'pick', 'early'], counters: ['karma', 'lulu', 'jinx'], synergies: ['kaisa', 'kalista', 'jhin', 'taliyah'] },
  { id: 'rakan', name: 'Rakan', roles: ['SUP'], cls: 'Playmaker', tier: 'S', dmg: [14, 86, 0], axes: [92, 24, 90, 74, 84], curve: [74, 88, 84], tags: ['engage', 'peel', 'teamfight'], counters: ['jhin', 'varus'], synergies: ['kaisa', 'xin', 'ori', 'azir'] },
  { id: 'renata', name: 'Renata Glasc', roles: ['SUP'], cls: 'Anti-Engage', tier: 'S', dmg: [15, 85, 0], axes: [54, 48, 92, 76, 86], curve: [76, 86, 88], tags: ['peel', 'anti-dive', 'teamfight'], counters: ['vi', 'xin', 'viego', 'rell'], synergies: ['kalista', 'varus', 'ashe'] },
  { id: 'braum', name: 'Braum', roles: ['SUP'], cls: 'Warden', tier: 'S', dmg: [16, 84, 0], axes: [66, 20, 86, 74, 82], curve: [74, 86, 82], tags: ['peel', 'frontline', 'anti-dive'], counters: ['nautilus', 'ornn', 'rumble', 'ezreal'], synergies: ['ashe', 'jinx', 'ezreal', 'aphelios'] },
  { id: 'alistar', name: 'Alistar', roles: ['SUP'], cls: 'Engage Tank', tier: 'A', dmg: [14, 86, 0], axes: [94, 12, 90, 72, 82], curve: [72, 88, 82], tags: ['engage', 'frontline', 'peel'], counters: ['nautilus', 'rell', 'leona'], synergies: ['kalista', 'ori', 'kaisa', 'azir'] },
  { id: 'leona', name: 'Leona', roles: ['SUP'], cls: 'Engage Tank', tier: 'A', dmg: [18, 82, 0], axes: [96, 12, 86, 86, 72], curve: [86, 86, 72], tags: ['engage', 'pick', 'frontline'], counters: ['karma', 'jhin', 'varus'], synergies: ['ezreal', 'jhin', 'kaisa', 'rumble'] },
  { id: 'tahm', name: 'Tahm Kench', roles: ['SUP'], cls: 'Warden', tier: 'A', dmg: [14, 86, 0], axes: [56, 30, 82, 68, 88], curve: [68, 84, 88], tags: ['peel', 'frontline', 'scaling'], counters: ['vi', 'nautilus', 'camille'], synergies: ['jinx', 'varus', 'aphelios'] },
  { id: 'karma', name: 'Karma', roles: ['SUP', 'MID'], cls: 'Enchanter', tier: 'A', dmg: [10, 90, 0], axes: [36, 88, 76, 92, 68], curve: [92, 82, 66], tags: ['poke', 'early', 'peel'], counters: ['braum', 'tahm'], synergies: ['ezreal', 'caitlyn', 'jhin', 'varus'] }
];

export const CHAMP_BY_ID = Object.fromEntries(CHAMPIONS.map((c) => [c.id, c]));

export const DDRAGON_VERSION = '16.24.1';

const DDRAGON_KEYS = {
  ksante: 'KSante',
  rumble: 'Rumble',
  gnar: 'Gnar',
  renekton: 'Renekton',
  jax: 'Jax',
  ornn: 'Ornn',
  aatrox: 'Aatrox',
  jayce: 'Jayce',
  camille: 'Camille',
  vi: 'Vi',
  sejuani: 'Sejuani',
  maokai: 'Maokai',
  viego: 'Viego',
  nidalee: 'Nidalee',
  jarvan: 'JarvanIV',
  xin: 'XinZhao',
  lee: 'LeeSin',
  zyra: 'Zyra',
  azir: 'Azir',
  ori: 'Orianna',
  taliyah: 'Taliyah',
  ahri: 'Ahri',
  corki: 'Corki',
  yone: 'Yone',
  sylas: 'Sylas',
  galio: 'Galio',
  leblanc: 'Leblanc',
  varus: 'Varus',
  kalista: 'Kalista',
  kaisa: 'Kaisa',
  ezreal: 'Ezreal',
  jinx: 'Jinx',
  jhin: 'Jhin',
  ashe: 'Ashe',
  caitlyn: 'Caitlyn',
  aphelios: 'Aphelios',
  rell: 'Rell',
  nautilus: 'Nautilus',
  rakan: 'Rakan',
  renata: 'Renata',
  braum: 'Braum',
  alistar: 'Alistar',
  leona: 'Leona',
  tahm: 'TahmKench',
  karma: 'Karma'
};

export function getChampIconUrl(id) {
  const key = DDRAGON_KEYS[id];
  if (!key) return '';
  return `https://ddragon.leagueoflegends.com/cdn/${DDRAGON_VERSION}/img/champion/${key}.png`;
}
