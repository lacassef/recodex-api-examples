# Image

Every `/api/allscores/img/...` endpoint returns raw **`image/png` bytes** — there is no JSON body.

Requests must include both `X-RapidAPI-Key` and `X-RapidAPI-Host: allscores.p.rapidapi.com`, so browsers cannot embed these URLs directly inside `<img src="https://...">` without exposing your key. In web apps, proxy the bytes through your backend server (see [server_proxy_flask.py](../Examples/server_proxy_flask.py) and [server_proxy_express.js](../Examples/server_proxy_express.js)).

**Commercial media notice:** Player headshots, team crests, and competition/tournament logos are third-party media and are **not** licensed for commercial applications (including apps with ads, in-app purchases, or betting). Leave them out of commercial products; see [Commercial use of the data](../../README.md#commercial-use-of-the-data).

## Routes & image dimensions

Obtain `imageVersion` from the corresponding [Country](Country.md), [Sport](Sport.md), [Competition](Competition.md), [Competitor](Competitor.md), or [Athlete](Athlete.md) JSON object. Flags and trophies have no `imageVersion`. On competition routes, `countryId` acts as the fallback flag.

| Asset | Dimensions | Path |
|-------|------------|------|
| Athlete photo (small) | `40x40` | `/api/allscores/img/small/athlete/{athleteId}/version/{imageVersion}` |
| Athlete photo (large) | `84x84` | `/api/allscores/img/large/athlete/{athleteId}/version/{imageVersion}` |
| Competitor logo (small) | `34x34` | `/api/allscores/img/small/competitor/{competitorId}/version/{imageVersion}` |
| Competitor logo (large) | `64x64` | `/api/allscores/img/large/competitor/{competitorId}/version/{imageVersion}` |
| Competition badge (small) | `20x20` | `/api/allscores/img/small/country/{countryId}/competition/{competitionId}/version/{imageVersion}` |
| Competition badge (large) | `68x68` | `/api/allscores/img/large/country/{countryId}/competition/{competitionId}/version/{imageVersion}` |
| Competition light logo (small) | `24x24` | `/api/allscores/img/small/light/country/{countryId}/competition/{competitionId}/version/{imageVersion}` |
| Competition light logo (large) | `40x40` | `/api/allscores/img/large/light/country/{countryId}/competition/{competitionId}/version/{imageVersion}` |
| Country flag | `40x40` PNG (`20x20` route name) | `/api/allscores/img/flag/country/{countryId}` |
| Trophy icon | `40x40` | `/api/allscores/img/trophy/{trophyId}` |
