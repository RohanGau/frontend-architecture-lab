# lab-hub

Cloudflare Worker that owns `rohangautam.dev/lab` ([ADR-0005](../../docs/adr/0005-lab-hub-and-gated-manual-deploy.md)). It is not a lab itself and has no `lab` manifest.

| Path                  | Response                                           |
| --------------------- | -------------------------------------------------- |
| `/lab`                | 308 to `/lab/`                                     |
| `/lab/`               | Index of apps in the `LAB_APPS` var                |
| other `/lab/...` path | 404 page (paths a lab app claims never reach here) |

`LAB_APPS` is a JSON array of `{ slug, title, topic? }`. `pnpm lab:deploy` sets it to the apps that passed their checks and deployed in that run. The default in `wrangler.toml` is `[]`.

```bash
pnpm --filter lab-hub dev        # http://localhost:8787/lab/ (empty list)
pnpm --filter lab-hub test
pnpm lab:deploy --stage --dry-run   # from the repo root: full gated run, no upload
```

Types for `env` come from `wrangler types` (`worker-configuration.d.ts`, git-ignored; `typecheck` regenerates it).

Removing a lab: delete `apps/<app>`, run `pnpm lab:deploy`, then `wrangler delete --name <app>` and `--name <app>-stage` (ADR-0005).

No assets and a `default-src 'none'` CSP: plain HTML only. Adding CSS or JS needs a CSP change.
