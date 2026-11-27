# Senderscope for n8n

Reverse email lookup, email finder and email verifier for B2B in your n8n workflows, with the [Senderscope](https://senderscope.app) REST API. See who owns a work email (name, title, company, LinkedIn), find a work email from a name and company domain or a LinkedIn profile, and check deliverability. This community node sends ordinary HTTP resource requests and returns JSON responses. It does not connect to an MCP server or use JSON-RPC.

## Installation

Install `n8n-nodes-senderscope` from **Settings → Community nodes** in your n8n instance. You can also install the npm package in a self-hosted n8n installation.

## Authentication

Create the **Senderscope OAuth2 API** credential, select **Connect my account**, sign in to Senderscope, and approve the connection. Credentials use dynamic registration, OAuth authorization code flow, PKCE, expiring access tokens, and refresh tokens. The API resource is `https://senderscope.app/v1`; these tokens are separate from AI app (MCP) tokens and API keys. Disconnect at any time from `https://senderscope.app/oauth/n8n/connections`.

A new Senderscope account includes 5 free lookups. More lookups come with a plan or a credit pack.

## Resources and operations

Choose a **Resource**, then an **Operation**. Only operations and input fields for that resource are shown. Resources: Account, Email, Lookup.

| Operation                | HTTP request                        | What it does                                                                                                          |
| ------------------------ | ----------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Account → Get            | `GET /v1/account`                   | Your email, plan, credits left and the largest CSV your plan takes.                                                   |
| Email → Reverse Lookup   | `POST /v1/lookups/email`            | The professional profile behind a work email: name, title, seniority, company, LinkedIn and deliverability.           |
| Email → Find by Name     | `POST /v1/lookups/find`             | A verified work email from a full name and company domain, with the profile.                                          |
| Email → Find by LinkedIn | `POST /v1/lookups/find-by-linkedin` | A verified work email from a LinkedIn profile URL, with the profile.                                                  |
| Email → Verify           | `POST /v1/lookups/verify`           | Deliverability: deliverable, undeliverable, accept-all or risky, mail provider, role or personal address, SPF, DMARC. |
| Lookup → Get Many        | `GET /v1/lookups`                   | Your most recent lookups from any source (website, API, assistant, workflow, CSV). Free.                              |
| Lookup → Get             | `GET /v1/lookups/:id`               | The full saved result of one past lookup. Free.                                                                       |

Reverse Lookup, Find and Verify use one credit only when they return a result; nothing found costs nothing. People who opted out come back as suppressed with no details. Senderscope returns professional data only and may not be used to decide anyone's eligibility for employment, housing, credit or insurance. For many addresses at once, the CSV upload in the Senderscope dashboard is faster than a loop.

## Example

Look up who owns a work email, then reopen the saved result by its ID.

1. Add a **Senderscope** node, choose **Email → Reverse Lookup** and set **Email** to `jane@example.com`. The output (trimmed):

   ```json
   {
   	"result": {
   		"id": "lk_8fK2mQx7Rt4vNp3sLw9a",
   		"kind": "email",
   		"found": true,
   		"email": "jane@example.com",
   		"mailbox": "work",
   		"person": { "name": "Jane Doe", "title": "Head of Partnerships", "seniority": "head" },
   		"company": { "name": "Example Corp", "domain": "example.com", "employees": 412 },
   		"deliverability": { "status": "deliverable", "confidence": 97 },
   		"credits_charged": 1
   	},
   	"credits_remaining": 4
   }
   ```

2. Add a second **Senderscope** node, choose **Lookup → Get** and set **Lookup ID** to the expression `{{ $json.result.id }}` (here `lk_8fK2mQx7Rt4vNp3sLw9a`). It returns the same saved `result` without running a new lookup or using a credit.

The package includes this workflow as [`examples/reverse-lookup-then-get.json`](examples/reverse-lookup-then-get.json). To import it, open a new workflow in n8n, choose **⋯ → Import from File** (or paste the JSON onto the canvas), then select your Senderscope credential on both nodes.

## Workflow behavior

Each input item produces one linked output item with the original response envelope. Lookups return `result` and `credits_remaining`. Plan limits (out of credits, daily limit) fail the item with the HTTP status; enable **Continue On Fail** to keep going. HTTP errors omit credentials and raw request headers. Requests use the fixed product API origin, encode resource identifiers, and do not follow redirects.

## Development and support

Run `npm ci --ignore-scripts`, `npm test`, and `npm run review` to build and validate the package with the n8n node CLI and community package scanner. Source and release automation: [senderscope/n8n-nodes-senderscope](https://github.com/senderscope/n8n-nodes-senderscope). Report node issues in [GitHub Issues](https://github.com/senderscope/n8n-nodes-senderscope/issues).

Product: [Senderscope](https://senderscope.app) · [API docs](https://senderscope.app/mcp-api/) · [Privacy](https://senderscope.app/privacy/)

MIT license.
