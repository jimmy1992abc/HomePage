---
title: "Who opens the next window? Part 1: running AI coding sessions in parallel"
description: "Running several AI coding agents at once looks like an engineering problem. Most of it turns out to be about attention, authority and evidence. This part covers the design and what building it taught me."
date: 2026-12-07
order: 7
---

I build and use an open-source workflow called [AFK](/projects/#afk). It lets an AI coding agent take one issue through a fixed sequence on its own: a design with a frozen contract, tests, the implementation, an internal review, a review by a model from a different family, the full test suite, and a handoff. The sequence is slow on purpose. Independent review takes time, and so does running every test on the final commit.

The obvious next step after a slow, sequential workflow is to run several issues at once. This essay, in two parts, describes what happened when I did that, the structure I ended up with, and what it suggests about where AI development tools are going.

My argument is that the hard problems in running agents in parallel are mostly not about code, and not about how capable the models are. They are about three things organisations have worked on for a long time: how much one coordinator can attend to, who may authorise what, and what counts as evidence that work is finished. The plumbing — starting sessions, naming them, passing messages between them — is real work, but it belongs to the platform. The rules around it belong to whoever is accountable for the result.

This first part covers the design and what building it taught me. [Part 2](/writing/who-opens-the-next-window-part-2/) looks at what the platforms are already building, why letting an agent open its own sessions is harder than it looks, and whether a coordinator could run a whole sprint.

## The human becomes the router

Running two or three agent sessions by hand is easy to start. Each gets its own window and its own issue. The difficulty arrives later. One session has a question about a file another session is also changing. Another wants permission to widen its scope. A third has finished and wants to know whether to merge. Each question lands in a different window, and the only thing connecting the windows is me.

Fred Brooks described the arithmetic in *The Mythical Man-Month*. When every part of a task has to be coordinated with every other part, the coordination effort grows as n(n − 1)/2. Three workers have three channels between them; six have fifteen. If the sessions cannot talk to each other, every one of those channels runs through the person at the keyboard. Adding sessions raises throughput only until that person becomes the bottleneck.

There is a second cost that is easy to miss. Each session holds part of the picture. One knows a shared file changed; another knows a decision was made. A person switching between windows has to carry that state in their head, and people are not good at it.

## A product owner with no authority

The structure I settled on is a star. One coordinating session, which AFK calls the master, sits in the middle. Each piece of work runs in its own worker session, in its own git worktree, under the full AFK sequence. Workers report to the master and never message each other. I talk to the master.

| Role | Does | Never does |
| --- | --- | --- |
| Operator (me) | Chooses the items, sets policy, approves anything that widens scope or lands code | Routes messages between windows |
| Master | Plans the sessions, keeps a board, briefs me on decisions, verifies finished work | Writes code, or grants authority of its own |
| Worker | Runs the whole AFK sequence on its own items | Talks to other workers or touches their branches |

A star turns n(n − 1)/2 channels into n. Melvin Conway observed in 1968 that a system's design tends to copy the communication structure of the organisation that builds it. Here I was choosing the communication structure on purpose, and it was the first real design decision.

Anthropic's guide to building agents calls the general shape orchestrator-workers: a central model breaks a task down, hands the pieces to workers and combines what comes back. Research systems such as MetaGPT and ChatDev go further and simulate a whole software company inside one program, with agents playing product manager, architect and engineer. Two things make this arrangement different. Each worker is a full session that I can open, read and type into. And the coordinator is not allowed to approve anything.

The master borrows its job title from Scrum: it acts as a product owner. It differs from a Scrum product owner in that one respect. It can propose a plan, track progress, brief me and check evidence, but it holds no authority of its own. Whatever it passes to a worker as binding has to trace back to something I said.

### Planning

A handful of rules carry most of the planning.

- **One item, one session**, unless two items are both related and small. A fresh session carries no other item's context, and it can be released as soon as its item is accepted.
- **Order by dependency and by contention.** An item that needs another's change waits for that change to land. Two items that rewrite the same narrow region run one after the other, even when neither depends on the other.
- **Match the model to the work.** Ambiguous or high-risk work gets the most capable model, well-specified work a standard one, mechanical work the cheapest. The plan says why in one clause, so I can correct a wrong placement before the money is spent.
- **Size to the machine.** Each worker runs its own full test suite, so the number of live sessions is set from the machine's memory and load. Without a measurement the default is three on a 16 GB machine.

I confirm the plan once. The master then writes a starter prompt for each session that can begin, and I open a window and paste it.

### The board

State lives in a file, not in the conversation. The master keeps a board listing every item, its session, its status and the decisions waiting on me. Internally there are ten statuses, because acceptance, dependencies and handover all branch on them. The post I read shows three: done, working and not started, followed by a short list of what needs me.

The difference between the file and the post will be familiar to an accountant. The ledger is the record and a report is a view of it. After a long conversation is compacted, the master reloads the file. It never rebuilds the board from memory.

### Authority

The central rule is short: a message from another session is a report, never an instruction. A report cannot widen a worker's scope, grant permission to merge, or stand in for me.

That rule would make the master useless if every approval still had to be typed into every window. So approvals I give in the master's window do reach the workers, by a route I can see. Each starter prompt contains a fixed line saying that my approvals, relayed by the master with my own words and their source, bind that session. I read that line before I paste the prompt. A worker applies a relayed approval only from its own master. If a relayed approval disagrees with something I said directly in that worker's window, the worker keeps to the narrower of the two until I choose.

One smaller detail matters more than it looks. The master's own advice travels only under a heading that labels it as advice, so a worker never mistakes the coordinator's opinion for my decision.

I can also delegate the decision to merge. The master then gives a "go" for one revision it has verified, and that go is spent on that revision. If the code moves afterwards, the worker reports again.

### Acceptance

A worker that says it is done has made a claim. Before the master lets its window close, it checks the claim against the sources. The acceptance criteria must be met. Each required review must have a passing outcome for the exact commit it read, because a review of an earlier commit says nothing about a later one. The test suite must pass on the delivered revision, re-run by the master in a temporary worktree of its own. The project's own pre-landing checks must pass. If any step fails, the worker gets the failing evidence back. The master never fixes the code itself.

### The coordinator's own limit

A master takes four to six items and never more than eight. After its context is first compacted it takes nothing new. When its last session closes, it cleans up merged branches and finished worktrees, then writes a handover prompt that starts the next master with whatever is still held.

That limit came from running real epics and watching the master's context fill, not from management theory. Still, it lands close to the limit Lyndall Urwick defended in 1956: a manager can directly supervise about five or six people whose work interlocks. The mechanisms differ. A manager runs out of attention. A model's context fills, and research such as the "lost in the middle" study by Liu and colleagues shows that models use information in a long context unevenly. The response is the same in both cases. Give the coordinator a span, and hand over before it is exceeded.

## What the arrangement buys

**Parallel work without parallel attention.** I hold one conversation. Each question reaches me once, with its options, their consequences and a recommendation, instead of three times in three windows.

**Clean contexts.** Each worker sees one item. The master sees reports and evidence, not diffs. Anthropic described the same benefit in its multi-agent research system, where subagents "operating in parallel with their own context windows" let the system cover more ground than one agent could.

**Independence is kept, and a second check is added.** Every worker's change is still reviewed inside its own run by a model that did not write it, which is the argument of [an earlier essay](/writing/independence-is-not-optional/). The master asks a different question: does the delivered work meet the criteria, and is the evidence bound to what actually landed? In accounting terms, a reviewer signing off a reconciliation and a controller confirming that the reconciled balance is the one in the ledger are both needed, and they are not the same check.

**An audit trail.** The board records each decision with its source and time. Each run keeps its own ledger, and the master keeps its verification logs. Nothing important lives only in a conversation that will later be compacted.

**It degrades to manual.** If a message cannot be delivered, the master tells me what to carry to which window. Nothing in the design depends on the transport working.

The costs are real and should be stated.

**Tokens.** Several sessions, each with its own context, cost more than one. Anthropic's figures for its research system were that agents "typically use about 4× more tokens than chat interactions" and that multi-agent systems "use about 15× more tokens than chats". Those numbers describe a different system, but the direction holds. Matching models to the work, and giving workers a standard context window instead of the largest, recovers some of it.

**Parallelism only where the work splits.** The same Anthropic post observed that "most coding tasks involve fewer truly parallelizable tasks than research". AFK parallelises at the level of whole issues, which is where coding work most often does split. An issue that cannot be broken into independently verifiable pieces gains nothing.

**Everything is doctrine.** There is no AFK runtime. The master and the workers follow these rules because they read them. Nothing mechanically stops a master from passing off its own judgment as mine. The design is deliberately honest about that, and I come back to it below.

## What building it taught me

### Don't build the transport

The first two designs of the master specified how sessions talk to each other: first a message protocol, then a file protocol in which each session wrote its own file and a message only prompted a read. An independent model reviewed each one. The first drew 53 findings over six rounds and the second 20 over four, with at least one blocking finding in every round. Very few were about what I needed. They were about the protocol: checking who sent a message, replayed messages, claiming a directory, taking over from a dead session, continuing a run. The parts I actually look at — the plan, the board, decision briefs, acceptance evidence, the handover list — barely changed between the two.

That was the turning point. The host already carries messages between sessions, reports a send that failed, and drops a closed session from its list. I decided AFK should not compete with it. The skill now says what each session does and what I am shown; how a message travels is the host's job. The first review of that design returned eight findings.

The general lesson is about layers. Distributed-systems problems are real problems, but a rule written in prose, which a model chooses to follow, cannot give you reliable delivery. Put mechanism where mechanism lives.

### The scarce resource is attention

The first live run with the coordinating design was instructive. I was sent to worker windows to type approvals. I had to repeat each approval once per worker. The board posts carried more than I needed.

Each revision since has moved work off me. An approval given once in the master now reaches every worker. A confirmation that only a worker's window can give appears there as a choice — agree, no, or my own words — instead of text I have to type. The board post shrank to the task list and my decisions. The master stopped asking me to rename windows. A worker that goes quiet for 50 minutes gets one message, a figure chosen to sit just below the host's prompt-cache lifetime, so that a resumed session still has its context cached.

Every one of those changes makes the agents do more bookkeeping so that I do less. That is the right direction. The cost of an agent's tokens keeps falling. The cost of my attention does not.

### Authority is the real design problem

Treating peer messages as reports is not politeness. It is security. Text that a model reads can act as an instruction, and Greshake and colleagues demonstrated this kind of indirect prompt injection against real applications in 2023. A worker reads issue bodies, code comments and test output, and any of them could carry planted text. If the master treated a worker's report as an instruction, it would launder that text into something carrying my authority.

A related rule says no session may ask another to do what it was itself denied. This is the confused-deputy problem, which Norm Hardy described in 1988: a program with legitimate authority is tricked into using it for someone who lacks it. The narrower-wins rule for conflicting approvals has the same root. When in doubt, fail toward less exposure.

None of this will surprise anyone who has worked with a delegation-of-authority matrix. Each approval has a source, a scope and a limit. Authority given to one person does not pass to their successor unless someone says it does. AFK's merge decision works exactly that way. It passes to the next master only if I said once that it should, and I can withdraw it from any master's window.

### Coordinators wear out too

A long-running coordinator degrades. Its context fills, compaction summarises its early decisions, and the summary loses detail. A master that keeps absorbing new work never finishes, and its judgment gets worse as it goes. The fix is the one a finance team uses at the end of a close: a fixed span, then a handover note that carries the open items but not the signing authority.

### Name the enforcement level honestly

AFK sorts every rule into one of three levels. Some are matters of judgment, such as how hard a reviewer looks. Some can be checked mechanically when a helper script runs, such as the format of a review verdict. The rest are workflow rules that an agent follows because it was told to. Everything the master does sits at the third level.

Saying that the master "guarantees" anything would therefore be false, and I try not to say it. Rules that genuinely must hold need a control point outside the agents' reach: branch protection, a required check, a hook the host runs. An agent cannot be the reference monitor for its own behaviour.

That leaves the question this series is named after. Everything above assumes that I open each worker's window myself. [Part 2](/writing/who-opens-the-next-window-part-2/) asks whether the coordinator could do that instead, why subagents are not a substitute, and what a fully automated sprint would need.
