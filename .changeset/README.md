# Changesets

Every pull request that changes the published `oruntime` package must include a
changeset. Create one with:

```bash
pnpm changeset
```

Choose the appropriate semantic version bump and describe the user-facing
change in English. Documentation-only, test-only, and CI-only pull requests do
not require a changeset.

After a pull request is merged into `main`, the release workflow opens or
updates a version pull request. Merging that version pull request publishes the
package to npm through OIDC trusted publishing and creates the corresponding
Git tag. No npm access token is used by the release workflow.
