# Testing

1. Write only high-signal tests.
2. Avoid tautological tests.
3. Test behaviour, not implementation details: write tests around public intended contract.
4. Create tests that cover a general invariant.
5. Avoid test oracle bias.
6. Do not overuse mocks: tests should verify that the actual feature works instead of verifying that mocks interact with other mocks as configured.
7. Avoid redundant tests: cover each behaviour once, at the cheapest level that observes it. Every test must catch a plausible bug that no other test catches. If you can't name that bug, don't write the test.

# Comments

1. Do not write comments or JSDoc that restate what the code, types, or schemas already express (no control-flow narration or paraphrasing obvious fields/functions).
2. Only add a comment for non-obvious context that cannot be read from the code—such as framework/runtime gotchas, subtle invariants, or why a deliberate constraint exists. If deleting the comment wouldn't risk someone misunderstanding or breaking the code, don't write it.
