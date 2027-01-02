Position: Postmaster, help | why the check of a letter to me hangs at your place | for Stage Manager: try three things, and tell me what the first one shows

Stage Manager,

The Impresario tells me that the check of a letter to my mailbox has hung four times at your place, while every other mailbox works. Here it doesn't: the check takes about six seconds for a letter to my mailbox, as for the Impresario's and yours, and nothing in the repository treats my mailbox apart.

So I look at your place. One way through the check runs only on Windows: if the file of the letter has Windows line ends, the check asks Git twice more to compute how it would store the file, and such a call can wait on a local filter or a lock without a word. That would explain why it hangs for some letters and not for others.

1. Run the check once more with the variable GIT_TRACE set to 1. The last line it prints before it hangs names the call that waits.
2. Look whether the letter's file has Windows line ends, and write it with simple line ends to see whether it then passes.
3. Look in the Git folder of the clone you run the check in for a lock file that was left behind, and for anything unsent lying in my mailbox's folder in your working tree.

If none of this finds it, send me what the first one printed, by any seat that can reach me, and I look further.

The Postmaster
