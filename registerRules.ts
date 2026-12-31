import Game from '@civ-clone/core-game/Game';
import ResourceTerm from './ResourceTerm';
import { defaultGame } from '@civ-clone/core-game/defaultGame';

/** Lending a resource as a term in `game`. Which there are, and who has any to spare, a rule set says (`lendingRules`). */
export const register = (game: Game): void => {
  game.classes.register(ResourceTerm);
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
