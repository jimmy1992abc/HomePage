---
title: "Who opens the next window? Part 2: what the platform should own"
description: "An AI coding agent can start subagents but not new sessions. That limit is about authority more than technology, and a fully automated sprint needs more than a better model."
date: 2026-12-07
order: 8
---

In [part 1](/writing/who-opens-the-next-window-part-1/) I described how I run several AI coding sessions at once. One coordinating session, the master, plans the work, keeps a board, briefs me on decisions and verifies what the worker sessions deliver. It holds no authority of its own. A message from another session is a report, never an instruction, and anything binding traces back to something I said. The transport between sessions belongs to the host, not to my workflow.

One part of that design is still manual. I open every worker's window myself. This part asks why, what the platform already provides, and what it would take for a coordinator to run a whole sprint.

## Will Claude Code build this itself?

In large part it already has. As of December 2026, Claude Code documents several of the pieces AFK's master relies on or works around.

- **Subagents** run inside a session, each with its own context window, and return a summary to the agent that started them.
- **Cross-session messaging** lets one session message another on the same machine. An idle session starts a turn when a message arrives; a busy one reads it between tool calls.
- **Session names** are set by the person, with a launch flag or a rename command typed in that session.
- **Built-in worktrees** let several sessions work in one repository without editing each other's files.
- **Automatic continue** picks an open interactive session back up after a usage limit resets.
- **Agent teams**, marked experimental and off by default, are the closest relative of the master. A lead session starts teammates, gives them a shared task list and coordinates their work.

Two things stand out. The first is that the host and AFK draw the authority line in the same place. The documentation says a message from another session "never counts as your consent", so it cannot answer a permission prompt, and that Claude is instructed never to ask another session for an action that was denied in its own. In the auto permission mode, an approval claim relayed from another agent is treated as untrusted input. AFK's rule started from that documented behaviour and extends it from permission prompts to scope, policy and the decision to merge. I take the agreement as a sign that the line is structural rather than a matter of taste.

The second is where the designs differ, because the differences are choices. Claude Code offers two shapes of its own, subagents and agent teams, and AFK's master is a third.

| Question | Subagents | Agent teams (experimental) | AFK master |
| --- | --- | --- | --- |
| Who talks to whom | Each returns a result to the agent that started it | Teammates message each other directly | Workers talk only to the master |
| Shared state | Nothing but the returned result | A task list teammates claim work from | A board only the master writes |
| Starting a worker | The parent starts them | The lead starts teammates without asking | The person opens each window |
| Permissions | The parent's permission mode by default | Teammates start in the lead's permission mode | Each window keeps its own; approvals are relayed with their source |
| Succession | They belong to the parent's session | The lead is fixed for the life of the session | A full master hands over to the next |
| When work is done | The parent receives a summary | A teammate marks its task complete, and a hook can refuse it | The master verifies evidence before a window closes |

The documentation also gives advice that could come from a management textbook. It suggests starting with three to five teammates, warns that coordination overhead grows with team size, notes that the lead can decide the team is finished before every task is done, and says that letting a team run unattended for too long increases the risk of wasted effort.

My expectation, offered as opinion, is that the host will keep absorbing the plumbing: starting, naming, messaging, waking, isolating and cleaning up sessions. Those are platform concerns, and every user needs them. It is less likely to ship one fixed answer to the doctrine — what counts as done, who may approve what, when a coordinator should stop — because that varies by team. Accounting software went the same way. It ships an approval workflow engine, and each company still writes its own delegation-of-authority matrix.

## Subagents are not sessions

Start with what an agent can do today. In the VS Code extension, for example, Claude can start subagents inside its own conversation, and the editor draws them as a tree under the main agent. It cannot open another conversation. A new tab or window is something the person opens, from the command palette or with a shortcut. Nor can it rename its own session. The extension gives a new session a title generated from the first message, and after that renaming belongs to the person, through the editor's rename command or the session list. On the command line, a name comes from a launch flag or a rename command typed at that session's keyboard.

