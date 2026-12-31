"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const ResourceTerm_1 = require("./ResourceTerm");
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
/** Lending a resource as a term in `game`. Which there are, and who has any to spare, a rule set says (`lendingRules`). */
const register = (game) => {
    game.classes.register(ResourceTerm_1.default);
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map