import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import { Lendable, ResourceTerm } from './ResourceTerm';
/** Every loan to or from `player` that is running. */
export declare const loansOf: (
  game: Pick<Game, 'extension'>,
  player: Player
) => ResourceTerm[];
/** How much of `resource` `player` is lending. */
export declare const lentBy: (
  game: Pick<Game, 'extension'>,
  player: Player,
  resource: Lendable
) => number;
/** How much of `resource` `player` is borrowing. */
export declare const borrowedBy: (
  game: Pick<Game, 'extension'>,
  player: Player,
  resource: Lendable
) => number;
