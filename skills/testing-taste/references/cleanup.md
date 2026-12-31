# Cleaning up a suite

The goal is a smaller suite that protects **more** of the product. Deleting is easy. What makes it safe is knowing, for each test, which rule disappears with it.

Two agreements apply throughout:

- **Show the plan before deleting.** The user approves it, unless they already told you to go ahead.
- **Don't change product code** while cleaning. If you find a bug, or need a seam to be able to test from outside, report it or ask.

## 1. Take the baseline

Work on a clean tree, so that everything can be reverted. Run the suite with the project's command and record the result, the duration and any test that was already failing. If it can't be run, say so: without it you can't show that the cleanup is safe.

Then get the inventory, which needs only Python 3:

```sh
python3 <skill-dir>/scripts/suite_inventory.py <project-root>
```

It reports test lines against source lines, how much of that is extra scope, and the files with the most suspicious signals. The signals come from text patterns. They tell you **what to read first**, not what to delete, and a file without signals can still be bad (disguised mocks and schema echoes are hard to detect).

## 2. Write down the rules

Before judging the tests, list the business rules of the product from its requirements, documentation, entry points and domain code. Next to each, note the test that protects it. This gives you the two answers that matter: rules with no protection, and tests with no rule.

## 3. Give each test a verdict

Read the tests, starting with the largest and most suspicious. `anti-patterns.md` has the catalogue and its exceptions. For a large suite, give verdicts by file or group.

| Verdict | When | Action |
|---|---|---|
| **Keep** | Protects a rule from outside | Improve the name if it doesn't state the rule |
| **Replace** | Protects a real rule from inside, with internal mocks | Write the wide test, then delete all those it makes redundant |
| **Decouple** | Checks real behaviour but depends on a default setting or on copy | Set the value or content in the test. Don't just update the expected number or text |
| **Merge** | Several tests cover the same path | One test, or one table |
| **Delete** | Protects no rule: echoes, tool tests, finished migrations, duplicates | Delete without replacement |
| **Decide** | Extra scope with no doctrine, or a purpose you can't establish | Ask the user, with a recommendation |
| **Missing** | A rule with no test | Write it, starting with money, permissions, data loss and state changes |

If you don't know why a test exists, look at the history of the file before giving it a verdict. "I don't understand it" leads to **Decide**, never to **Delete**.

## 4. Agree on the plan

Present it briefly: baseline numbers, what stays, what gets replaced by what, what is deleted and why, which rules are missing, and the decisions that belong to the user. For deletions, state what is lost, even when the answer is "nothing".

If many tests patch settings or depend on the real ones, put a test configuration in place first (`boundaries.md`). It often removes more mocks than rewriting tests one by one.

If the project has no doctrine, propose one, because otherwise the suite will grow back the same way. Propose it in the plan or the final message, and don't create the document: permission to clean up or delete tests doesn't cover setting the team's rules. Write it (`doctrine.md`) only if the user asks for it or accepts.

## 5. Carry it out, in this order

1. Write the wide tests that replace the old ones, and the missing ones.
2. Prove that each can fail: break the rule, see red, restore the code.
3. Only then delete the tests they replace.
4. Delete those that need no replacement.
5. Remove what is left orphaned: fixtures, helpers, fakes, development dependencies, CI jobs, scripts, and documentation that mentions them.

Go capability by capability, with the suite green after each one. Don't commit unless the user asks. If they do, keep separate commits for replacing and for deleting, because that makes the review possible.

If a missing test reveals that the product breaks the rule, that is a finding: report it. Don't adjust the test so that it passes.

**Coverage.** The figure may go down after removing filler. Don't write new filler to recover it, and don't lower a threshold on your own. Tell the user which lines lost coverage, whether any rule lives there, and let them decide.

## 6. Report

Compare before and after: test lines, number of tests, duration, and rules protected. Add what you left out and the decisions that are still open. If something wasn't run or verified, say so.

When you explain what was removed, name what was really there, taken from the files or the diff and not from the catalogue of anti-patterns.
