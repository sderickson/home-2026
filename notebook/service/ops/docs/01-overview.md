# Notebook ops

Notebook's ops API (`/ops/*`), from `@saflib/ops-http`: what the admin's
Overview, Issues, Logs, Metrics, Dependencies, Scans, Status and Backups
pages read, and what agents read with an ops token (`npm run ops`).

It keeps, on this package's data volume (`/opt/notebook/ops` in production):

- ops tokens (`npm run ops-tokens`), and the tokens the platform's
  Alertmanager and log shipper post with (`saf-deploy up` hands them over);
- persisted, redacted logs, and grouped issues for server errors and
  warnings;
- rate-limit counts, and snapshots taken before migrations.

Backups go to `BACKUPS_S3_BUCKET` (a DigitalOcean Space), with the key id
`S3_ACCESS_KEY_ID` from the env config and its secret
`NOTEBOOK_S3_SECRET_ACCESS_KEY` from Infisical; in development, to a folder
here. The `backups` CLI lists, downloads and restores them.

The monolith calls the `enable…`, `install…`, `configure…` and `start…`
functions at startup, and the HTTP app mounts `createNotebookOpsRouter` with
notebook's health checks, Overview tiles, self-test probes and databases.

See the [code reference](./ref/index.md).
