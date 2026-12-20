# Pragmatic software architecture ("just enough" up-front design)

- **Slug:** `pragmatic-architecture`
- **Curriculum:** `docs/curriculum/roadmap.txt`, section "Special Topic: Pragmatic Software Architecture ("Just Enough" Up-Front Design)"
- **Work lives in:** `docs/` here: [ARD.md](../ARD.md) (drivers), [architecture.mmd](../architecture.mmd) (C4 L1-L2); the subject is this repo and the `/lab/<app>/` platform
- **Status:** in progress

## Goal

Decide how much design to do before code by naming the drivers and the few costly-to-reverse decisions of the lab platform, then prove the riskiest assumption with a throwaway PoC.

## Steps

### 1. Identify architectural drivers (Agent drafted, You confirm)

Top quality attributes and irreversible decisions for the lab platform, drafted in [ARD.md](../ARD.md) (business goals, hard constraints, 3 ASRs, 5 ranked sliders).

**Result:** Draft exists. Top 3 attributes by the proposed order: maintainability, initial load performance, developer experience. High-cost decisions, each already an ADR: one Worker and one zone route per app on the production origin ([ADR-0004](../adr/0004-labs-mount-under-lab-path.md)); CI deploys by branch through GitHub Environments ([ADR-0006](../adr/0006-deploy-from-ci-by-branch.md)). Waiting on the user: confirm the slider order (see below).

### 2. Draw C4 Context and Container diagrams (Agent)

**Result:** [architecture.mmd](../architecture.mmd): 52 lines of Mermaid `C4Container`, with labels on every relationship; includes `/lab/<app>/`, `lab-hub`, `/dsa/`, `/js/` sibling sites and the GitHub Actions deployer. Detail in [c4-visualization.md](c4-visualization.md).

### 3. Build a throwaway PoC of the riskiest assumption (Agent, once the risk is chosen)

The risk list is [RISKSTORMING.md](../RISKSTORMING.md); its top exposure is risks 2 (bad lab reaches production) and 6 (zone route overlap). Risk 2 now has a partial mitigation that is not a PoC but a gate: a post-deploy smoke test.

**Result:** Not started; the user picks the risk after the riskstorming session. Evidence that already exists for risk 2: `pnpm smoke --prod` returned `ok` for `https://rohangautam.dev/lab/` and `https://rohangautam.dev/lab/react-app/` on 2026-12-20 (`scripts/smoke.mjs`, URLs built from the lab manifests).

### 4. Review and next topic (You)

**You:** read [ARD.md](../ARD.md) and [RISKSTORMING.md](../RISKSTORMING.md), then say which risk to prototype.

**Result:**

## Waiting on the user

- Confirm or reorder the five sliders in [ARD.md](../ARD.md).
- Pick the riskiest assumption for the PoC.

## Takeaways

_Fill in after step 4, in your own terms._

## Log

- 2026-12-20: note created from existing ARD, C4 and ADR evidence; next: user confirms slider order and picks the PoC risk.
