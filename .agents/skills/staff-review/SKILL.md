---
name: staff-review
description: Reviews a topic note, design, ADR, diagram or proposal the way a staff engineer would, checking drivers, alternatives, evidence, reversibility and scope, and returns a short verdict with the top findings. Use before marking a topic done, before accepting an ADR, when the user pastes an AI-generated or third-party proposal, or when asked for feedback.
metadata:
  repo: frontend-architecture-lab
---

# Staff review

Review the artifact, not the author. Verify claims against the actual repos before judging them; a review that repeats a false claim is worse than none.

## Check, in this order

1. **Problem and drivers**: is the problem stated, and are the 2 to 4 drivers that decide it named (latency, team size, reversibility, cost)?
2. **Facts**: do the referenced files, routes, configs and versions exist as described? Open them.
3. **Alternatives**: were at least two real options weighed, including doing nothing? Is the choice the least worst for these drivers?
4. **Evidence**: are performance, size and accessibility claims backed by before/after numbers with conditions (`perf-audit`)?
5. **Scope**: is it the smallest thing that answers the question? Flag up-front scaffolding, speculative abstractions and shared code with one user.
6. **Reversibility and risk**: what breaks if this is wrong, and how would we notice? Single points of failure, same-site cookies, secrets in the client, coupling across repos.
7. **Learning**: for topic notes, do the takeaways show understanding (why), not just activity (what)?

## Output

```
Verdict: ship | ship with fixes | rethink

What is right (1 to 3 bullets)
Findings, most important first (max 5): <issue> → <concrete fix> [file or line]
One question worth thinking about (optional, for learning)
```

Keep it under 25 lines. Do not rewrite the artifact unless asked; if fixes are trivial and within the current task, apply them and say so.