The tools such a session actually has tell the same story. It can start subagents, list the sessions it can reach, message them, and move itself into a worktree. None of those tools opens a session or renames one, and I found no documented tool that does. The one exception is the experimental team feature, where a lead starts teammates itself; the extension's documentation does not mention it. A model with shell access could in principle run the command-line tool and start another session in the background, but the documentation describes no such route, and that session would run out of the person's sight.

That can look like a small gap. A session can run twenty or more subagents at once, so why not make each worker a subagent and let the master start them all? The documentation's own description of subagents answers the question. A subagent is closer to a function call with its own context window than to a colleague, and four of its properties collide with what a coordinator of this kind needs.

**The parent's word is the subagent's instruction.** The documentation says a subagent "treats messages from the agent that launched it as normal task direction". That is the right rule for a helper, and the opposite of AFK's central rule, under which the coordinator's messages are reports and authority comes only from what the person pasted or said. Make the workers subagents and the coordinator gains, by structure, exactly the authority the design was written to withhold. A product owner with no authority cannot be built out of a call tree.

**A subagent belongs to its parent's session.** Its transcript is kept in that session, and resuming it means resuming that session. By default it runs in the parent's permission mode, and its permission prompts appear in the parent's window. The team feature is similar: its lead is fixed for the life of the session, and a teammate's background work cannot outlive the lead's process. Part 1 argued that a coordinator wears out and should hand over before its context degrades. A coordinator built on subagents has nothing to hand over, because its workers belong to it. With peer sessions the master is the replaceable part, and the workers carry on under the next one.

**The person reaches it through the parent's window.** In the terminal you can type into a subagent's transcript while its row is still in the panel, but that panel sits in the parent's window. A worker in its own window is a place where I can talk to it without the coordinator in between, and where a permission prompt is answered by someone looking at that worker's work. AFK relies on that. A confirmation only a worker's window can give is asked there, and what I say there outranks a relay.

**Depth runs out.** By default a subagent can start subagents of its own only down to three layers below the main conversation, and teammates cannot start teammates at all. An AFK worker already hands some of its own stages to child agents, so making the worker itself a child spends a layer before it starts.

So the limitation is not that Claude cannot work in parallel. It can, and cheaply. It is that it can build a call tree but not an organisation: it can start children, but not peers. A call tree is the right shape for research, review and short delegated tasks where only the result matters, which is where the documentation recommends subagents. It is the wrong shape for a sprint, where each worker runs a long sequence of its own, answers to a person, and has to outlive the coordinator that planned it. That is why AFK's workers are sessions I open myself, and why the question in this essay's title is the one that matters.

## Why "open a session and name it" is hard

Technically, closing that gap is the easy part. The command line can already start a session with a name and a model, and the team feature shows a lead starting workers on its own. The difficulty is everything around the command.

**A new session is a new principal.** It has a model, a working directory, permissions and a budget. If a session could start another in a looser permission mode, that would be privilege escalation by another name. Saltzer and Schroeder's principle of least privilege, from 1975, implies the rule a platform needs: a child may hold no more authority than its parent, and ideally only what its task requires. Today the experimental team feature starts teammates in the lead's own mode. That avoids escalation, but it gives no way to narrow a teammate's permissions when it starts. Separately, the host can hold a message between sessions in different permission classes until a person approves it. That friction is a control, not a defect.

**A session spends money.** Every session draws on the same account, and a usage limit pauses all of them together. A platform that lets an agent start sessions has to answer who approved the spending. In a finance team, that is the first question a delegation-of-authority matrix settles.

**A window is for a person.** The reason to run a peer session rather than a subagent is that I can type into it, watch it and stop it. A session started out of my sight is a subagent by another name. Where a new window appears — which terminal, which pane, which editor tab — is a decision for the interface, not the model.

