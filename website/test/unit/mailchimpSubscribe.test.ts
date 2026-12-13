import {
  buildMailchimpSubscribeUrl,
  cleanMailchimpMessage,
} from "@utils/mailchimpSubscribe"

describe("buildMailchimpSubscribeUrl", () => {
  it("targets the general list's JSONP endpoint with the merge fields", () => {
    const url = new URL(
      buildMailchimpSubscribeUrl(
        {
          email: " a+b@example.org ",
          firstName: "Mei Ling",
          lastName: "O'Chen",
        },
        "cb7"
      )
    )
    expect(url.origin).toBe("https://tacl.us7.list-manage.com")
    expect(url.pathname).toBe("/subscribe/post-json")
    expect(url.searchParams.get("id")).toBe("2bd94e4a2c")
    expect(url.searchParams.get("u")).toBe("723f6baf2c99017f0ff638067")
    expect(url.searchParams.get("EMAIL")).toBe("a+b@example.org")
    expect(url.searchParams.get("FNAME")).toBe("Mei Ling")
    expect(url.searchParams.get("LNAME")).toBe("O'Chen")
    expect(url.searchParams.get("c")).toBe("cb7")
  })
})

describe("cleanMailchimpMessage", () => {
  it("drops the field index Mailchimp prefixes to errors", () => {
    expect(cleanMailchimpMessage("0 - Please enter a value")).toBe(
      "Please enter a value"
    )
  })

  it("keeps only the text before any markup", () => {
    expect(
      cleanMailchimpMessage(
        'a@b.org is already subscribed. <a href="https://x">Click here</a>'
      )
    ).toBe("a@b.org is already subscribed.")
  })

  it("leaves a plain message alone", () => {
    expect(cleanMailchimpMessage("Thank you for subscribing!")).toBe(
      "Thank you for subscribing!"
    )
  })
})
