import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import { Lendable, ResourceTerm } from './ResourceTerm';
import { agreements } from '@civ-clone/core-agreement/Agreement';

/** Every loan to or from `player` that is running. */
export const loansOf = (
  game: Pick<Game, 'extension'>,
  player: Player
): ResourceTerm[] =>
  game
    .extension(agreements)
    .getByPlayer(player)
    .flatMap((agreement) => agreement.running())
    .filter((term): term is ResourceTerm => term instanceof ResourceTerm);

const total = (loans: ResourceTerm[], resource: Lendable): number =>
  loans
    .filter((loan) => loan.resource() === resource)
    .reduce((sum, loan) => sum + loan.amount(), 0);

/** How much of `resource` `player` is lending. */
export const lentBy = (
  game: Pick<Game, 'extension'>,
  player: Player,
  resource: Lendable
): number =>
  total(
    loansOf(game, player).filter((loan) => loan.from() === player),
    resource
  );

/** How much of `resource` `player` is borrowing. */
export const borrowedBy = (
  game: Pick<Game, 'extension'>,
  player: Player,
  resource: Lendable
): number =>
  total(
    loansOf(game, player).filter((loan) => loan.to() === player),
    resource
  );
