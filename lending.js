"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.borrowedBy = exports.lentBy = exports.loansOf = void 0;
const ResourceTerm_1 = require("./ResourceTerm");
const Agreement_1 = require("@civ-clone/core-agreement/Agreement");
/** Every loan to or from `player` that is running. */
const loansOf = (game, player) => game
    .extension(Agreement_1.agreements)
    .getByPlayer(player)
    .flatMap((agreement) => agreement.running())
    .filter((term) => term instanceof ResourceTerm_1.ResourceTerm);
exports.loansOf = loansOf;
const total = (loans, resource) => loans
    .filter((loan) => loan.resource() === resource)
    .reduce((sum, loan) => sum + loan.amount(), 0);
/** How much of `resource` `player` is lending. */
const lentBy = (game, player, resource) => total((0, exports.loansOf)(game, player).filter((loan) => loan.from() === player), resource);
exports.lentBy = lentBy;
/** How much of `resource` `player` is borrowing. */
const borrowedBy = (game, player, resource) => total((0, exports.loansOf)(game, player).filter((loan) => loan.to() === player), resource);
exports.borrowedBy = borrowedBy;
//# sourceMappingURL=lending.js.map