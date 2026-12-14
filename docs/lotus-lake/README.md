# LotusLake design and engineering handoff

This folder carries the project context from the design conversation into the repository. The intended local destination is ~/dev/return-to-lotus-lake.

## Read in this order

| File | Purpose |
|---|---|
| [Root agent.md](../../agent.md) | Main project guidance |
| [Conversation handoff](conversation-handoff.md) | Confirmed choices, personal anchors, proposal status, removed ideas, and remaining questions |
| [Design brief](design-brief.md) | The complete attached v0.1 brief, preserved unchanged |
| [Engineering kickoff notes](engineering-kickoff.md) | What to inspect and decide in the real repository before implementation |

The repository root also contains AGENTS.md, a short entry point directing agents to agent.md.

## Provenance and status

- Source attachment: Return_to_Lotus_Lake_Design_Brief.md, dated December 13, 2026.
- design-brief.md is a byte-for-byte copy of that attachment.
- The other files consolidate the conversation and give project-specific working guidance.
- The conversation produced a design brief, not a playable game or a tested economic model.
- The local repository could not be inspected from the cloud session that prepared this bundle. Its current code, branch, dependencies, and other instructions must be inspected locally.

## Importing this bundle

If the files are already present in the repository, continue with the reading order above.

Otherwise, download Return_to_Lotus_Lake_Repo_Handoff.zip to Downloads and extract it into the existing repository:

    unzip -n "$HOME/Downloads/Return_to_Lotus_Lake_Repo_Handoff.zip" -d "$HOME/dev/return-to-lotus-lake"

The archive paths are relative to the repository root. The -n option preserves existing files instead of overwriting them. If any path already exists, compare the incoming file with the existing one and merge deliberately. In particular, preserve and integrate existing AGENTS.md or agent.md instructions rather than replacing them wholesale.

No Git metadata, dependencies, application code, or build configuration is included. Importing the bundle does not create a commit or choose a framework.

## Suggested first message in the local session

> Read the repository instructions, agent.md, and docs/lotus-lake/conversation-handoff.md. Inspect the actual repository, then continue the design and engineering work using the design brief as the current baseline. Preserve confirmed choices, identify prototype proposals as proposals, and make concrete progress without restarting the earlier design interview. Start by establishing the technical approach and an end-to-end first-playable plan appropriate to the repository's current state.
