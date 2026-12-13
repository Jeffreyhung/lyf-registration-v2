/**
 * Mailing-list signup against Mailchimp's hosted signup form for the
 * "TACL-LYF General List" audience: the same form, audience and merge fields
 * as the "Subscribe to mailing list" button on lyf.tacl.org (which reaches it
 * through gatsby-plugin-mailchimp).
 *
 * The hosted form's JSON endpoint (/subscribe/post-json) sends no CORS
 * headers, so it can only be called as JSONP: a <script> tag whose response
 * invokes a callback named in the `c` parameter. That is why the endpoint's
 * host is in script-src in utils/csp.ts. No API key is involved; the u/id/f_id
 * values are the public ones from the audience's embedded form.
 */

export const MAILCHIMP_SIGNUP_HOST = "https://tacl.us7.list-manage.com"

const MAILCHIMP_SIGNUP_FORM = {
  u: "723f6baf2c99017f0ff638067",
  id: "2bd94e4a2c",
  f_id: "00c2f8e4f0",
}

const TIMEOUT_MS = 5000

export type MailchimpSubscriber = {
  email: string
  firstName: string
  lastName: string
}

export type MailchimpSubscribeResult = {
  result: "success" | "error"
  msg: string
}

export const buildMailchimpSubscribeUrl = (
  { email, firstName, lastName }: MailchimpSubscriber,
  callbackName: string
): string => {
  const params = new URLSearchParams({
    ...MAILCHIMP_SIGNUP_FORM,
    EMAIL: email.trim(),
    FNAME: firstName.trim(),
    LNAME: lastName.trim(),
    c: callbackName,
  })
  return `${MAILCHIMP_SIGNUP_HOST}/subscribe/post-json?${params.toString()}`
}

/**
 * Mailchimp's messages are written for its own form: errors start with the
 * index of the offending field ("0 - Please enter a value") and some end with
 * a link ("... <a href=...>Click here to update your profile</a>"). Keep the
 * plain text before any markup; the result is only ever rendered as text.
 */
export const cleanMailchimpMessage = (msg: string): string =>
  msg
    .split("<")[0]
    .replace(/^\d+\s+-\s+/, "")
    .trim()

let callbackCounter = 0

export default function subscribeToMailchimp(
  subscriber: MailchimpSubscriber
): Promise<MailchimpSubscribeResult> {
  return new Promise((resolve) => {
    const callbackName = `__mailchimpSubscribe${callbackCounter++}`
    const script = document.createElement("script")
    const callbacks = window as unknown as Record<string, unknown>

    const finish = (result: MailchimpSubscribeResult) => {
      window.clearTimeout(timer)
      // A response that arrives after the timeout must still find a function.
      callbacks[callbackName] = (): void => {}
      script.remove()
      resolve(result)
    }
    const fail = () =>
      finish({
        result: "error",
        msg: "We couldn't reach the mailing list. Please try again.",
      })

    const timer = window.setTimeout(fail, TIMEOUT_MS)
    callbacks[callbackName] = (data: { result?: string; msg?: string }) =>
      finish({
        result: data?.result === "success" ? "success" : "error",
        msg: cleanMailchimpMessage(data?.msg ?? ""),
      })

    script.src = buildMailchimpSubscribeUrl(subscriber, callbackName)
    script.onerror = fail
    document.head.appendChild(script)
  })
}
