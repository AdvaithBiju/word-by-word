// ---------------------------------------------------------------
// ALL THE PICTURES. Edit these to change the art.
//
// Each row is one line of pixels. One character = one pixel.
// "." means empty. The colour of each character is in PALETTE.
//
//   mirror: true  -> each row is only the LEFT half. The right half
//                    is copied automatically (good for trees, pots).
//   from + swap   -> copy another sprite and change some colours.
// ---------------------------------------------------------------

window.PALETTE = {
  '0': '#1a1c2c', // black / outline
  '1': '#f4f4f4', // white
  '2': '#94b0c2', // light grey-blue
  '3': '#566c86', // grey
  '4': '#333c57', // dark blue-grey
  '5': '#a0663a', // brown
  '6': '#5d3a1a', // dark brown
  '7': '#38b764', // green
  '8': '#257179', // dark green
  '9': '#a7f070', // light green
  'A': '#ffcd75', // yellow
  'B': '#ef7d57', // orange
  'C': '#b13e53', // red
  'D': '#7a3f9a', // purple
  'P': '#4a2466', // dark purple
  'E': '#41a6f6', // blue
  'F': '#73eff7', // light blue
  'S': '#f0b48a', // skin
};

window.SPRITES = {
  crow: { rows: [
    '...........000..',
    '..........00100.',
    '..........000033',
    '....00000000000.',
    '..000000000000..',
    '.0000044000000..',
    '000004444000....',
    '0000.0000000....',
    '......00..0.....',
    '......3...3.....',
    '.....33..33.....',
  ]},

  pine: { mirror: true, rows: [
    '...........8',
    '..........87',
    '.........877',
    '........8777',
    '.......87777',
    '.........877',
    '........8777',
    '.......87777',
    '......877777',
    '.....8777777',
    '........8777',
    '.......87777',
    '......877777',
    '.....8777777',
    '....87777777',
    '...877777777',
    '..8777777777',
    '..8777777777',
    '..........66',
    '..........65',
    '..........65',
    '..........65',
  ]},
  snowPine: { from: 'pine', swap: { '8': '1' } },

  poet: { rows: [
    '....6666....',
    '...666666...',
    '...6SSSS6...',
    '...S0SS0S...',
    '...SSSSSS...',
    '....SCCS....',
    '.....SS.....',
    '..EEEEEEEE..',
    '.EEEEEEEEEE.',
    '.SEEEEEEEES.',
    '.SEEEEEEEES.',
    '..EEEEEEEE..',
    '..44444444..',
    '..444..444..',
    '..444..444..',
    '..444..444..',
    '..000..000..',
  ]},

  rider: { rows: [
    '...0000...',
    '..000000..',
    '...SSSS...',
    '...SSS0...',
    '....SS....',
    '..444444..',
    '.44444444S',
    '..444444..',
    '..444444..',
    '..44..44..',
    '..4....4..',
  ]},

  heart: { mirror: true, rows: [
    '..CCC.',
    '.CCCCC',
    'C1CCCC',
    'CCCCCC',
    '.CCCCC',
    '..CCCC',
    '...CCC',
    '....CC',
    '.....C',
  ]},

  cloud: { mirror: true, rows: [
    '.....111',
    '..111111',
    '.1111111',
    '11111111',
    '22222222',
    '.2222222',
  ]},
  darkCloud: { from: 'cloud', swap: { '1': '3', '2': '4' } },

  sun: { mirror: true, rows: [
    '.....A',
    '.A....',
    '...AAA',
    '..AAAA',
    'A.AAAA',
    '..AAAA',
    '...AAA',
    '.A....',
    '.....A',
  ]},

  moon: { mirror: true, rows: [
    '..11',
    '.111',
    '1121',
    '1111',
    '.111',
    '..11',
  ]},

  fox: { rows: [
    '...........B..B.',
    '...........BBBB.',
    '..........BBB0BB',
    '..........BBBBB0',
    'BB.....BBBB11111',
    'BBB..BBBBBBBB11.',
    '.BBBBBBBBBBBBB..',
    '..1BBBBBBBBBBB..',
    '....BBBBBBBBB...',
    '....B.B....B.B..',
    '....B.B....B.B..',
    '....0.0....0.0..',
  ]},

  grapes: { rows: [
    '....66....',
    '.1DP1DP1D.',
    '.DDPDDPDD.',
    '...1DP1D..',
    '...DDPDD..',
    '....1D....',
    '....DD....',
  ]},

  vine: { rows: [
    '7..77...7..77...7..77...7..77...',
    '66666666666666666666666666666666',
    '..7...77..7...77..7...77..7...77',
  ]},

  post: { rows: Array.from({ length: 46 }, (_, i) => (i === 0 ? '666' : '565')) },

  // The pot is drawn in three layers so we can see the water inside.
  // "i" = inside of the pot.
  pot: { mirror: true, rows: [
    '..55....',
    '...5iiii',
    '...5iiii',
    '..5iiiii',
    '.5iiiiii',
    '5iiiiiii',
    '5iiiiiii',
    '5iiiiiii',
    '5iiiiiii',
    '5iiiiiii',
    '5iiiiiii',
    '5iiiiiii',
    '.5iiiiii',
    '..5iiiii',
    '...55555',
  ]},
  jar:      { from: 'pot', swap: { 'i': '.' } },
  jarBack:  { from: 'pot', swap: { '5': '.', 'i': '6' } },
  jarWater: { from: 'pot', swap: { '5': '.', 'i': 'E' } },

  pebble: { rows: [
    '.33.',
    '3223',
    '.33.',
  ]},
  pile: { rows: [
    '....33......',
    '..3223.33...',
    '.322223223..',
    '32222232223.',
  ]},

  horse: { rows: [
    '..................55....',
    '.................5555...',
    '................55505...',
    '...............6555555..',
    '..............65555555..',
    '.............6555.......',
    '..6..5555555555555......',
    '.66.555555555555555.....',
    '66..555555555555555.....',
    '6...555555555555555.....',
    '....55555555555555......',
    '....55.55......55.55....',
    '....55.55......55.55....',
    '....55.55......55.55....',
    '....00.00......00.00....',
  ]},

  house: { mirror: true, rows: [
    '.......C',
    '......CC',
    '.....CCC',
    '....CCCC',
    '...CCCCC',
    '..CCCCCC',
    '.CCCCCCC',
    '..555555',
    '..5AA555',
    '..5AA555',
    '..555556',
    '..555556',
    '..555556',
  ]},

  lake: { mirror: true, rows: [
    '....22222222222222222222',
    '..2FFFFFFFFFFFFFFFFFFFFF',
    '.2FFFF1FFFFFFFFFFFFFFFFF',
    '..2FFFFFFFFFFFFFFFFFFFFF',
    '....22222222222222222222',
  ]},

  // Used by the app itself
  arrow: { mirror: true, rows: [
    '..000',
    '..0AA',
    '..0AA',
    '000AA',
    '.0AAA',
    '..0AA',
    '...0A',
    '....0',
  ]},
  flake: { rows: ['1'] },
};
