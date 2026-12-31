import { Lendable, ResourceTerm } from './ResourceTerm';
import { choosing, kindIs, termIs } from '@civ-clone/core-deal/criteria';
import Agreement from '@civ-clone/core-agreement/Agreement';
import { AgreementEnding } from '@civ-clone/core-agreement/agreeing';
import AgreementEnds from '@civ-clone/core-agreement/Rules/AgreementEnds';
import Effect from '@civ-clone/core-rule/Effect';
import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';
import TermChoices from '@civ-clone/core-deal/Rules/TermChoices';
import TermInRules from '@civ-clone/core-deal/Rules/TermInRules';
import TermValid from '@civ-clone/core-deal/Rules/TermValid';

/** What a rule set says of the resources its players lend. */
export type Lending = {
  /** Every resource that can be lent, in the order they're listed. */
  resources: readonly Lendable[];
  /** How much more of `resource` `from` could lend `to`. */
  spare: (from: Player, to: Player, resource: Lendable) => number;
  /** Whether what `loan` lends is still its giver's to lend, and still reaches whoever borrows it. */
  isCovered: (loan: ResourceTerm) => boolean;
};

/**
 * The rules of a game whose players lend each other resources, with ids starting with `prefix`: what each could lend, that
 *  nobody lends more, and that a loan its giver can't cover any more ends, with nobody to blame.
 */
export const lendingRules = (
  prefix: string,
  { isCovered, resources, spare }: Lending
): (AgreementEnds | TermChoices | TermInRules | TermValid)[] => [
  new TermInRules(
    `${prefix}:in-rules`,
    kindIs(ResourceTerm),
    new Effect((): boolean => true)
  ),
  new TermChoices(
    `${prefix}:choices`,
    choosing(ResourceTerm),
    // All that each could spare. Less may be put down.
    new Effect((from: Player, to: Player): Term[] =>
      resources
        .map(
          (resource) =>
            new ResourceTerm(from, to, resource, spare(from, to, resource))
        )
        .filter((term) => term.amount() > 0)
    )
  ),
  new TermValid(
    `${prefix}:valid`,
    termIs(ResourceTerm),
    new Effect((term: Term): boolean => {
      const lent = term as ResourceTerm,
        amount = lent.amount();

      return (
        Number.isInteger(amount) &&
        amount > 0 &&
        amount <= spare(lent.from(), lent.to(), lent.resource())
      );
    })
  ),
  new AgreementEnds(
    `${prefix}:agreement/ends/uncovered`,
    new Effect((agreement: Agreement, giver: Player): AgreementEnding | null =>
      agreement
        .running(giver)
        .some((term) => term instanceof ResourceTerm && !isCovered(term))
        ? { brokenBy: null, reason: 'uncovered' }
        : null
    )
  ),
];

export default lendingRules;
