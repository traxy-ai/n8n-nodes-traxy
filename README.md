# n8n-nodes-traxy

Community node for [traxy](https://traxy.ai), the AI GTM engine for B2B teams. Use it in [n8n](https://n8n.io) workflows to read leads, lead signals, accounts, tracked profiles, analytics, meetings, and content posts from the traxy REST API.

This is an open-source connector maintained by traxy. It only reads data: every operation maps to a documented `GET` endpoint of the [traxy Customer API](https://docs.traxy.ai/api-reference/overview).

## Installation

In n8n, open **Settings > Community Nodes**, choose **Install**, and enter `n8n-nodes-traxy`.

For self-hosted n8n you can also install it from the command line in the n8n installation folder:

```bash
npm install n8n-nodes-traxy
```

See the n8n guide on [installing community nodes](https://docs.n8n.io/integrations/community-nodes/installation/).

## Credentials

1. In traxy, open **Integrations > API** as a workspace admin and create an API key. Include the scopes for the data you want to read, for example `leads:read` for leads and `leads:contact_read` when you need saved contact details or profile URLs.
2. In n8n, create a **traxy API** credential and paste the key. n8n sends it as `Authorization: Bearer <key>`.

A key reads only the workspace it was created in. traxy REST API keys are not MCP credentials; the traxy MCP server at `https://api.traxy.ai/api/v1/mcp` uses OAuth.

## Operations

| Resource | Operations | Endpoint |
| --- | --- | --- |
| Lead | Get Many, Get, Get Counts, Get Stats, Get Engagements | `/customer/leads`, `/customer/leads/{leadId}`, `/customer/leads/counts`, `/customer/leads/stats`, `/customer/leads/{leadId}/engagements` |
| Signal | Get Many | `/customer/leads/signals` |
| Account | Get Many, Get | `/customer/account-reports`, `/customer/account-reports/{accountId}` |
| Watchlist Profile | Get Many, Get, Get Summary, Get Recommendations | `/customer/watchlist/profiles`, `/customer/watchlist/profiles/{monitoredProfileId}`, `/customer/watchlist/summary`, `/customer/watchlist/recommendations` |
| ICP | Get Active | `/customer/icp` |
| Analytics | Get Dashboard, Get Many Posts, Get Post Summary, Get Post Qualified Leads, Get Meeting Counts | `/customer/analytics/dashboard`, `/customer/analytics/posts`, `/customer/analytics/posts/{postId}/summary`, `/customer/analytics/posts/{postId}/qualified-leads`, `/customer/analytics/meetings` |
| Meeting | Get Many | `/customer/meetings` |
| Content Post | Get Many | `/customer/content-feed` |
| Workspace | Get Access, Get Integration Status, Get Sync Status, Get Latest Qualification Run, Get Lead Delivery State | `/customer/workspace-access`, `/customer/integrations`, `/customer/sync/status`, `/customer/qualification/runs/latest`, `/customer/integrations/lead-delivery-state` |

List operations support **Limit** and **Return All** (cursor pagination through `page.nextCursor`) plus the filters documented for each endpoint, such as tier, disposition, ICP match percent, engagement type, dates, and search text.

To react to new qualified leads instead of polling, traxy can push lead events to an n8n Webhook node. See [traxy n8n integration](https://docs.traxy.ai/integrations/n8n).

## Example workflow

This workflow runs every morning and reads the qualified leads found in the last day, so you can route them to Slack, a CRM, or email in the next node. Import it in n8n with **Import from File**, or paste the JSON onto the canvas, then select your traxy API credential on the traxy node.

~~~json
{
  "name": "traxy qualified leads daily",
  "nodes": [
    {
      "parameters": {
        "rule": { "interval": [{ "field": "days", "triggerAtHour": 8 }] }
      },
      "id": "6d0f0a51-0c1e-4a57-9d8e-2f3a5b7c9e01",
      "name": "Every Morning",
      "type": "n8n-nodes-base.scheduleTrigger",
      "typeVersion": 1.2,
      "position": [0, 0]
    },
    {
      "parameters": {
        "resource": "lead",
        "operation": "getAll",
        "returnAll": true,
        "filters": {
          "tier": "QUALIFIED",
          "dateFrom": "={{ $now.minus({ days: 1 }).toISO() }}"
        }
      },
      "id": "6d0f0a51-0c1e-4a57-9d8e-2f3a5b7c9e02",
      "name": "traxy",
      "type": "n8n-nodes-traxy.traxy",
      "typeVersion": 1,
      "position": [220, 0]
    }
  ],
  "connections": {
    "Every Morning": {
      "main": [[{ "node": "traxy", "type": "main", "index": 0 }]]
    }
  },
  "settings": {}
}
~~~

## Compatibility

Built with the official n8n node CLI and tested by loading and running the node in n8n 2.50.

## Resources

- [traxy API reference](https://docs.traxy.ai/api-reference/overview)
- [traxy REST quickstart](https://docs.traxy.ai/api-reference/quickstart)
- [traxy MCP and AI clients](https://docs.traxy.ai/integrations/ai-clients)
- [n8n community nodes documentation](https://docs.n8n.io/integrations/community-nodes/)

## License

[MIT](LICENSE)
