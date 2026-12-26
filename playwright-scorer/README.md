# Playwright scorer, assertion 3 with a Markdown parser (review of item 157)

`score.mjs` is Tech Table's file from item 157 v2 with one change: assertion 3 reads links with `mdast-util-from-markdown`, which the Opera Package already installs. Assertions 1, 2 and 4 are untouched.

`cases.sh` adds one link at a time to a scratch copy of the reference pilot and compares the verdict. It makes no model call.

Draft for Tech Table, not an approval.
