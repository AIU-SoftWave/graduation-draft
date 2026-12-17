## Summary

<!-- Describe what this PR changes and why. -->

Closes #<issue-number>

## Verification & Evidence

<!-- List commands run, tests executed, or redacted screenshots/logs. -->
- [ ] `python3 .github/scripts/check-docs.py` passed (0 broken links, clean docs & PlantUML parity)
- [ ] `gitleaks detect --source . --verbose --redact` passed (0 secrets)
- [ ] Automated / manual verification completed

## Security & Privacy Self-Check

- [ ] No secrets, API keys, cloud credentials, `.pem`/`.key` files, or real `.env` files committed
- [ ] No raw factory footage, datasets, model weights (`.pt`/`.onnx`), or personal PII committed
- [ ] Any AI-assisted changes were reviewed and verified by the author
