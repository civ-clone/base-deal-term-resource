import { Lendable, ResourceTerm } from './ResourceTerm';
import AgreementEnds from '@civ-clone/core-agreement/Rules/AgreementEnds';
import Player from '@civ-clone/core-player/Player';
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
export declare const lendingRules: (
  prefix: string,
  { isCovered, resources, spare }: Lending
) => (AgreementEnds | TermChoices | TermInRules | TermValid)[];
export default lendingRules;
