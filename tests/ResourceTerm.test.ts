import { borrowedBy, lentBy, loansOf } from '../lending';
import AgreementEnds from '@civ-clone/core-agreement/Rules/AgreementEnds';
import TermChoices from '@civ-clone/core-deal/Rules/TermChoices';
import TermInRules from '@civ-clone/core-deal/Rules/TermInRules';
import TermValid from '@civ-clone/core-deal/Rules/TermValid';
import Deal from '@civ-clone/core-deal/Deal';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import { Lendable, ResourceTerm } from '../ResourceTerm';
import Term from '@civ-clone/core-deal/Term';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { Agreement, agreements } from '@civ-clone/core-agreement/Agreement';
import { brokenAgreements } from '@civ-clone/core-agreement/BrokenAgreement';
import { carryOut } from '@civ-clone/core-deal/carryOut';
import { checkDeal } from '@civ-clone/core-deal/settle';
import { choicesOf } from '@civ-clone/core-deal/terms';
import { expect } from 'chai';
import { lendingRules } from '../lendingRules';
import register from '../registerRules';
import { register as registerAgreements } from '@civ-clone/core-agreement/registerRules';

class Iron {}
class Coal {}

class LoanTerm extends Term {
  runs(): boolean {
    return true;
  }
}

const setUp = () => {
  const game = new Game(),
    [one, two] = [0, 1].map(() => new Player(game.rules)),
    has = new Map<Lendable, number>([
      [Iron, 3],
      [Coal, 0],
    ]);

  registerAgreements(game);
  register(game);
  // Only the first player has any, and has nobody but the second to lend it to.
  game.rules.register(
    ...lendingRules('test', {
      resources: [Iron, Coal],
      spare: (from, to, resource) =>
        from === one && to === two
          ? has.get(resource)! - lentBy(game, from, resource)
          : 0,
      isCovered: (loan) =>
        lentBy(game, loan.from(), loan.resource()) <= has.get(loan.resource())!,
    })
  );

  return {
    game,
    one,
    two,
    has,
    lend: (resource: Lendable, amount?: number): Deal =>
      new Deal(one, two, new ResourceTerm(one, two, resource, amount)),
  };
};

describe('ResourceTerm', (): void => {
  it('is lent for as long as the agreement runs', async (): Promise<void> => {
    const { game, one, two, lend } = setUp();

    expect(checkDeal(lend(Iron, 2), game.rules)).equal(null);
    await carryOut(lend(Iron, 2), game.rules);
    await carryOut(lend(Iron), game.rules);
    await carryOut(new Deal(one, two, new LoanTerm(one, two)), game.rules);

    expect(lentBy(game, one, Iron)).equal(3);
    expect(borrowedBy(game, two, Iron)).equal(3);
    expect(borrowedBy(game, one, Iron)).equal(0);
    expect(lentBy(game, two, Iron)).equal(0);
    expect(lentBy(game, one, Coal)).equal(0);
    expect(loansOf(game, one).map((loan) => loan.amount())).eql([2, 1]);
    expect(loansOf(game, two)).length(2);
  });

  it('is offered as all there is to spare, and never lent beyond that', async (): Promise<void> => {
    const { game, one, two, lend } = setUp(),
      choices = (from: Player, to: Player): [Lendable, number][] =>
        choicesOf(from, to, ResourceTerm, game.rules).map((term) => [
          (term as ResourceTerm).resource(),
          (term as ResourceTerm).amount(),
        ]),
      why = (amount: number): string | undefined =>
        checkDeal(lend(Iron, amount), game.rules)?.reason;

    expect(choices(one, two)).eql([[Iron, 3]]);
    expect(choices(two, one)).eql([]);
    await carryOut(lend(Iron, 1), game.rules);
    expect(choices(one, two)).eql([[Iron, 2]]);
    expect([2, 3, 0, -1, 1.5].map(why)).eql([
      undefined,
      'invalid',
      'invalid',
      'invalid',
      'invalid',
    ]);
    expect(choicesOf(one, two, LoanTerm, game.rules)).length(0);
    // The rules have nothing to say of any other term.
    [TermInRules, TermChoices].forEach((Rule) =>
      expect(
        game.rules
          .get(Rule as any)
          .filter((rule) => rule.id().startsWith('test:'))
          .some((rule) => rule.validate(LoanTerm, one, two, LoanTerm))
      ).equal(false)
    );
    expect(
      game.rules
        .get(TermValid)
        .filter((rule) => rule.id().startsWith('test:'))
        .some((rule) => rule.validate(new LoanTerm(one, two)))
    ).equal(false);
  });

  it('ends, with nobody to blame, once its giver can’t cover it', async (): Promise<void> => {
    const { game, one, two, has, lend } = setUp();

    await carryOut(lend(Iron, 2), game.rules);
    await carryOut(new Deal(one, two, new LoanTerm(one, two)), game.rules);
    game.rules.process(TurnStart, one);
    expect(game.extension(agreements).entries()).length(2);

    has.set(Iron, 1);
    game.rules.process(TurnStart, two);
    expect(game.extension(agreements).entries()).length(2);
    game.rules.process(TurnStart, one);
    expect(game.extension(agreements).entries()).length(1);
    expect(lentBy(game, one, Iron)).equal(0);
    expect(game.extension(brokenAgreements).entries()).length(0);
  });

  it('ends at its giver’s turn, not the turn of whoever borrows it', (): void => {
    const { game, one, two, has } = setUp(),
      both = new Agreement(
        one,
        two,
        [new ResourceTerm(one, two, Iron), new LoanTerm(two, one)],
        20,
        1
      ),
      reasons = (giver: Player) =>
        game.rules
          .process(AgreementEnds, both, giver)
          .filter((ending) => ending !== null);

    game.extension(agreements).register(both);
    has.set(Iron, 0);
    expect(reasons(two)).eql([]);
    expect(reasons(one)).eql([{ brokenBy: null, reason: 'uncovered' }]);
  });

  it('is the same term for the same resource, however much of it', (): void => {
    const { one, two } = setUp(),
      term = new ResourceTerm(one, two, Iron, 1);

    expect(term.isSameAs(new ResourceTerm(one, two, Iron, 2))).equal(true);
    expect(term.isSameAs(new ResourceTerm(one, two, Coal, 1))).equal(false);
    expect(term.isSameAs(new ResourceTerm(two, one, Iron, 1))).equal(false);
    expect(term.isSameAs(new LoanTerm(one, two))).equal(false);
    expect(term.keys()).include.members(['amount', 'resource']);
  });

  it('isn’t in the rules of a game that doesn’t lend', (): void => {
    const game = new Game(),
      [one, two] = [0, 1].map(() => new Player(game.rules));

    registerAgreements(game);
    register(game);
    expect(
      checkDeal(
        new Deal(one, two, new ResourceTerm(one, two, Iron)),
        game.rules
      )!.reason
    ).equal('not-in-rules');
  });

  it('is known to a saved game', (): void => {
    expect(setUp().game.classes.get('ResourceTerm')).equal(ResourceTerm);
  });
});
