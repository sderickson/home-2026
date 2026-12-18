# Platform deploy

The services every product on the server shares, deployed on their own
(`npm run full-deploy` from here) before any product:

- **Edge** (Caddy, container `sderickson-edge`): terminates TLS and routes to
  each product's containers. It holds no product routes itself: each
  product's deploy registers its `remote-assets/caddy/<product>.Caddyfile`
  (with that product's `<product>.env`) into the edge's sites volume.
  Shared snippets are in `caddy/common.Caddyfile`.
- **Kratos**: identity for every product under `scotterickson.info`. Its
  config (`kratos/`) is baked into the image; its courier sends email
  through hub's monolith. Secrets are `remote-assets/.env.kratos.secrets`,
  kept on your machine (never committed) and uploaded with each sync.
- **Monitoring**: Prometheus (one `prometheus/scrape.d/<product>.yml` per
  product), Alertmanager (a route and receivers per product, delivering to
  each product's `/ops/alerts/webhook`; admins get email from the product),
  prom-label-proxy, node_exporter and host-apt.
- **Log shipper** (Vector): sends the edge's and Kratos's output to each
  product's `/ops/logs/ingest`, filtered by that product's hosts.

Alertmanager and Vector reach products over the `sderickson-ops` network
with tokens each product makes and its deploy hands over (`saf-deploy up`);
nobody mints or places them.

## Adding a product

Every product shares the domain, so the per-product config lists its hosts:

1. `remote-assets/prometheus/scrape.d/<product>.yml`, with its `caddy-<product>` job.
2. A filter and a sink in `remote-assets/vector/vector.yaml`.
3. A route and receivers in `remote-assets/alertmanager/alertmanager.yml`.
4. A `report` entry in `security/scans.json`, and its token secret in CI.
5. Its deploy package in the root `deploy` script, after hub.

The product's monolith joins `sderickson-ops` and carries the
`saf.ops-ingest-tokens` label (see hub's or recipes' blue-green compose).

## Deploying what changed

`npm run deploy` (from the repo root) releases the platform, then hub,
recipes and notebook, each with `saf-deploy release --if-changed`: it compares the
checkout with what the server runs (image input hashes, the
`remote-assets/` hash) and skips a package that matches. `npm run diff` in
a deploy package shows the comparison without deploying. `npm run
land-and-deploy` lands the branch, checks the checkout is on the new
`origin/main`, then deploys, so the release stamp names main's commit (and
its `Support-Ticket:` trailers mark tickets deployed).

## Locally

`npm run prod-local` here starts the edge and Kratos alone. Hub's prod-local
includes this one, and each product's includes hub's.

## Reference

How platform and product deploys fit together, and the commands:
[saflib deploy-cli](../../saflib/deploy-cli/docs/01-overview.md). Ops
(metrics, alerts, logs, scans): [saflib ops](../../saflib/ops/docs/01-overview.md).
