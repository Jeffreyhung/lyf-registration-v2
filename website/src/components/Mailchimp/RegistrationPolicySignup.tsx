import React from "react"
import { Grid, SxProps, TextField, Theme, Typography } from "@mui/material"

import { AnimatedButtonWithLoading } from "@components/Button"
import { MainHeaderCardWithShadow } from "@components/Card"
import subscribeToMailchimp, {
  MailchimpSubscribeResult,
} from "@utils/mailchimpSubscribe"

/**
 * Home page card: notice that the registration policy is not out yet, with the
 * same mailing-list signup as lyf.tacl.org (see utils/mailchimpSubscribe).
 */
export default function RegistrationPolicySignup({
  sx,
}: {
  sx?: SxProps<Theme>
}) {
  const [email, setEmail] = React.useState("")
  const [firstName, setFirstName] = React.useState("")
  const [lastName, setLastName] = React.useState("")
  const [outcome, setOutcome] = React.useState<MailchimpSubscribeResult | null>(
    null
  )
  const incomplete = !email.trim() || !firstName.trim() || !lastName.trim()

  const handleSubmit = React.useCallback(async () => {
    setOutcome(null)
    setOutcome(await subscribeToMailchimp({ email, firstName, lastName }))
  }, [email, firstName, lastName])

  return (
    <MainHeaderCardWithShadow
      title="Join our mailing list"
      mainColor="tertiary"
      sx={sx}
    >
      <Grid container spacing={2} justifyContent="center" sx={{ padding: 3 }}>
        <Grid size={12}>
          <Typography variant="body1" textAlign="center">
            2027 Registration Policy will be released in January 2027. Join our
            mailing list to get notified.
          </Typography>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            id="mailing-list-first-name"
            label="First Name"
            autoComplete="given-name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            size="small"
            fullWidth
            required
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            id="mailing-list-last-name"
            label="Last Name"
            autoComplete="family-name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            size="small"
            fullWidth
            required
          />
        </Grid>
        <Grid size={12}>
          <TextField
            id="mailing-list-email"
            label="Email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            size="small"
            fullWidth
            required
          />
        </Grid>
        <Grid size={12}>
          <AnimatedButtonWithLoading
            asyncOnClick={handleSubmit}
            variant="contained"
            fullWidth
            boopProps={{ scale: 1.02 }}
            disabled={incomplete}
          >
            Subscribe
          </AnimatedButtonWithLoading>
        </Grid>
        {outcome && (
          <Grid size={12}>
            <Typography
              role="status"
              color={outcome.result === "error" ? "error" : "tertiary.dark"}
              variant="body1"
              textAlign="center"
            >
              {outcome.msg}
            </Typography>
          </Grid>
        )}
      </Grid>
    </MainHeaderCardWithShadow>
  )
}
