import type { EmailService } from "@saflib/email-service";
import { getSafReporters } from "@saflib/node";
import type {
  KratosCourierCallbacks,
  RecoveryCodeValidPayload,
  RecoveryValidPayload,
  VerificationCodeValidPayload,
} from "@saflib/ory-kratos-http";

const NO_REPLY_EMAIL = `scotterickson.info <noreply@scotterickson.info>`;

/**
 * Logs one courier email by user id, never by address. The code or link lets
 * whoever reads it take over the account, so it's only added in development,
 * where the log is how you get it.
 */
function logCourierEmail(kind: string, userId: string, secret = "") {
  const { log } = getSafReporters();
  const detail = process.env.NODE_ENV === "development" ? `: ${secret}` : "";
  log.info(`${kind} email for ${userId}${detail}`);
}

/**
 * Courier callbacks that send Kratos' emails through `email`. Each monolith
 * that receives Kratos courier requests passes its own email client.
 */
export function createCourierCallbacks(
  email: EmailService,
): KratosCourierCallbacks {
  async function onVerificationCodeValid(
    payload: VerificationCodeValidPayload,
  ) {
    const { user, verificationUrl } = payload;
    logCourierEmail("Verification code", user.id, verificationUrl);
    await email.sendEmail({
      to: user.email,
      from: NO_REPLY_EMAIL,
      subject: "Verification code",
      text: `To verify your email, go to ${verificationUrl}`,
    });
  }

  async function onRecoveryCodeValid(payload: RecoveryCodeValidPayload) {
    const { user, recoveryCode } = payload;
    logCourierEmail("Recovery code", user.id, recoveryCode);
    await email.sendEmail({
      to: user.email,
      from: NO_REPLY_EMAIL,
      subject: "Recovery code",
      text: `Your recovery code is ${recoveryCode}`,
    });
  }

  async function onRecoveryValid(payload: RecoveryValidPayload) {
    const { user, recoveryUrl } = payload;
    logCourierEmail("Recovery", user.id, recoveryUrl);
    await email.sendEmail({
      to: user.email,
      from: NO_REPLY_EMAIL,
      subject: "Recovery",
      text: `To recover your account, go to ${recoveryUrl}`,
    });
  }

  return { onVerificationCodeValid, onRecoveryCodeValid, onRecoveryValid };
}
