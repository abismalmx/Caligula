# Security policy

## Reporting a vulnerability

Please report suspected vulnerabilities through GitHub's private vulnerability reporting for this repository. Open the **Security** tab and select **Report a vulnerability**. Do not post exploit details, private vault data, or credentials in a public issue.

Include the affected Caligula version, Obsidian version and platform, steps to reproduce, and the impact you observed. Redact note contents and other personal data. If private reporting is unavailable, contact the maintainer through the repository's GitHub profile and ask for a private reporting channel.

## Scope and response

This policy covers the Caligula Obsidian plugin in this repository. The maintainer will review reports, assess impact, and coordinate a fix and disclosure through GitHub Security Advisories when appropriate. Response and release timing depend on severity and reproducibility; no fixed response deadline is promised.

Use the latest available Caligula release when possible. Reports about older versions are welcome when the issue can still affect users.

## Security context

Caligula runs inside Obsidian. Notes and plugin settings are stored by Obsidian in the user's vault and plugin data. The plugin has no account service or backend of its own. A report should avoid including real vault content; use a minimal synthetic example instead.
