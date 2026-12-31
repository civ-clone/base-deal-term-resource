"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.lendingRules = void 0;
const ResourceTerm_1 = require("./ResourceTerm");
const criteria_1 = require("@civ-clone/core-deal/criteria");
const AgreementEnds_1 = require("@civ-clone/core-agreement/Rules/AgreementEnds");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const TermChoices_1 = require("@civ-clone/core-deal/Rules/TermChoices");
const TermInRules_1 = require("@civ-clone/core-deal/Rules/TermInRules");
const TermValid_1 = require("@civ-clone/core-deal/Rules/TermValid");
/**
 * The rules of a game whose players lend each other resources, with ids starting with `prefix`: what each could lend, that
 *  nobody lends more, and that a loan its giver can't cover any more ends, with nobody to blame.
 */
const lendingRules = (prefix, { isCovered, resources, spare }) => [
    new TermInRules_1.default(`${prefix}:in-rules`, (0, criteria_1.kindIs)(ResourceTerm_1.ResourceTerm), new Effect_1.default(() => true)),
    new TermChoices_1.default(`${prefix}:choices`, (0, criteria_1.choosing)(ResourceTerm_1.ResourceTerm), 
    // All that each could spare. Less may be put down.
    new Effect_1.default((from, to) => resources
        .map((resource) => new ResourceTerm_1.ResourceTerm(from, to, resource, spare(from, to, resource)))
        .filter((term) => term.amount() > 0))),
    new TermValid_1.default(`${prefix}:valid`, (0, criteria_1.termIs)(ResourceTerm_1.ResourceTerm), new Effect_1.default((term) => {
        const lent = term, amount = lent.amount();
        return (Number.isInteger(amount) &&
            amount > 0 &&
            amount <= spare(lent.from(), lent.to(), lent.resource()));
    })),
    new AgreementEnds_1.default(`${prefix}:agreement/ends/uncovered`, new Effect_1.default((agreement, giver) => agreement
        .running(giver)
        .some((term) => term instanceof ResourceTerm_1.ResourceTerm && !isCovered(term))
        ? { brokenBy: null, reason: 'uncovered' }
        : null)),
];
exports.lendingRules = lendingRules;
exports.default = exports.lendingRules;
//# sourceMappingURL=lendingRules.js.map