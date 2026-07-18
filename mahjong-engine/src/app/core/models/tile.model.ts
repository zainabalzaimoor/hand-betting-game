// definitions for the Tile model used in the Mahjong game engine
// containing Tile, TileCategory enum

export enum TileCategory {
    Number,
    Dragon,
    Wind
}

export enum TileSuit {
    Bamboo,
    Character,
    Dot
}

export interface Tile {
    id: string;
    category: TileCategory;
    suit?: TileSuit; // only for number tiles
    value: number;
}
