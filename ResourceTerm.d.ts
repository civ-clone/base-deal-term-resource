import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';
/** What can be lent: a class that names it, whatever a rule set's resources are. */
export type Lendable = abstract new (...args: any[]) => object;
/** An amount of a resource, lent for as long as the agreement it leaves runs. */
export declare class ResourceTerm extends Term {
  private _amount;
  private _resource;
  constructor(from: Player, to: Player, resource: Lendable, amount?: number);
  amount(): number;
  /** One resource goes on a deal once from each player, however much of it. */
  isSameAs(other: Term): boolean;
  resource(): Lendable;
  runs(): boolean;
}
export default ResourceTerm;
