# Hub jobs

Hub's background jobs, run by `@saflib/jobs-http` in the hub monolith. The
trigger map (`hubTriggerMap`) is the reviewed list of which operations, and
which cron schedules (`cron:<name>`), may enqueue which jobs. It's checked
against the OpenAPI specs at startup.

Jobs call their targets over the monolith's internal socket, as the user who
turned on the schedule (or who started the request). The queue is in this
package's `data/` folder, mounted at `/opt/hub/jobs` in production, and site
admins see it in admin's Jobs → Queue.

To add a job, use the `jobs/add-job` workflow.

See the [code reference](./ref/index.md).
