# Software and notes

Projects, experiments and technical notes.

## Projects

- [pdfShield](https://ilstarno.github.io/projects/pdfshield/) — a PDF processing engine written in Zig.
- [Orchestrata](https://ilstarno.github.io/Orchestrata/) — a constraint optimization engine for planning and decision-making across business operations.
- [Commodo AI](https://ilstarno.github.io/projects/commodo-ai/) — an experiment in running useful AI on ordinary hardware.

- [ZarkWAF](https://ilstarno.github.io/projects/zarkwaf/) — web application security.
- [pgShield](https://ilstarno.github.io/projects/pgshield/) — PostgreSQL security.

## Writing

- [Why I wanted to understand PDF](https://ilstarno.github.io/blog/pdfshield-retrospective/)
- [Planning is more than finding a route](https://ilstarno.github.io/blog/orchestrata-retrospective/)
- [Why I want AI to run on my own machine](https://ilstarno.github.io/blog/commodo-ai-retrospective/)
- [Engineering beyond technology](https://ilstarno.github.io/blog/engineering-beyond-technology/)

[Website](https://ilstarno.github.io/) · [RSS](https://ilstarno.github.io/feed.xml)


## Agent interfaces

Public discovery: [manifest](https://ilstarno.github.io/agent-manifest.json), [lightweight index](https://ilstarno.github.io/agent-index.json), [OpenAPI](https://ilstarno.github.io/openapi.json), [link graph](https://ilstarno.github.io/agent-graph.json).

The local read-only MCP adapter requires Node.js 22 or later. Clone this repository and configure an MCP-compatible client with the absolute path to the script:

```json
{
  "mcpServers": {
    "indrit-knowledge": {
      "command": "node",
      "args": [
        "/absolute/path/to/ilstarno.github.io/scripts/knowledge-mcp.mjs"
      ]
    }
  }
}
```

The adapter uses the published metadata index and verifies Markdown and section hashes. It supports metadata search, document retrieval, section discovery, section retrieval and incremental synchronization. It does not expose a remote MCP endpoint or require API credentials. Client configuration formats vary.
