# License Audit — Esoteric Studies Web App

All third-party libraries are vendored as UMD builds in `web-src/libs/` and inlined into the single-file build with license headers preserved. Full license texts ship in `web-src/libs/licenses/`.

| Library | Version | License | License text | Use |
|---|---|---|---|---|
| Preact | 10.19.3 | MIT | `web-src/libs/licenses/preact-LICENSE-MIT.txt` | UI framework (Observatory, Calendar Lab) |
| htm | 3.1.1 | Apache-2.0 | `web-src/libs/licenses/htm-LICENSE.txt` | JSX-like templates without build step |
| SunCalc | 1.9.0 | BSD-2-Clause | `web-src/libs/licenses/suncalc-LICENSE-BSD-2-Clause.txt` | Sun/moon positions, twilight, lunar phase |
| adhan.js | 4.4.6 | MIT | `web-src/libs/licenses/adhan-LICENSE-MIT.txt` | Prayer times, qibla, sunnah times |

**Excluded by design:** `@hebcal/core` (GPL-2.0-or-later) — the Hebrew calendar is an
independent original implementation of the classical rabbinic arithmetic (molad + 4 dehiyot),
anchor-tested against known dates. No GPL code is included or derived from.

**Al-Khuza'i book:** stored as the user's private research copy and not part of this
repository. The attribution condition from the book's page 2 ("rights open on condition of
citing this source") is preserved in the app's source metadata; the platform does not
republish the text — only its public table-of-contents structure with printed page
references, and a clearly-labelled evidence registry.

**preact-hooks note:** the official `preact-hooks` npm name is a registry placeholder
(latest = 0.0.0-0.0.0) and the UMD Preact build does not bundle hooks. Rather than pull an
untrusted package, interactive widgets use direct DOM updates after Preact mounts stateless
layout templates.

Application code: original work from this project.
