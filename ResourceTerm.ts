import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';

/** What can be lent: a class that names it, whatever a rule set's resources are. */
export type Lendable = abstract new (...args: any[]) => object;

/** An amount of a resource, lent for as long as the agreement it leaves runs. */
export class ResourceTerm extends Term {
  private _amount: number;
  private _resource: Lendable;

  constructor(from: Player, to: Player, resource: Lendable, amount = 1) {
    super(from, to);

    this._amount = amount;
    this._resource = resource;

    this.addKey('amount', 'resource');
  }

  amount(): number {
    return this._amount;
  }

  /** One resource goes on a deal once from each player, however much of it. */
  isSameAs(other: Term): boolean {
    return (
      super.isSameAs(other) &&
      (other as ResourceTerm).resource() === this._resource
    );
  }

  resource(): Lendable {
    return this._resource;
  }

  runs(): boolean {
    return true;
  }
}

export default ResourceTerm;
