# Security instructions

## Public application usage

The application under test is a shared public practice application.

Use it respectfully and responsibly.

Keep automated test volume low.

Do not run load, stress, repeated high-volume, or abusive tests.

Do not attempt to bypass authentication, authorization, rate limits, security
controls, or usage restrictions.

Do not create accounts or submit forms using real personal information.

Use only synthetic, clearly fictional test data.

Do not use real payment data, production credentials, private keys, API keys,
tokens, or other secrets.

When unsure whether data is appropriate, ask the user before using it.

## Credentials and secrets

Do not hard-code credentials, API keys, tokens, private keys, or other secrets
in test files, configuration files, fixtures, helpers, or documentation.

Do not commit secrets to the repository.

Use environment variables or another approved secret-management mechanism when
the test scope requires credentials.

Do not log secrets, tokens, passwords, payment details, or other sensitive
values.

Do not use credentials from documentation, examples, or other sources unless
the user explicitly provides and approves them.

## Test data

Use only synthetic, clearly fictional test data.

Do not use real personal information, real payment data, production
credentials, private keys, API keys, tokens, or other secrets.

Do not submit real payment information.

When unsure whether data is appropriate, ask the user before using it.

## Security testing boundaries

Do not perform penetration testing, vulnerability scanning, fuzzing, brute
forcing, or exploitation attempts unless the user explicitly requests them and
provides approval.

Do not attempt to bypass authentication, authorization, rate limits, security
controls, or usage restrictions.

Do not attempt to access data, accounts, orders, or resources belonging to
other users.

Do not test destructive actions unless the approved test scope explicitly
requires them.

## Reporting security concerns

If a test reveals a potential security issue, do not attempt to exploit it
further.

Report the observation to the user with enough detail to investigate it safely.

Do not include secrets, tokens, credentials, or sensitive personal data in
test output, reports, or documentation.

## When unsure

When unsure whether an action is safe, authorized, appropriate, or within the
approved test scope, ask the user before proceeding.
