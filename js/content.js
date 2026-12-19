// Curriculum content for the reading and spelling app.
// Sequence follows the common systematic synthetic phonics progression used in
// England (Letters and Sounds 2007 phases 2-5, which most DfE-validated SSP
// programmes broadly mirror), then the National Curriculum English Appendix 1
// spelling rules for Year 2 and Years 3-4, and the statutory common exception
// word lists for Year 1, Year 2 and the Years 3-4 word list.
//
// GPC = grapheme-phoneme correspondence. `ph` is a phoneme code used only to
// stop two spellings of the same sound appearing as rival answers.
// `kw` is a keyword whose `pos` (first/middle/last) sound is the target, so the
// app never has to make the speech engine say an isolated phoneme.

export const GPCS = {
  s: { g: 's', ph: 's', kw: 'sun', pos: 'first' },
  a: { g: 'a', ph: 'ae', kw: 'ant', pos: 'first' },
  t: { g: 't', ph: 't', kw: 'tap', pos: 'first' },
  p: { g: 'p', ph: 'p', kw: 'pig', pos: 'first' },
  i: { g: 'i', ph: 'ih', kw: 'insect', pos: 'first' },
  n: { g: 'n', ph: 'n', kw: 'net', pos: 'first' },
  m: { g: 'm', ph: 'm', kw: 'mouse', pos: 'first' },
  d: { g: 'd', ph: 'd', kw: 'dog', pos: 'first' },
  g: { g: 'g', ph: 'g', kw: 'goat', pos: 'first' },
  o: { g: 'o', ph: 'oh_short', kw: 'octopus', pos: 'first' },
  c: { g: 'c', ph: 'k', kw: 'cat', pos: 'first' },
  k: { g: 'k', ph: 'k', kw: 'kite', pos: 'first' },
  ck: { g: 'ck', ph: 'k', kw: 'duck', pos: 'last' },
  e: { g: 'e', ph: 'eh', kw: 'egg', pos: 'first' },
  u: { g: 'u', ph: 'uh', kw: 'umbrella', pos: 'first' },
  r: { g: 'r', ph: 'r', kw: 'rabbit', pos: 'first' },
  h: { g: 'h', ph: 'h', kw: 'hat', pos: 'first' },
  b: { g: 'b', ph: 'b', kw: 'bat', pos: 'first' },
  f: { g: 'f', ph: 'f', kw: 'fish', pos: 'first' },
  ff: { g: 'ff', ph: 'f', kw: 'cliff', pos: 'last' },
  l: { g: 'l', ph: 'l', kw: 'leg', pos: 'first' },
  ll: { g: 'll', ph: 'l', kw: 'bell', pos: 'last' },
  ss: { g: 'ss', ph: 's', kw: 'kiss', pos: 'last' },
  j: { g: 'j', ph: 'dj', kw: 'jam', pos: 'first' },
  v: { g: 'v', ph: 'v', kw: 'van', pos: 'first' },
  w: { g: 'w', ph: 'w', kw: 'web', pos: 'first' },
  x: { g: 'x', ph: 'ks', kw: 'box', pos: 'last' },
  y: { g: 'y', ph: 'y', kw: 'yellow', pos: 'first' },
  z: { g: 'z', ph: 'z', kw: 'zip', pos: 'first' },
  zz: { g: 'zz', ph: 'z', kw: 'buzz', pos: 'last' },
  qu: { g: 'qu', ph: 'kw', kw: 'queen', pos: 'first' },
  ch: { g: 'ch', ph: 'tch', kw: 'chip', pos: 'first' },
  sh: { g: 'sh', ph: 'sh', kw: 'ship', pos: 'first' },
  th: { g: 'th', ph: 'th', kw: 'thumb', pos: 'first' },
  ng: { g: 'ng', ph: 'ng', kw: 'ring', pos: 'last' },
  ai: { g: 'ai', ph: 'ay', kw: 'rain', pos: 'middle' },
  ee: { g: 'ee', ph: 'ee', kw: 'feet', pos: 'middle' },
  igh: { g: 'igh', ph: 'eye', kw: 'night', pos: 'middle' },
  oa: { g: 'oa', ph: 'oh', kw: 'boat', pos: 'middle' },
  oo: { g: 'oo', ph: 'oo_long', kw: 'moon', pos: 'middle' },
  oo2: { g: 'oo', ph: 'oo_short', kw: 'book', pos: 'middle' },
  ar: { g: 'ar', ph: 'ar', kw: 'car', pos: 'last' },
  or: { g: 'or', ph: 'or', kw: 'fork', pos: 'middle' },
  ur: { g: 'ur', ph: 'er', kw: 'fur', pos: 'last' },
  ow: { g: 'ow', ph: 'ow', kw: 'cow', pos: 'last' },
  oi: { g: 'oi', ph: 'oy', kw: 'coin', pos: 'middle' },
  ear: { g: 'ear', ph: 'ear', kw: 'ear', pos: 'first' },
  air: { g: 'air', ph: 'air', kw: 'hair', pos: 'last' },
  ure: { g: 'ure', ph: 'ure', kw: 'cure', pos: 'last' },
  er: { g: 'er', ph: 'schwa', kw: 'hammer', pos: 'last' },
  ay: { g: 'ay', ph: 'ay', kw: 'play', pos: 'last' },
  ou: { g: 'ou', ph: 'ow', kw: 'cloud', pos: 'middle' },
  ie: { g: 'ie', ph: 'eye', kw: 'pie', pos: 'last' },
  ea: { g: 'ea', ph: 'ee', kw: 'sea', pos: 'last' },
  oy: { g: 'oy', ph: 'oy', kw: 'boy', pos: 'last' },
  ir: { g: 'ir', ph: 'er', kw: 'bird', pos: 'middle' },
  ue: { g: 'ue', ph: 'oo_long', kw: 'blue', pos: 'last' },
  aw: { g: 'aw', ph: 'or', kw: 'saw', pos: 'last' },
  wh: { g: 'wh', ph: 'w', kw: 'wheel', pos: 'first' },
  ph: { g: 'ph', ph: 'f', kw: 'phone', pos: 'first' },
  ew: { g: 'ew', ph: 'yoo', kw: 'new', pos: 'last' },
  oe: { g: 'oe', ph: 'oh', kw: 'toe', pos: 'last' },
  au: { g: 'au', ph: 'or', kw: 'August', pos: 'first' },
  ey: { g: 'ey', ph: 'ee', kw: 'donkey', pos: 'last' },
  'a-e': { g: 'a-e', ph: 'ay', kw: 'cake', pos: 'middle' },
  'e-e': { g: 'e-e', ph: 'ee', kw: 'these', pos: 'middle' },
  'i-e': { g: 'i-e', ph: 'eye', kw: 'bike', pos: 'middle' },
  'o-e': { g: 'o-e', ph: 'oh', kw: 'bone', pos: 'middle' },
  'u-e': { g: 'u-e', ph: 'yoo', kw: 'cube', pos: 'middle' },
};