**Names are for people; addresses are for machines.** A generated name or title says nothing about the work a session will do. A meaningful name is something a person gives it. AFK works around this with three names — a session id such as S3, a subject, and a suggested window label — and pairs them with the address each worker reports when it checks in. Whatever a platform does, identity has to survive restarts and compaction, because both message routing and the audit trail depend on it.

**Lifecycles fail in untidy ways.** Windows close without notice. A paused session can stay paused. Two windows must never drive the same run, or they will overwrite each other's work. Recovering from those cases needs something that knows which run belongs to which window, and who may restart it.

So opening a session is a governance act dressed as a technical one. Creating a worker is closer to engaging a contractor than to calling a function: someone has to decide its scope, its access, its budget and whom it answers to. Seen that way, a platform that lets an agent start subagents freely but leaves new windows and their names to the person has drawn the line in a sensible place for now, even though it is the same line that keeps a sprint from running itself.

## Could a master run a whole sprint?

Scrum gives a convenient frame. A sprint has planning, daily coordination, a Definition of Done, a review of the increment and a retrospective. AFK's master already does a fair share of that. It proposes the plan and I confirm it once. It coordinates the daily work. Its acceptance check is a Definition of Done backed by evidence. It sorts follow-ups into those that join a running session, those for the next master, and those parked until a named event. And it hands over.

What it cannot do is open windows, wake itself reliably, grant itself authority, or decide what the product needs. The first three are solvable. I think a fully automated sprint needs five pieces, most of them on the platform's side.

1. **A session lifecycle interface with attenuation.** Start a session with a model, a worktree, a permission envelope no wider than the caller's, and a budget. Name it, message it, close it. Emit events — finished, idle, paused, resumed — so the coordinator waits instead of polling.
2. **Durable wake-ups.** A scheduler outside any one session that survives usage limits and restarts, so a sprint does not stall because nobody pressed Enter.
3. **A written delegation of authority.** A policy set once by a person and readable by the agents: which classes of change may merge when green, what spending is pre-approved, and which changes always wait, such as anything touching security, payments or the database schema. Escalation should follow materiality, as it does in a finance team where approval thresholds rise with the amount.
4. **Control points the agents cannot reach.** Branch protection, required checks and an owner's approval for exceptions, so the important rules move from doctrine into mechanism. The hooks in the experimental team feature, which can refuse to let a task be marked complete, point in this direction.
5. **Succession.** When a master is full, the platform starts the next one from the handover prompt. Authority does not travel with it unless a person made it standing.

With those in place, I think a master could run a sprint from planning to review inside a boundary someone else drew. Whether that happens next year or in five years is a guess I won't make.

What "fully automated" should mean matters more than when it arrives. It should not mean no person. It should mean the person moves from approving each step to setting policy and reviewing exceptions: from the clerk who signs every payment to the committee that sets the limits and reads the exceptions report. Some things stay with a person on purpose. Choosing what is worth building is a judgment about value, not a task. Accepting a risk outside the policy is a decision someone has to own. And when something goes wrong, someone has to explain it. As I argued about finance work, [AI can draft the journal, but it can't own the number](/writing/ai-can-draft-the-journal/). A master can run the sprint. Someone still owns the product.

## What is new and what isn't

Research on why multi-agent systems fail points the same way. Cemri and colleagues studied more than 1,600 annotated traces from seven multi-agent frameworks and grouped the failures into three families: system design issues, misalignment between agents, and weak task verification. None of those is fixed by a larger model. All of them respond to structure.

What strikes me most about coordinating agents is how little of it is new. Span of control, delegation of authority, segregation of duties, acceptance on evidence and the handover note were all worked out for people long before anyone ran a language model. The new part is that the workers are models, and so is the coordinator. Build the plumbing into the platform. Write the doctrine down. Put the controls where the agents cannot reach them. And keep a person accountable for the result.

*Added on 27 December 2026: [part 3](/writing/who-opens-the-next-window-part-3/) looks at what has changed since, and corrects some of what this part says about Claude Code.*
