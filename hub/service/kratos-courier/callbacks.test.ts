import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import request from "supertest";
import Transport from "winston-transport";
import { MockEmailService, sentEmails } from "@saflib/email-service";
import { addTransport, createLogger, setServiceName } from "@saflib/node";
import { createOryKratosApp } from "@saflib/ory-kratos-http";
import { createCourierCallbacks } from "./callbacks.ts";

const address = "person@example.com";
const userId = "0e7a38c8-841f-45ea-abe6-9a1ef859c074";
const flow = "e3f118c9-d119-4603-9e60-1ada5457efe7";

const cases = [
  {
    templateType: "verification_code_valid",
    secret: "842363",
    templateData: {
      verification_code: "842363",
      verification_url: `http://kratos.test/self-service/verification?code=842363&flow=${flow}`,
    },
    sent: "code=842363",
  },
  {
    templateType: "recovery_code_valid",
    secret: "517204",
    templateData: { recovery_code: "517204" },
    sent: "517204",
  },
  {
    templateType: "recovery_valid",
    secret: "s3cretRecoveryToken",
    templateData: {
      recovery_url: `http://kratos.test/self-service/recovery?token=s3cretRecoveryToken&flow=${flow}`,
    },
    sent: "token=s3cretRecoveryToken",
  },
];

type Case = (typeof cases)[number];

/** Everything handed to the logger or the console, one string per entry. */
const logged: string[] = [];

class CaptureTransport extends Transport {
  log(info: object, next: () => void) {
    logged.push(JSON.stringify(info));
    next();
  }
}

// Request loggers outside NODE_ENV=test are labelled with the service name.
setServiceName("hub");

describe("createCourierCallbacks logging", () => {
  // Every logger is a child of this one and takes its level from it.
  const baseLogger = Object.getPrototypeOf(createLogger()) as ReturnType<
    typeof createLogger
  >;
  let previousLevel: string;

  beforeAll(() => {
    addTransport(new CaptureTransport({ level: "silly" }));
    // Include debug lines, which a deployment can turn on with LOG_LEVEL.
    previousLevel = baseLogger.level;
    baseLogger.level = "silly";
    for (const method of ["log", "info", "warn", "error", "debug"] as const) {
      vi.spyOn(console, method).mockImplementation((...args: unknown[]) => {
        logged.push(args.map(String).join(" "));
      });
    }
  });

  afterAll(() => {
    baseLogger.level = previousLevel;
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  async function deliver({ templateType, templateData, sent }: Case) {
    logged.length = 0;
    sentEmails.length = 0;

    // A fresh app each time: one app drops a redelivery of the same code.
    const app = createOryKratosApp({
      courierCallbacks: createCourierCallbacks(new MockEmailService()),
    });
    const res = await request(app)
      .post("/email/kratos-courier")
      .send({
        recipient: address,
        template_type: templateType,
        template_data: {
          ...templateData,
          identity: { id: userId, traits: { email: address } },
        },
      });

    expect(res.status).toBe(204);
    expect(sentEmails).toHaveLength(1);
    expect(sentEmails[0].to).toBe(address);
    expect(sentEmails[0].text).toContain(sent);
    // The callback's own line was captured, so the checks mean something.
    expect(logged.join("\n")).toMatch(
      new RegExp(`(Verification code|Recovery code|Recovery) email for ${userId}`),
    );
  }

  it.each(cases)(
    "logs the code or link, but no address, in development: $templateType",
    async (courierCase) => {
      vi.stubEnv("NODE_ENV", "development");
      await deliver(courierCase);

      expect(logged.join("\n")).toContain(courierCase.sent);
      expect(logged.join("\n")).not.toContain(address);
    },
  );

  describe.each(["production", "test", undefined])(
    "when NODE_ENV is %s",
    (nodeEnv) => {
      it.each(cases)(
        "logs no code, link or address: $templateType",
        async (courierCase) => {
          vi.stubEnv("NODE_ENV", nodeEnv);
          await deliver(courierCase);

          for (const entry of logged) {
            expect(entry).not.toContain(courierCase.secret);
            expect(entry).not.toContain(address);
            expect(entry).not.toContain("kratos.test");
          }
        },
      );
    },
  );
});
