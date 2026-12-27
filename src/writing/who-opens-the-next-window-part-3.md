---
title: "Who opens the next window? Part 3: the one that clears itself"
description: "A finished AI coding session can now clear its own window and take the next job. This part covers what changed in the work, why a window may be allowed to forget, and which half of it came from the platform."
date: 2026-12-28
order: 9
---

This series began with a chore. I run several AI coding sessions side by side, and I had to open a window for each one. [Part 1](/writing/who-opens-the-next-window-part-1/) described the arrangement. One coordinating session, the master, plans the work, keeps a board and checks what comes back. Each worker session builds one item in its own window. The master holds no authority of its own; whatever binds a worker traces back to something I said. [Part 2](/writing/who-opens-the-next-window-part-2/) asked whether the master could open those windows itself, and named five things it would need to run a whole sprint, most of them from the platform.

Version 1.6.0 of [AFK](/projects/#afk), the open-source workflow behind all this, came out on 27 December. It still cannot open a window. Instead the windows stay open, and a finished one can clear itself and take the next item.

Is that something new in Claude, or a rule of AFK's? The rule is AFK's. What makes it possible, a way for a plugin to act on the window it runs in, is Claude Code's, and it arrived in October and November.

## What changed in the work

**The windows stay open.** The first design had me open a window for every session and paste in its prompt. Since version 1.4.0, which came out two days after part 2, I can open a fixed set once, and approve once that a prompt the master sends there counts as pasted. After each item I still had to type `/clear`, the command that wipes a conversation. The master cannot change which model a window runs, so an item waits for a window with the right one.

**A finished window clears itself.** In 1.6.0 that typing can go too. When the master has accepted the work, the worker finishes its records and its window announces that it will clear in 20 seconds. Then it does, and the master sends the next item. This is off until the person switches it on, and it leaves the window alone if the records are not finished.

**A waiting window shortens its own conversation.** Compacting replaces a long conversation with a summary. Until now it happened when I typed the command, when the conversation reached a set size, or when it sat idle. A worker can now do it while it waits, for a test run for example. It must first name its branch, its revision, its open findings and what it is waiting for, and afterwards it reads its records again, because the summary does not count as a source. This is off by default too.

**The master goes on from two files.** In part 1, a full master wrote a handover prompt and I started the next one with it. A master with a fixed set of windows now keeps two short files instead, one for my standing rules and one for the state of the work, and a fresh conversation starts from those. This needs no setting. Letting the master clear its own window at a quiet moment does, and that is off by default. None of this gives the master a better memory. It gives it less to remember.

**Small risks can stay open.** Every review finding now gets one of four classes before anyone works on it. What could do serious harm, or goes wrong in ordinary use, is repaired if the change caused it or made it worse. A fix of a few lines goes in with it. The rest is written down with its trigger and left open. In the previous version, putting off a design-level finding stopped a change from merging by itself until the person had decided. The classes are on by default. A change that breaks what it was agreed to do cannot be filed as a small risk.

## Why a window may forget

Letting a program wipe its own conversation sounds careless. Accountants do something similar every year. After 30 June, a typical Australian business sets its income and expense accounts back to zero and starts again with only its balances carried forward. Nobody worries, because every entry is still in the ledger.

The same condition applies to a window. Scope, decisions, open findings and evidence belong in files. If clearing a window loses something that matters, the record was already incomplete, and the clear only made it visible.

AFK adds four safeguards.

- **The record comes first.** The window clears only if the worker's record says the work is complete or handed over, and no unsaved change is left in the folders it names unless that was handed over too. This is checked when the worker asks, and again just before the clear.
- **Twenty seconds.** Any message in that time keeps the window as it is.
- **A note, not a permission.** After the clear, a small file tells the master that the window is free, and nothing more. The next prompt counts there only because of my earlier approval, which the worker checks for itself.
- **Permission in writing.** Each setting that lets a window clear or compact itself needs a second line saying who allowed it, when, and in what words. Without that line it counts as not set. Only the person may write it.

Part 1 said that everything the master does is doctrine: a rule that agents follow only because they have read it. That is no longer the whole truth. The checks, the 20 seconds and the clear are carried out by a small program in the plugin. But all that program knows about the quality of the work is that the record says "complete". Whether the work deserves that word still depends on the worker that wrote it and the master that checked it. That only the person writes the permission is doctrine too. It is a sentence the agents are told to obey, and AFK has no lock on the file.

## Whose rule is it?

By Claude Code's own changelog, much of what this needs is not new. Background work has survived a clear since March, and sessions could already message each other in June. But neither a message nor a scheduled prompt can clear a window: the documentation says a `/clear` in either arrives as plain text.

The piece that made it possible is called mods: small programs in a plugin that run inside the session. They arrived on 1 October, and one of the things a mod can do is run a command "as if the person typed" it. That is how a window clears itself. AFK needs a version from 17 November or later (2.1.327), and its release notes say it was tried in VS Code and not in a terminal.

So mods had been out for two months when I published part 2, and a version AFK can use for almost three weeks. Part 2 mentions neither. I also found statements there that would mislead a reader. Three matter most, and the last two were already wrong when I published.

- **Renaming and starting sessions.** I wrote that Claude cannot rename its own session, and that no documented tool opens or renames one. Version 2.1.339, released on the date part 2 carries, lets Claude rename its session in the VS Code extension's new look. Claude can also propose a follow-up session there, which a person starts with one click.
- **The closest relative.** I called agent teams the closest relative of AFK's master. Projects is closer. It has been in beta since 17 September, and its coordinator can start a session for each piece of work by itself.
- **Ways to divide work.** I wrote that Claude Code offers two, subagents and agent teams. Its documentation lists five.

Here are part 2's five missing pieces as they stand today.

| Part 2 asked for | Claude Code today | AFK 1.6.0 |
| --- | --- | --- |
| A session life cycle, with limited permissions and a budget | Claude can propose a session, and Projects starts them. An agent team can limit a teammate's tools, which part 2 denied, but not set its permission mode at the start. The only cap I found for a single session works in runs without a window | A window can clear or compact itself, but not open another |
| Wake-ups that last | Scheduled tasks in the cloud or the desktop app need no open session | Nothing new: its wake-ups survive a clear, but not a closed window |
| A written delegation of authority | Claude Approvals, in beta, reads a policy file to decide who must approve a pull request | Settings that name who allowed them, and the four classes |
| Control points the agents cannot reach, such as a required check | Settings an organisation manages, with small additions since part 2. Claude Approvals can be a required check | Nothing |
| Succession | The Projects coordinator works from recent messages and saved notes, not its full history | Two files and one command |

Much of the middle column is older than part 2. Projects had a coordinator and a shared memory before AFK had a master at all. What I did not find in Claude Code is a rule for when a session has finished well enough to be forgotten.

## Two thoughts

**The button is not the rule.** Most accounting software will lock a period when somebody clicks the lock. It has no opinion on whether all the bills are in. The business decides who may click, and what has to be finished first. Mods are a button of that kind. The finished record, the 20 seconds and the line that names who allowed it are one user's rules for pressing it. Another team could reasonably choose different ones.

**Small risks have to be added up.** Leaving small risks open will look familiar to an auditor. An audit does not insist on correcting every small error. Those left uncorrected go on a schedule, and before signing, the auditor asks whether they are material together. AFK does the first half. It records each small risk, and the final report lists them. But it judges them one at a time, and no rule asks what ten of them amount to in the same piece of code. Several immaterial errors can make a material one. That gap is in my rule, so no platform will close it for me.

So who opens the next window? In Projects, the coordinator does. In AFK, mostly nobody. The old one writes everything down, forgets it, and starts again with complete confidence. Accountants do that on 1 July. Everyone else does it on 1 January, without the writing down.
