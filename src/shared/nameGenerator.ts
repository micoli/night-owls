const FNV_OFFSET_BASIS = 2166136261;
const FNV_PRIME = 16777619;
const MULBERRY32_INCREMENT = 0x6d2b79f5;
const UINT32_RANGE = 4294967296;

// mulberry32, with the generator state returned instead of kept in a closure so it can be serialized.
function nextRandom(rngState: number): { value: number; rngState: number } {
  const next = (rngState + MULBERRY32_INCREMENT) >>> 0;
  let t = next;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return { value: ((t ^ (t >>> 14)) >>> 0) / UINT32_RANGE, rngState: next };
}

const ADJECTIVES = [
  'amber', 'brisk', 'calm', 'dusty', 'eager', 'gentle', 'hazy', 'ivory',
  'jolly', 'lucky', 'mellow', 'noble', 'quiet', 'rustic', 'sunny', 'witty',
  'bright', 'clever', 'cosmic', 'crimson', 'dapper', 'dizzy', 'fuzzy', 'giddy',
  'graceful', 'hardy', 'jaunty', 'keen', 'lively', 'misty', 'nimble', 'plucky',
  'proud', 'quirky', 'radiant', 'rowdy', 'shiny', 'silent', 'snowy', 'spry',
  'stormy', 'sturdy', 'swift', 'tidy', 'velvet', 'vivid', 'wild', 'zesty',
  'bold', 'cheery', 'daring', 'fierce', 'golden', 'humble', 'lunar', 'merry',
  'agile', 'ancient', 'azure', 'breezy', 'bubbly', 'chilly', 'coral', 'cozy',
  'crafty', 'curious', 'dainty', 'dreamy', 'elegant', 'emerald', 'feisty', 'fluffy',
  'frosty', 'gleaming', 'glowing', 'grumpy', 'honest', 'icy', 'indigo', 'lanky',
  'lofty', 'loyal', 'magic', 'mighty', 'minty', 'mossy', 'nifty', 'peppy',
  'playful', 'polar', 'prickly', 'rapid', 'rosy', 'ruby', 'sassy', 'scarlet',
  'shadowy', 'silver', 'sleepy', 'sly', 'smoky', 'sneaky', 'solar', 'sparkly',
  'speedy', 'stealthy', 'tiny', 'twinkly', 'wandering', 'wily',
];

const NOUNS = [
  'fox', 'owl', 'otter', 'heron', 'lynx', 'badger', 'finch', 'gecko',
  'hare', 'ibis', 'koala', 'lark', 'mole', 'newt', 'panda', 'wren',
  'alpaca', 'bison', 'camel', 'condor', 'coyote', 'crane', 'dingo', 'dolphin',
  'eagle', 'falcon', 'ferret', 'gazelle', 'gibbon', 'goose', 'hawk', 'hedgehog',
  'jackal', 'jaguar', 'kestrel', 'kiwi', 'lemur', 'llama', 'magpie', 'marmot',
  'moose', 'narwhal', 'ocelot', 'osprey', 'parrot', 'pelican', 'penguin', 'puffin',
  'quail', 'raven', 'robin', 'salamander', 'seal', 'sparrow', 'stork', 'swan',
  'tapir', 'toucan', 'turtle', 'viper', 'vole', 'walrus', 'weasel', 'yak',
  'zebra', 'bobcat',
  'antelope', 'armadillo', 'axolotl', 'baboon', 'barracuda', 'beaver', 'bobolink', 'buffalo',
  'caribou', 'cheetah', 'chipmunk', 'cougar', 'cricket', 'cuckoo', 'dormouse', 'dragonfly',
  'duck', 'elk', 'ermine', 'firefly', 'flamingo', 'gopher', 'grouse', 'hamster',
  'iguana', 'impala', 'kangaroo', 'lobster', 'macaw', 'mallard', 'manatee', 'meerkat',
  'mongoose', 'moth', 'muskrat', 'octopus', 'opossum', 'orca', 'oriole', 'panther',
  'peacock', 'platypus', 'porcupine', 'possum', 'rabbit', 'raccoon', 'reindeer', 'shrew',
  'skunk', 'sloth', 'squirrel', 'starling', 'tiger', 'toad', 'weevil', 'wolf',
  'wombat',
];

function pickFrom(words: readonly string[], unitValue: number): string {
  return words[Math.floor(unitValue * words.length)] ?? '';
}

function capitalize(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

// Format: "Adjective Noun" (ex: Playful Fox)
export function generateName(entropy: number): string {
  const first = nextRandom(entropy >>> 0);
  const second = nextRandom(first.rngState);
  return `${capitalize(pickFrom(ADJECTIVES, first.value))} ${capitalize(pickFrom(NOUNS, second.value))}`;
}