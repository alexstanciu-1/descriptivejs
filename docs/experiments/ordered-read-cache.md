# Ordered dependency reads on keyed price cards

The published runtime at `71dce1d` collects the properties read by each
binding and drops subscriptions that disappear on reevaluation. Keep this
behavior. An experimental cache remembered up to 32 reads, including repeated
reads of the same property. A matching sequence reused the subscriptions. A
mismatch or an evaluation ending early fell back to the full set comparison.

## Mixed workload

In WSL Chromium 149.0.7827.55, 96 keyed cards displayed a quantity-adjusted,
discounted, taxed and rounded price. Each refresh supplied fresh records with
the same keys, rotated the list by 17 places or reversed it, and switched every
card between its regular price and its sale price. Each subsequent edit
transaction changed the active price on all 96 cards.

| Edit transactions after each reorder | Published (ms) | Candidate (ms) | Paired rounds faster |
|---:|---:|---:|---:|
| 0 | 1.65 | 1.41 | 5/8 |
| 1 | 2.55 | 2.36 | 6/8 |
| 2 | 3.54 | 3.47 | 5/8 |
| 3 | 4.63 | 4.31 | 6/8 |
| 4 | 5.62 | 5.43 | 5/8 |
| 8 | 9.90 | 9.26 | 6/8 |
| 16 | 17.79 | 16.89 | 6/8 |

Times are medians of eight page averages per implementation. Each average
covers four rotations and four reversals for that edit count. The variants
alternated running first. The timer summed the synchronous refresh and edit
transactions. It excluded preparation of the inputs, verification, frame
waits, and subsequent rendering.

Both versions retained row, price-cell and reactive record identity.
Separate instrumented checks counted 96 full price-binding comparisons on
each branch-switching reorder in both versions. Each subsequent full-grid
edit took 96 comparisons in the published version and zero in the candidate.
Editing the inactive prices caused zero price-binding runs and zero text
writes in both versions.

The cache saved dependency work on the first stable edit, but even 16 edits
did not yield a repeatable timing threshold. Keep it experimental. Its
per-binding memory cost was not measured in this run.
