# base-deal-term-resource

`ResourceTerm`: an amount of a resource that one player lends another, for as long as the agreement it's on runs. A
resource is named by its class, whatever a rule set's resources are.

- `lentBy(game, player, resource)` and `borrowedBy(game, player, resource)` say how much of one a player lends and
  borrows, and `loansOf(game, player)` gives each loan. What a loan does for whoever has it is the rule set's.
- `lendingRules(prefix, { resources, spare, isCovered })` gives the rules of a game that has it: what each player could
  lend, that nobody lends more than they have to spare, and that a loan its giver can no longer cover ends at the start
  of its giver's turn, with nobody to blame. Without them the term isn't in the game's rules.
- What one is worth to a computer player (`TermValue`), and for how long it's lent (`AgreementLength`), the rule set says.
- `core-agreement` has to be in the game, as for any term that runs.