// Common exception words. Brackets mark the "tricky part" (the bit that does not
// follow the phonics taught so far), shown highlighted in look-say-cover-write-check.
const CEW_Y1 = ['th[e]', 'a', 'd[o]', 't[o]', 'tod[a]y', '[o]f', 's[ai]d', 's[ay]s', '[are]', 'w[ere]', 'w[a]s', 'i[s]', 'hi[s]', 'ha[s]', 'I', 'y[ou]', 'y[our]', 'th[ey]', 'b[e]', 'h[e]', 'm[e]', 'sh[e]', 'w[e]', 'n[o]', 'g[o]', 's[o]', 'b[y]', 'm[y]', 'h[ere]', 'th[ere]', 'wh[ere]', 'l[o]v[e]', 'c[o]m[e]', 's[o]m[e]', '[o]ne', '[o]nce', '[a]sk', 'fr[ie]nd', 'sc[h]ool', 'p[u]t', 'p[u]sh', 'p[u]ll', 'f[u]ll', 'h[ou]s[e]', '[our]'];
const CEW_Y2 = ['d[oor]', 'fl[oor]', 'p[oor]', 'beca[u]s[e]', 'f[i]nd', 'k[i]nd', 'm[i]nd', 'beh[i]nd', 'ch[i]ld', 'ch[i]ldren', 'w[i]ld', 'cl[i]m[b]', 'm[o]st', '[o]nly', 'b[o]th', '[o]ld', 'c[o]ld', 'g[o]ld', 'h[o]ld', 't[o]ld', '[e]v[e]ry', '[e]v[e]rybody', '[e]ven', 'gr[ea]t', 'br[ea]k', 'st[ea]k', 'pr[e]tty', 'b[eau]tiful', '[a]fter', 'f[a]st', 'l[a]st', 'p[a]st', 'f[a]ther', 'cl[a]ss', 'gr[a]ss', 'p[a]ss', 'pl[a]nt', 'p[a]th', 'b[a]th', '[h]our', 'm[o]v[e]', 'pr[o]v[e]', 'impr[o]v[e]', 's[u]re', 's[u]gar', '[eye]', 'c[oul]d', 'sh[oul]d', 'w[oul]d', 'wh[o]', 'wh[o]le', '[a]ny', 'm[a]ny', 'cl[o]thes', 'b[u]sy', 'pe[o]ple', 'w[a]ter', 'ag[ai]n', 'ha[l]f', 'm[o]n[ey]', 'Mr', 'Mrs', 'par[e]nts', 'C[h]ristmas'];
const CEW_Y34 = ['accident', 'accidentally', 'actual', 'actually', 'address', 'answer', 'appear', 'arrive', 'believe', 'bicycle', 'breath', 'breathe', 'build', 'business', 'calendar', 'caught', 'centre', 'century', 'certain', 'circle', 'complete', 'consider', 'continue', 'decide', 'describe', 'different', 'difficult', 'disappear', 'early', 'earth', 'eight', 'eighth', 'enough', 'exercise', 'experience', 'experiment', 'extreme', 'famous', 'favourite', 'February', 'forward', 'forwards', 'fruit', 'grammar', 'group', 'guard', 'guide', 'heard', 'heart', 'height', 'history', 'imagine', 'increase', 'important', 'interest', 'island', 'knowledge', 'learn', 'length', 'library', 'material', 'medicine', 'mention', 'minute', 'natural', 'naughty', 'notice', 'occasion', 'occasionally', 'often', 'opposite', 'ordinary', 'particular', 'peculiar', 'perhaps', 'popular', 'position', 'possess', 'possession', 'possible', 'potatoes', 'pressure', 'probably', 'promise', 'purpose', 'quarter', 'question', 'recent', 'regular', 'reign', 'remember', 'sentence', 'separate', 'special', 'straight', 'strange', 'strength', 'suppose', 'surprise', 'therefore', 'though', 'although', 'thought', 'through', 'various', 'weight', 'woman', 'women'];

