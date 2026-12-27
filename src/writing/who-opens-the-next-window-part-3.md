---
title: "Who opens the next window? Part 3: the one that clears itself"
description: "A finished AI coding session can now clear its own window and take the next job. This part covers what changed in the work, why a window may be allowed to forget, and which half of it came from the platform."
date: 2026-12-28
order: 9
---

This series began with a chore. I run several AI coding sessions side by side, and I had to open a window for each one. [Part 1](/writing/who-opens-the-next-window-part-1/) described the arrangement. One coordinating session, the master, plans the work, keeps a board and checks what comes back. Each worker session builds one item in its own window. The master holds no authority of its own; whatever binds a worker traces back to something I said. [Part 2](/writing/who-opens-the-next-window-part-2/) asked whether the master could open those windows itself, and named five things a platform would have to provide first.

Version 1.6.0 of [AFK](/projects/#afk), the open-source workflow behind all this, came out on 27 December. It does not open windows either. The windows stay open, and a finished one can clear itself and take the next item.

Is that something new in Claude, or a rule of AFK's? The rule is AFK's. What makes it possible, a way for a plugin to act on the window it runs in, is Claude Code's, and it has been there since October.

## What changed in the work

**The windows stay open.** The first design had me open a window for every session and paste in its prompt. Since version 1.4.0, which came out two days after part 2, I can open a fixed set once, and approve once that a prompt the master sends there counts as pasted. After each item I still had to type `/clear`, the command that wipes a conversation. The master cannot change which model a window runs, so an item waits for a window with the right one.

**A finished window clears itself.** In 1.6.0 that typing can go too. When the master has accepted the work, the worker finishes its records and its window announces that it will clear in 20 seconds. Then it does, and the master sends the next item. This is off until I switch it on. It cannot open a window, and it leaves the window alone if the records are not finished.

**A waiting window shortens its own conversation.** Compacting replaces a long conversation with a summary. Until now either I typed that command or Claude Code did it at a point of its own choosing. A worker can now do it while it waits, for a test run for example. It must first name its branch, its revision, its open findings and what it is waiting for, and afterwards it reads its records again, because the summary does not count as a source. This is also off until I switch it on.

**The master goes on from two files.** In part 1, a full master wrote a handover prompt and I started the next one with it. A master with a fixed set of windows now keeps two short files instead, one for my standing rules and one for the state of the work, and a fresh conversation starts from those. This needs no setting. A separate one, off by default, lets the master clear its own window at a quiet moment. None of this gives the master a better memory. It gives it less to remember.

**Small risks can stay open.** Every review finding now gets one of four classes before anyone works on it. Serious harm is repaired, and so is anything that goes wrong in ordinary use. A fix of a few lines goes in with them. The rest is written down with its trigger and left open. In the previous version, a structural finding that was put off held up an automatic merge until I had decided on it. The classes are on unless I switch them off, and they are no excuse for a change that breaks what it was agreed to do. That is always corrected.

## Why a window may forget

Letting a program wipe its own conversation sounds careless. Accountants do something similar every year. After 30 June, a typical Australian business sets its income and expense accounts back to zero and starts again with only its balances carried forward. Nobody worries, because every entry has already been posted.

The same condition applies to a window. Scope, decisions, open findings and evidence belong in files. If clearing a window loses something that matters, the record was already incomplete, and the clear only made it visible.

AFK puts four things around that condition.

- **The record comes first.** The window clears only if the worker's record says the work is complete or handed over, and each working copy the worker names is gone, clean or handed over. This is checked when the worker asks, and again just before the clear.
- **Twenty seconds.** Any message in that time keeps the window as it is.
- **A marker that reports and grants nothing.** After the clear, a small file tells the master that the window is free. The next prompt counts there only because of my earlier approval, which the worker checks for itself.
- **Permission in writing.** Each of these settings needs a second line saying who allowed it, when, and in what words. Without that line it counts as not set. Only the person may write it.

Part 1 separated mechanism from doctrine, meaning rules that agents follow because they have read them. The checks, the 20 seconds and the clear are mechanism: a small module in the plugin carries them out. But the module sees only that the record says "complete". Whether the work deserves that word still depends on the worker that wrote it and the master that checked it. That only the person writes the permission is doctrine too. It is a sentence the agents are told to obey, and AFK has no lock on the file.

## Whose rule is it?

Claude Code supplied the means. AFK wrote the rule for when to use them.

By Claude Code's own changelog, most of the means are not new. Sessions have been able to message each other since August, and background work has survived a clear since March. But neither a message nor a scheduled prompt can clear a window, because the documentation says a command in either arrives as plain text. The piece that made it possible is called mods: small programs in a plugin that run inside the session. They arrived in version 2.1.287 on 1 October, and one of the things a mod can do is run a command "as if the person typed" it. That is how a window clears itself. AFK's release notes ask for version 2.1.327 or later, and say it was tried in VS Code and not in a terminal.

So the decisive piece had been available for two months when I published part 2, and part 2 does not mention it. Reading the documentation again on 27 December, I found three other statements there that would mislead a reader today.

- **Renaming and starting sessions.** I wrote that Claude cannot rename its own session, and that no documented tool opens or renames one. Version 2.1.339, released on the date part 2 carries, lets Claude rename its session in the VS Code extension's new look. Claude can also propose a follow-up session there, which a person starts with one click.
- **The closest relative.** I called agent teams the closest relative of AFK's master. Projects is closer. It has been in beta since 17 September, and in it a coordinator starts a thread for each piece of work.
- **Two shapes.** I wrote that Claude Code offers two ways to divide work among agents. Its documentation lists five.

Here are part 2's five missing pieces as they stand today.

| Part 2 asked for | Claude Code today | AFK 1.6.0 |
| --- | --- | --- |
| A session life cycle, with limited permissions and a budget | Claude can propose a session, and Projects starts threads itself. An agent team can limit a teammate's tools, but not its permission mode. The one spending cap I found is for runs without a window | A window can clear or compact itself, but not open another |
| Wake-ups that last | Scheduled tasks in the cloud or the desktop app need no open session | Nothing new: its wake-ups survive a clear, but not a closed window |
| A written delegation of authority | Claude Approvals, in beta, reads a policy file to decide who must approve a pull request | Settings that name who allowed them, and the four classes |
| Control points the agents cannot reach | Settings an organisation manages. I found nothing new since part 2 | Nothing |
| Succession | The Projects coordinator works from recent messages and saved notes, not its full history | Two files and one command |

Much of the middle column was there before part 2 as well. Projects had a coordinator and a shared memory before AFK had a master at all. What I did not find in Claude Code is a rule for when a session has finished well enough to be forgotten.

## Two thoughts

**The button is not the rule.** Accounting software will lock a period when somebody clicks the lock. It has no opinion on whether the accruals are in. The business decides who may click, and what has to be finished first. Mods are a button of that kind. The finished record, the 20 seconds and the line that names who allowed it are one user's rules for pressing it, and another team could reasonably choose different ones. Part 2 expected the platform to take over the plumbing and leave the doctrine to its users. One release is thin evidence, but it points that way.

**Small risks have to be added up.** The four classes will look familiar to an auditor. An audit does not insist on correcting every small error. Those left uncorrected go on a schedule, and before signing, the auditor asks whether they are material together. AFK does the first half. It records each small risk, and the final report lists them. But it judges them one at a time, and no rule asks what ten of them amount to in the same piece of code. Several immaterial errors can make a material one. That gap is in my rule, so no platform will close it for me.

So who opens the next window? Mostly, nobody. The old one checks that everything is written down, forgets the whole year, and starts again with complete confidence. Accountants call that 1 July. Everyone else calls it 1 January.
