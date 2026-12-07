import type { Maze } from './map'
import { generateMaze } from './mazeGenerator'

const CLASSIC: Maze = {
  name: { fr: 'Le Manoir', en: 'The Manor' },
  width: 20,
  height: 14,
  rows: [
    '####################',
    '#........#.........#',
    '#..##....#....##...#',
    '#..##.........##...#',
    '#........#.........#',
    '####.#####.....#...#',
    '#.......#......#...#',
    '#..#....#..#####...#',
    '#..#...............#',
    '#..####..###..##...#',
    '#........#.........#',
    '#...##...#....#..#.#',
    '#...##.............#',
    '####################',
  ],
  exit: [
    { x: 13, y: 0 },
    { x: 14, y: 0 },
  ],
  spawns: [
    { x: 1.5, y: 1.5 },
    { x: 18.5, y: 12.5 },
    { x: 18.5, y: 1.5 },
    { x: 1.5, y: 12.5 },
    { x: 11.5, y: 6.5 },
    { x: 5.5, y: 6.5 },
    { x: 11.5, y: 1.5 },
    { x: 11.5, y: 12.5 },
  ],
  fuseSpots: [
    { x: 7.5, y: 3.5 },
    { x: 16.5, y: 4.5 },
    { x: 2.5, y: 6.5 },
    { x: 13.5, y: 8.5 },
    { x: 7.5, y: 12.5 },
  ],
  chargers: [
    { x: 10.5, y: 3.5 },
    { x: 1.5, y: 10.5 },
    { x: 17.5, y: 10.5 },
  ],
}

const GENERATED: [fr: string, en: string, width: number, height: number][] = [
  ['La Cave', 'The Cellar', 14, 12],
  ['Le Grenier', 'The Attic', 16, 11],
  ['La Chapelle', 'The Chapel', 15, 15],
  ['Le Cachot', 'The Dungeon', 16, 14],
  ['La Serre', 'The Greenhouse', 18, 12],
  ['Le Phare', 'The Lighthouse', 17, 17],
  ["L'Entrepôt", 'The Warehouse', 22, 14],
  ['La Crypte', 'The Crypt', 20, 16],
  ['Le Moulin', 'The Mill', 19, 15],
  ["L'Asile", 'The Asylum', 24, 16],
  ['La Mine', 'The Mine', 28, 13],
  ['Le Musée', 'The Museum', 22, 18],
  ['La Bibliothèque', 'The Library', 24, 18],
  ["L'Usine", 'The Factory', 26, 18],
  ['Le Monastère', 'The Monastery', 22, 22],
  ['Les Égouts', 'The Sewers', 30, 16],
  ["L'Hôpital", 'The Hospital', 28, 20],
  ['La Forteresse', 'The Fortress', 26, 24],
  ['Les Catacombes', 'The Catacombs', 32, 22],
  ['Le Labyrinthe', 'The Labyrinth', 30, 26],
]

export const MAZES: Maze[] = [
  CLASSIC,
  ...GENERATED.map(([fr, en, width, height], index) =>
    generateMaze({ fr, en }, width, height, 1000 + index * 7919),
  ),
]
