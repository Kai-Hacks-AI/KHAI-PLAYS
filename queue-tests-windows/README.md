# A test of the queues that fails on Windows

**Only the test is wrong. The check itself refuses such a path everywhere.** The Impresario found it on Windows after #615 had landed (1687).

**What happens:** the test wants to see `Delivery/Items/company/8/1.md` refused, with capital letters. It wrote the file to the disk first. On Windows it then lands in the folder `delivery/items` that is there already, Git records the small letters, and the check rightly lets a proper record pass.

**Can such a path reach the check for real?** Yes, from a computer that tells the letters apart, and then it is refused. The check reads the names out of Git and never from a disk, so it doesn't matter where it runs.

**`core.ignorecase false` alone wouldn't help.** The folder on the disk still has small letters, and Git reads its name from there.

**The repair:** the tests of both queues put their files straight into Git, with exactly the name they want to try. [`1-letter-case.patch`](1-letter-case.patch) changes one file, `delivery/queue-fixture.mjs`. The check and the tests themselves stay as they are.

**It isn't urgent.** GitHub runs these tests on Linux, where they pass. It fits on `726d6e0`, and also after every other step [on the road](../road-after-company/README.md#the-queues-first-1650), so it can go whenever a small pull request suits.

```
Branch: rigging/letter-case
Title:  RIG: the tests of the queues don't depend on the letter case of a disk
```