// American spellings, used when a grown-up picks American English. Item ids keep
// the British word, so progress carries over if the setting is changed.
// cheque has no US equivalent in the same pattern, so it is swapped for boutique.
export const US_SPELLING = { mum: 'mom', centre: 'center', favourite: 'favorite', neighbour: 'neighbor', cheque: 'boutique', grey: 'gray' };

export const CEW_LISTS = { y1: CEW_Y1, y2: CEW_Y2, y34: CEW_Y34 };

// Sentences give context for homophones and for words that are easy to mishear.
export const SENTENCES = {
  hear: 'I can hear the bell.', here: 'Come over here.', there: 'Put it over there.', their: 'They took their coats.', "they're": "They're going to the park.",
  see: 'I can see a bird.', sea: 'We swam in the sea.', one: 'I have one sister.', won: 'Our team won the game.', son: 'He is their son.', sun: 'The sun is hot.',
  to: 'We walk to school.', too: 'I want to come too.', two: 'I have two hands.', be: 'I will be seven.', bee: 'A bee sat on a flower.',
  blue: 'The sky is blue.', blew: 'The wind blew hard.', night: 'Owls hunt at night.', knight: 'The knight rode a horse.', bare: 'He walked in bare feet.', bear: 'A brown bear sleeps in a cave.',
  read: 'I like to read books.', week: 'There are seven days in a week.', weak: 'The kitten was weak.', meet: 'Come and meet my friend.', meat: 'The dog ate the meat.',
  no: 'No, thank you.', know: 'I know the answer.', write: 'Write your name.', right: 'Turn right at the shop.', new: 'I have new shoes.', knew: 'She knew the way home.',
  quiet: 'Be quiet in the library.', quite: 'It is quite cold today.', our: 'This is our house.', hour: 'The film lasts one hour.', peace: 'We want peace.', piece: 'Can I have a piece of cake?',
  main: 'This is the main road.', mane: 'The horse has a long mane.', plain: 'I like plain bread.', plane: 'The plane flew high.', whole: 'He ate the whole pizza.', hole: 'The fox dug a hole.',
  'ice cream': 'I like ice cream.', police: 'The police car went past.', past: 'We walked past the shop.', passed: 'She passed me the ball.',
  not: 'I am not cold.', knot: 'Tie a knot in the rope.', wait: 'Wait for me!', tail: 'The dog wags its tail.', road: 'Look both ways before you cross the road.',
  dear: 'Dear Grandma, thank you for the gift.', fair: 'Take turns, it is fair.', pair: 'I have a pair of socks.', tie: 'Can you tie your shoes?',
  which: 'Which one do you want?', flies: 'A bird flies in the sky.', eight: 'A spider has eight legs.',
};

