import { Tile, TileCategory } from "../models/tile.model";
import { HandResult } from "../evaluator/hand.evaluator";

type updatedTileValue = (
    tile: Tile,
    result: HandResult,
) => Tile;

export const valueStrategies: Record<TileCategory, updatedTileValue> = {

    [TileCategory.Number]: (tile, result) => {
        return tile; // No change for number tiles
    },

    [TileCategory.Dragon]: (tile: Tile, result: HandResult) => {
        return adjustNonNumberTileValue(tile, result);

    },
    [TileCategory.Wind]: (tile: Tile, result: HandResult) => {
        return adjustNonNumberTileValue(tile, result);
    },
};

function adjustNonNumberTileValue(tile: Tile, result: HandResult): Tile {

    const adjustment = result === HandResult.WIN ? 1 : -1;
    return {
        ...tile,
        value: tile.value + adjustment,
    };
}