# Security policy

Report suspected issues privately to the repository maintainer. Do not attach credentials, health records or personal data. Include the release, browser and minimal reproduction using the public examples.

Version 2.0.0 is a static client. Data wrappers are executable JavaScript. Only use trusted releases, compare archive SHA-256 values and review any manifest change. The workflow verifies the generated files before a manual deployment. Never upload the scientific workspace.

The separate local environment contains advisory-affected versions of Pillow, pip and pypdf. [CVE-2026-137940](https://github.com/advisories/GHSA-rr9w-vmjp-9cg9) affects the installed Pillow 13.0.0. The [13.1.0 release notes](https://github.com/python-pillow/Pillow/blob/13.1.0/docs/releasenotes/13.1.0.rst) describe the fix. Python and its dependencies are excluded from the public packages. The audit is a snapshot and cannot rule out undisclosed vulnerabilities.