// Phase 2 to 5: each unit introduces GPCs, decodable words, exception words,
// yes/no sentences (read and answer), and from Phase 4 dictation sentences.
export const UNITS = [
  { id: 'p2a', stage: 'Phase 2', title: 's a t p', gpcs: ['s', 'a', 't', 'p'], words: ['at', 'sat', 'pat', 'tap', 'sap', 'taps', 'pats'], cew: [] },
  { id: 'p2b', stage: 'Phase 2', title: 'i n m d', gpcs: ['i', 'n', 'm', 'd'], words: ['it', 'in', 'sit', 'pin', 'tin', 'nip', 'man', 'mat', 'map', 'dad', 'sad', 'dip', 'and', 'tip'], cew: ['a', 'I'] },
  { id: 'p2c', stage: 'Phase 2', title: 'g o c k', gpcs: ['g', 'o', 'c', 'k'], words: ['got', 'on', 'not', 'pot', 'top', 'dog', 'cat', 'can', 'cot', 'kid', 'kit', 'mop', 'gap', 'dig'], cew: ['th[e]', 't[o]'] },
  { id: 'p2d', stage: 'Phase 2', title: 'ck e u r', gpcs: ['ck', 'e', 'u', 'r'], words: ['kick', 'sock', 'duck', 'neck', 'get', 'pet', 'ten', 'net', 'up', 'mum', 'run', 'sun', 'rat', 'red', 'rock', 'cup'], cew: ['n[o]', 'g[o]'] },
  { id: 'p2e', stage: 'Phase 2', title: 'h b f ff l ll ss', gpcs: ['h', 'b', 'f', 'ff', 'l', 'll', 'ss'], words: ['hat', 'hot', 'bed', 'big', 'fig', 'off', 'puff', 'leg', 'lot', 'bell', 'fill', 'doll', 'miss', 'kiss', 'fun', 'him'], cew: ['i[s]', 'd[o]'],
    yn: [['Can a cat sit on a mat?', true], ['Is a bun red and hot?', false], ['Can a dog get on a bed?', true]] },
  { id: 'p3a', stage: 'Phase 3', title: 'j v w x', gpcs: ['j', 'v', 'w', 'x'], words: ['jam', 'jet', 'jog', 'van', 'vet', 'web', 'wig', 'win', 'box', 'fox', 'six', 'mix'], cew: ['h[e]', 'sh[e]', 'w[e]'],
    yn: [['Can a fox sit in a box?', true], ['Is a jet a pet?', false], ['Can a vet pick up a dog?', true]] },
  { id: 'p3b', stage: 'Phase 3', title: 'y z zz qu', gpcs: ['y', 'z', 'zz', 'qu'], words: ['yes', 'yet', 'yum', 'zip', 'zap', 'buzz', 'fizz', 'quiz', 'quick', 'quit'], cew: ['m[e]', 'b[e]', 'w[a]s'],
    yn: [['Can a bug buzz?', true], ['Is a zip a pig?', false]] },
  { id: 'p3c', stage: 'Phase 3', title: 'ch sh th ng', gpcs: ['ch', 'sh', 'th', 'ng'], words: ['chip', 'chop', 'much', 'rich', 'ship', 'shop', 'fish', 'wish', 'thin', 'them', 'with', 'this', 'ring', 'long', 'sing', 'king'], cew: ['y[ou]', 'th[ey]', 'hi[s]', 'ha[s]'],
    yn: [['Can a fish sing a song?', false], ['Can a king get rich?', true], ['Is a ship in a shop?', false]] },
  { id: 'p3d', stage: 'Phase 3', title: 'ai ee igh oa', gpcs: ['ai', 'ee', 'igh', 'oa'], words: ['rain', 'wait', 'tail', 'see', 'feet', 'week', 'high', 'night', 'light', 'boat', 'coat', 'road', 'goat', 'sheep'], cew: ['[are]', 'm[y]', 'b[y]'],
    yn: [['Can a goat sail a boat?', false], ['Is it dark at night?', true], ['Has a sheep got a tail?', true]] },
  { id: 'p3e', stage: 'Phase 3', title: 'oo oo ar or', gpcs: ['oo', 'oo2', 'ar', 'or'], words: ['zoo', 'moon', 'food', 'look', 'book', 'cook', 'car', 'park', 'farm', 'fork', 'born', 'short'], cew: ['[o]f', 'y[our]'],
    yn: [['Can you look at a book?', true], ['Is the moon in a car?', false], ['Can a cook use a fork?', true]] },
  { id: 'p3f', stage: 'Phase 3', title: 'ur ow oi ear', gpcs: ['ur', 'ow', 'oi', 'ear'], words: ['fur', 'turn', 'burn', 'cow', 'now', 'town', 'coin', 'oil', 'boil', 'ear', 'near', 'dear'], cew: ['s[ai]d', 's[o]'],
    yn: [['Has a cow got fur?', true], ['Can a coin turn into a town?', false]] },
  { id: 'p3g', stage: 'Phase 3', title: 'air ure er', gpcs: ['air', 'ure', 'er'], words: ['fair', 'hair', 'chair', 'pair', 'pure', 'cure', 'hammer', 'letter', 'ladder', 'summer', 'better', 'corner'], cew: ['w[ere]', 'th[ere]', 'h[ere]'],
    yn: [['Can you sit on a chair?', true], ['Is summer cold and dark?', false], ['Can you post a letter?', true]] },
  { id: 'p4a', stage: 'Phase 4', title: 'Consonant clusters', gpcs: [], words: ['jump', 'tent', 'milk', 'hand', 'lost', 'frog', 'stop', 'swim', 'clap', 'flag', 'trip', 'crisp', 'string', 'splash', 'shrink', 'sandpit', 'windmill', 'treetop'], cew: ['d[o]', 'c[o]m[e]', 's[o]m[e]', '[o]ne', 'wh[ere]', 'tod[a]y'],
    yn: [['Can a frog jump and swim?', true], ['Is milk green?', false], ['Can you clap your hands?', true]],
    dict: ['The frog can swim.', 'I lost my hat.', 'Stop and clap your hands.'] },
  { id: 'p5a', stage: 'Phase 5', title: 'ay ou ie ea', gpcs: ['ay', 'ou', 'ie', 'ea'], words: ['day', 'play', 'say', 'way', 'out', 'loud', 'cloud', 'about', 'pie', 'tie', 'lie', 'sea', 'eat', 'dream', 'team'], cew: ['s[ay]s', '[o]nce', 'l[o]v[e]', 'fr[ie]nd'],
    yn: [['Can a cloud play in the sea?', false], ['Can you eat a pie?', true], ['Is it loud at a football match?', true]],
    dict: ['We play out all day.', 'I had a dream about the sea.'] },
  { id: 'p5b', stage: 'Phase 5', title: 'oy ir ue aw', gpcs: ['oy', 'ir', 'ue', 'aw'], words: ['boy', 'toy', 'joy', 'girl', 'bird', 'first', 'shirt', 'blue', 'clue', 'true', 'saw', 'paw', 'draw', 'yawn'], cew: ['[a]sk', 'sc[h]ool', 'p[u]t'],
    yn: [['Has a bird got a paw?', false], ['Can a boy draw a bird?', true], ['Is the sky blue on a sunny day?', true]],
    dict: ['The girl saw a blue bird.', 'Can you draw a toy?'] },
  { id: 'p5c', stage: 'Phase 5', title: 'wh ph ew oe au', gpcs: ['wh', 'ph', 'ew', 'oe', 'au'], words: ['when', 'which', 'wheel', 'phone', 'photo', 'dolphin', 'new', 'few', 'grew', 'chew', 'toe', 'haunt', 'launch'], cew: ['p[u]sh', 'p[u]ll', 'f[u]ll'],
    yn: [['Can a dolphin use a phone?', false], ['Has a car got a wheel?', true]],
    dict: ['The dolphin grew big.', 'When can I chew it?'] },
  { id: 'p5d', stage: 'Phase 5', title: 'ey a-e e-e', gpcs: ['ey', 'a-e', 'e-e'], words: ['key', 'donkey', 'monkey', 'valley', 'cake', 'make', 'game', 'name', 'late', 'same', 'came', 'these', 'theme', 'Pete'], cew: ['h[ou]s[e]', '[our]'],
    yn: [['Can a monkey bake a cake?', false], ['Can you lock a box with a key?', true]],
    dict: ['We came late to the game.', 'Make a cake for the donkey.'] },
  { id: 'p5e', stage: 'Phase 5', title: 'i-e o-e u-e', gpcs: ['i-e', 'o-e', 'u-e'], words: ['like', 'time', 'bike', 'five', 'ride', 'home', 'bone', 'hope', 'nose', 'cube', 'tube', 'June', 'rude'], cew: [],
    yn: [['Can you ride a bike home?', true], ['Has a dog got five noses?', false], ['Is June a month?', true]],
    dict: ['I like to ride my bike.', 'The dog hid a bone at home.'] },
];

