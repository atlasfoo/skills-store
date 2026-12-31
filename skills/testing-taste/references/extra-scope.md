# Extra scope: pipelines, infrastructure and tooling

This applies to CI/CD workflows, release scripts, infrastructure as code, container and build files, linters, hooks and repository tooling.

## Why the default is not to test it

What makes this code fail is almost always the real platform: permissions, event semantics, caches, quotas, credentials, other people's state. A local suite can't reproduce any of that, so it ends up checking the text of the file against a second copy of the text.

A real case: a daemon with about 2,200 lines of product code had 1,400 lines of release pipeline and 4,200 lines of tests for that pipeline. They parsed the workflow YAML to assert trigger names and `if:` guards, faked the GitHub API and the compiler, and checked that the test folder was excluded from the test command. They had their own CI workflow. Every edit to the pipeline had to be made twice, and the suite's own README admitted that it did not establish what GitHub would do.

## Is there a doctrine?

The project has one for this kind of artifact if you can answer yes to all of these from something written or agreed, not from your own reasoning:

1. **Scope**: does it say which artifacts are tested and which are not?
2. **Tool**: does it name an established tool for that artifact, and not a parser written for the occasion?
3. **Reality**: do the tests run the artifact (apply it to a disposable environment, build the image and use it) and not compare its text?
4. **Observable failure**: does a red test mean something that a user of the pipeline or infrastructure would notice?
5. **Cost**: is it clear when they run, and is the test code smaller than what it protects?

Existing tests of this kind with nothing written behind them are not a doctrine. Don't extend them. Point them out.

## Without a doctrine

Don't write tests. Verify the change with the tool's own means, and tell the user what you ran:

| Artifact | Verify with |
|---|---|
| CI workflows | The platform's linter (for example `actionlint`), then a real run on a branch |
| Shell scripts | `shellcheck`, then one run against a temporary directory |
| Infrastructure as code | Format, validate and `plan` or `preview`, reviewed by a person |
| Container images | Build it, start it, call its health check |
| Kubernetes, Helm | Lint, template, server-side dry run |
| Release process | A dry run or a pre-release version |

Don't run anything that changes a shared environment without the user's agreement.

If the user explicitly asked for tests here, answer before writing any: say that the project has no doctrine for this, say what native validation gives them, and offer to agree on a doctrine using the five points above. If they still want tests, that is their decision. Keep them to behaviour that can be run.

## When the pipeline has become a program

If a release script has enough logic that you want to test it, treat that as the finding. In order of preference:

1. Replace the logic with an established tool.
2. Reduce it until reading it is enough.
3. Recognise it as a product: its own entry point, its own section in the doctrine, and the same rules as any other code (integration first, black box, real git repositories in temporary directories).

The third option is the user's decision, because it means maintaining a second product.
