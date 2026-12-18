# Hub cron

Hub's schedules, run by `@saflib/cron-http` in the hub monolith. Each one
enqueues a job (see `@sderickson/hub-jobs`), and each is off until a site
admin turns it on in admin's Jobs → Schedules:

- `backups` (03:00): backs up hub's databases and Kratos's to the backups
  bucket (Status → Backups).
- `supportAutoClose` (15:00): reminds users about tickets waiting on them
  after a week, and closes them a week after that. Every product's tickets
  live in hub, so this covers them all.

To add one, use the `cron/add-job` workflow. The settings (on or off, last
run) are in this package's `data/` folder, mounted at `/opt/hub/cron` in
production.

See the [code reference](./ref/index.md).