// Year 2 and Years 3-4 spelling rules (National Curriculum English Appendix 1).
// These are spelling-pattern units: words are practised by spelling and the
// rule is shown as a short teaching card.
export const RULE_UNITS = [
  { id: 'y2a', stage: 'Year 2', title: 'dge and ge', rule: 'After a short vowel, the j sound at the end is spelt dge. Otherwise it is ge.', words: ['badge', 'edge', 'bridge', 'fudge', 'hedge', 'huge', 'age', 'large', 'change', 'page'], cew: ['d[oor]', 'fl[oor]', 'p[oor]', 'beca[u]s[e]'] },
  { id: 'y2b', stage: 'Year 2', title: 'Soft c before e, i, y', rule: 'c says s before e, i or y.', words: ['race', 'ice', 'cell', 'city', 'fancy', 'face', 'rice', 'mice', 'pencil', 'dance'], cew: ['f[i]nd', 'k[i]nd', 'm[i]nd', 'beh[i]nd'] },
  { id: 'y2c', stage: 'Year 2', title: 'kn, gn and wr', rule: 'Some words start with a silent letter: kn, gn or wr.', words: ['knock', 'know', 'knee', 'knot', 'knife', 'gnat', 'gnome', 'write', 'wrote', 'wrong', 'wrap', 'wrist'], cew: ['ch[i]ld', 'ch[i]ldren', 'w[i]ld', 'cl[i]m[b]'] },
  { id: 'y2d', stage: 'Year 2', title: 'le, el, al and il', rule: 'The l sound at the end of a word is most often spelt le. Sometimes it is el, al or il.', words: ['table', 'apple', 'bottle', 'little', 'middle', 'puzzle', 'camel', 'tunnel', 'travel', 'towel', 'metal', 'pedal', 'animal', 'hospital', 'pencil', 'fossil'], cew: ['m[o]st', '[o]nly', 'b[o]th', '[o]ld'] },
  { id: 'y2e', stage: 'Year 2', title: 'y at the end says igh', rule: 'At the end of a short word, y can say igh.', words: ['cry', 'fly', 'dry', 'try', 'sky', 'reply', 'July', 'why'], cew: ['c[o]ld', 'g[o]ld', 'h[o]ld', 't[o]ld'] },
  { id: 'y2f', stage: 'Year 2', title: 'y changes to i', rule: 'When a word ends in consonant + y, change y to i before adding es, ed, er or est.', words: ['flies', 'tries', 'replies', 'copies', 'babies', 'carries', 'copied', 'cried', 'happier', 'happiest'], cew: ['[e]v[e]ry', '[e]v[e]rybody', '[e]ven'] },
  { id: 'y2g', stage: 'Year 2', title: 'Drop the e', rule: 'If a word ends in e, drop the e before adding ing, ed, er, est or y.', words: ['hiking', 'hiked', 'hiker', 'nicer', 'nicest', 'shiny', 'making', 'smiled', 'riding', 'later'], cew: ['gr[ea]t', 'br[ea]k', 'st[ea]k', 'pr[e]tty'] },
  { id: 'y2h', stage: 'Year 2', title: 'Double the last letter', rule: 'After one short vowel and one consonant, double the consonant before adding ing, ed, er, est or y.', words: ['patting', 'patted', 'humming', 'hummed', 'dropping', 'sadder', 'saddest', 'fatter', 'runner', 'sunny', 'skipping', 'stopped'], cew: ['b[eau]tiful', '[a]fter', 'f[a]st', 'l[a]st'] },
  { id: 'y2i', stage: 'Year 2', title: 'a before l and ll', rule: 'The or sound before l or ll is usually spelt a.', words: ['all', 'ball', 'call', 'walk', 'talk', 'always', 'tall', 'small', 'fall', 'chalk'], cew: ['p[a]st', 'f[a]ther', 'cl[a]ss', 'gr[a]ss'] },
  { id: 'y2j', stage: 'Year 2', title: 'o that says u', rule: 'In some words the short u sound is spelt o.', words: ['other', 'mother', 'brother', 'nothing', 'Monday', 'won', 'son', 'month'], cew: ['p[a]ss', 'pl[a]nt', 'p[a]th', 'b[a]th'] },
  { id: 'y2k', stage: 'Year 2', title: 'ey that says ee', rule: 'At the end of some words the ee sound is spelt ey.', words: ['key', 'donkey', 'monkey', 'chimney', 'valley', 'money', 'turkey', 'jockey'], cew: ['[h]our', 'm[o]v[e]', 'pr[o]v[e]', 'impr[o]v[e]'] },
  { id: 'y2l', stage: 'Year 2', title: 'a after w and qu', rule: 'After w and qu, a often says o.', words: ['want', 'watch', 'wander', 'swan', 'wasp', 'squash', 'quantity', 'swap'], cew: ['s[u]re', 's[u]gar', '[eye]', 'c[oul]d'] },
  { id: 'y2m', stage: 'Year 2', title: 'or after w, ar after w', rule: 'After w, or often says ur, and ar often says or.', words: ['word', 'work', 'worm', 'world', 'worth', 'war', 'warm', 'towards'], cew: ['sh[oul]d', 'w[oul]d', 'wh[o]', 'wh[o]le'] },
  { id: 'y2n', stage: 'Year 2', title: 's that says zh', rule: 'In some words s makes the zh sound.', words: ['television', 'treasure', 'usual', 'measure', 'pleasure', 'vision'], cew: ['[a]ny', 'm[a]ny', 'cl[o]thes', 'b[u]sy'] },
  { id: 'y2o', stage: 'Year 2', title: 'ment, ness, ful, less, ly', rule: 'These endings are added straight on, except y after a consonant changes to i.', words: ['enjoyment', 'sadness', 'careful', 'playful', 'hopeless', 'badly', 'merriment', 'happiness', 'plentiful', 'penniless', 'happily'], cew: ['pe[o]ple', 'w[a]ter', 'ag[ai]n', 'ha[l]f'] },
  { id: 'y2p', stage: 'Year 2', title: 'tion', rule: 'The shun sound at the end of a word is often spelt tion.', words: ['station', 'fiction', 'motion', 'nation', 'section', 'lotion'], cew: ['m[o]n[ey]', 'Mr', 'Mrs', 'par[e]nts', 'C[h]ristmas'] },
  { id: 'y2q', stage: 'Year 2', title: 'Short forms', rule: 'The apostrophe shows where letters are missing.', words: ["can't", "didn't", "hasn't", "couldn't", "it's", "I'll", "don't", "we're"], cew: [] },
  { id: 'y2r', stage: 'Year 2', title: 'Sound-alike words', rule: 'These words sound the same but are spelt differently. Listen to the sentence.', words: ['there', 'their', "they're", 'here', 'hear', 'see', 'sea', 'one', 'won', 'to', 'too', 'two', 'be', 'bee', 'blue', 'blew', 'night', 'knight', 'bare', 'bear'], cew: [] },
  { id: 'y3a', stage: 'Years 3-4', title: 'un, dis, mis, re', rule: 'A prefix goes on the front without changing the word.', words: ['unhappy', 'undo', 'disagree', 'disappear', 'misbehave', 'mislead', 'redo', 'refresh', 'return', 'reappear'], cew: ['accident', 'accidentally', 'actual', 'actually', 'address', 'answer'] },
  { id: 'y3b', stage: 'Years 3-4', title: 'in, im, il, ir', rule: 'in means not. Before l it becomes il, before m or p it becomes im, before r it becomes ir.', words: ['inactive', 'incorrect', 'illegal', 'impossible', 'impatient', 'immature', 'irregular', 'irrelevant'], cew: ['appear', 'arrive', 'believe', 'bicycle', 'breath', 'breathe'] },
  { id: 'y3c', stage: 'Years 3-4', title: 'ture and sure', rule: 'The cher ending is spelt ture. The zher ending is spelt sure.', words: ['picture', 'nature', 'creature', 'future', 'adventure', 'furniture', 'measure', 'treasure', 'enclosure'], cew: ['build', 'business', 'calendar', 'caught', 'centre', 'century'] },
  { id: 'y3d', stage: 'Years 3-4', title: 'ous', rule: 'ous at the end of a word means full of.', words: ['poisonous', 'dangerous', 'famous', 'various', 'enormous', 'jealous', 'tremendous', 'humorous'], cew: ['certain', 'circle', 'complete', 'consider', 'continue', 'decide'] },
  { id: 'y3e', stage: 'Years 3-4', title: 'sion and ssion', rule: 'Words ending in d, de or se take sion. Words ending in ss or mit take ssion.', words: ['division', 'invasion', 'confusion', 'decision', 'television', 'expression', 'discussion', 'permission', 'admission'], cew: ['describe', 'different', 'difficult', 'disappear', 'early', 'earth'] },
  { id: 'y3f', stage: 'Years 3-4', title: 'ch says k or sh', rule: 'In words from Greek, ch says k. In words from French, ch says sh.', words: ['scheme', 'chorus', 'chemist', 'echo', 'character', 'chef', 'machine', 'brochure', 'chalet'], cew: ['eight', 'eighth', 'enough', 'exercise', 'experience', 'experiment'] },
  { id: 'y3g', stage: 'Years 3-4', title: 'ei, eigh, ey say ay', rule: 'The ay sound can be spelt ei, eigh or ey.', words: ['vein', 'weigh', 'eight', 'neighbour', 'they', 'obey', 'sleigh', 'reindeer'], cew: ['extreme', 'famous', 'favourite', 'February', 'forward', 'forwards'] },
  { id: 'y3h', stage: 'Years 3-4', title: 'ou says u', rule: 'In some words ou makes the short u sound.', words: ['young', 'touch', 'double', 'trouble', 'country', 'cousin', 'enough'], cew: ['fruit', 'grammar', 'group', 'guard', 'guide', 'heard'] },
  { id: 'y3i', stage: 'Years 3-4', title: 'sc, gue, que', rule: 'sc can say s. gue says g and que says k at the end of French words.', words: ['science', 'scene', 'scissors', 'league', 'tongue', 'antique', 'unique', 'cheque'], cew: ['heart', 'height', 'history', 'imagine', 'increase', 'important'] },
  { id: 'y3j', stage: 'Years 3-4', title: 'Word list: part 1', rule: 'Statutory words for Years 3 and 4.', words: [], cew: ['interest', 'island', 'knowledge', 'learn', 'length', 'library', 'material', 'medicine', 'mention', 'minute', 'natural', 'naughty', 'notice'] },
  { id: 'y3k', stage: 'Years 3-4', title: 'Word list: part 2', rule: 'Statutory words for Years 3 and 4.', words: [], cew: ['occasion', 'occasionally', 'often', 'opposite', 'ordinary', 'particular', 'peculiar', 'perhaps', 'popular', 'position', 'possess', 'possession', 'possible'] },
  { id: 'y3l', stage: 'Years 3-4', title: 'Word list: part 3', rule: 'Statutory words for Years 3 and 4.', words: [], cew: ['potatoes', 'pressure', 'probably', 'promise', 'purpose', 'quarter', 'question', 'recent', 'regular', 'reign', 'remember', 'sentence', 'separate'] },
  { id: 'y3m', stage: 'Years 3-4', title: 'Word list: part 4', rule: 'Statutory words for Years 3 and 4.', words: [], cew: ['special', 'straight', 'strange', 'strength', 'suppose', 'surprise', 'therefore', 'though', 'although', 'thought', 'through', 'various', 'weight', 'woman', 'women'] },
];

// English vs Indonesian (and some Dutch) confusions. Each unit is a short
// strand that runs beside the main sequence once the needed phonics is taught.
// `pairs`: listen and choose between two real English words (minimal pairs).
// `traps`: choose the English spelling over the spelling a child would write
// using Indonesian (id) or Dutch (nl) letter-sound rules.
export const CONFUSION_UNITS = [
  { id: 'xa', after: 'p3c', title: 'English th', why: 'Indonesian has no th sound, so th is often said and spelt as t or d.',
    pairs: [['thin', 'tin'], ['three', 'tree'], ['then', 'den'], ['thank', 'tank'], ['bath', 'bat'], ['they', 'day']],
    traps: [['three', 'tri', 'id'], ['this', 'dis', 'id'], ['think', 'tink', 'id'], ['mother', 'moder', 'id'], ['with', 'wit', 'id']] },
  { id: 'xb', after: 'p3c', title: 'c, ch and sh', why: 'In Indonesian c says ch and sy says sh. In English c says k.',
    pairs: [['chip', 'ship'], ['chop', 'shop'], ['cheap', 'sheep'], ['catch', 'cash']],
    traps: [['chin', 'cin', 'id'], ['chip', 'cip', 'id'], ['much', 'muc', 'id'], ['ship', 'syip', 'id'], ['fish', 'fisy', 'id'], ['shop', 'syop', 'id'], ['cat', 'kat', 'id'], ['cup', 'kup', 'id']] },
  { id: 'xc', after: 'p2d', title: 'English u, i, e, a', why: 'Indonesian vowel letters each have one sound. English short vowels differ, especially u in cup.',
    pairs: [['cup', 'cap'], ['hut', 'hat'], ['fun', 'fan'], ['bus', 'boss'], ['bed', 'bad'], ['pin', 'pen'], ['luck', 'look']],
    traps: [['bus', 'bis', 'id'], ['up', 'ap', 'id'], ['duck', 'dak', 'id']] },
  { id: 'xd', after: 'p3e', title: 'oo, ee and y', why: 'Indonesian writes the oo sound as u and the ee sound as i. Dutch writes the y sound as j.',
    pairs: [['full', 'fool'], ['pull', 'pool'], ['sit', 'seat'], ['ship', 'sheep'], ['fill', 'feel']],
    traps: [['moon', 'mun', 'id'], ['food', 'fud', 'id'], ['book', 'buk', 'id'], ['see', 'si', 'id'], ['tree', 'tri', 'id'], ['yes', 'jes', 'nl'], ['yard', 'jard', 'nl'], ['yellow', 'jellow', 'nl']] },
  { id: 'xe', after: 'p3b', title: 'v, z and final sounds', why: 'Indonesian speakers often say v as f, z as s, and soften the last sound of a word.',
    pairs: [['van', 'fan'], ['vine', 'fine'], ['zip', 'sip'], ['zoo', 'sue'], ['buzz', 'bus'], ['bed', 'bet'], ['bag', 'back'], ['dog', 'dock']],
    traps: [['very', 'feri', 'id'], ['zoo', 'su', 'id'], ['visit', 'fisit', 'id']] },
  { id: 'xf', after: 'p5e', title: 'Borrowed words', why: 'Indonesian borrowed these words from English but spells them its own way.',
    pairs: [],
    traps: [['photo', 'foto', 'id'], ['coffee', 'kopi', 'id'], ['police', 'polisi', 'id'], ['taxi', 'taksi', 'id'], ['music', 'musik', 'id'], ['doctor', 'dokter', 'id'], ['phone', 'fon', 'id'], ['chocolate', 'coklat', 'id'], ['juice', 'jus', 'id'], ['television', 'televisi', 'id'], ['computer', 'komputer', 'id'], ['camera', 'kamera', 'id'], ['class', 'kelas', 'id'], ['quiz', 'kuis', 'id'], ['club', 'klub', 'id'], ['active', 'aktif', 'id'], ['ice cream', 'es krim', 'id']] },
];
