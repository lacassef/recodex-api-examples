# FeedResponse

Normalized record-stream envelope returned by `/sports/{sportId}/scoreboard`, `/refresh`, `/odds`, `/featured`, `/matches/{eventId}/stats`, `/tv/long`, `/tv/short`, `/commentary`, `/h2h`, `/tournaments/{tournamentId}/overview/{stageId}`, `/top-scorers/{stageId}`, `/rankings/{rankingId}`, `/participants/{participantId}/transfers`, `/players/{playerId}/profile`, and `/feed/{version}/{feed}`.

## Envelope properties

| Field | Type | Description |
|-------|------|-------------|
| `version` | `string` | Feed schema version (usually `"2"`). |
| `feed` | `string` | Underlying feed identifier (`"f_1_0_2_en_1"`, `"df_st_1_YwsJMXZR"`, `"to_SY30SsKF_CfoA8Dmm_1"`). |
| `header` | `object` | Feed-level metadata (`sharedindexes_sport_id`, `stats_tab_title`, `home_points`/`away_points`, `available_tables` hashes, or `dcapiparticipantindexes_team_info` array). |
| `records` | `array<object>` | Ordered sequence of `{ fields: { ... } }` items. Values inside `fields` are strings or arrays of strings (often `[]` when empty). |

---

## 1. Scoreboard stream (`/sports/{sportId}/scoreboard`)

Records alternate sequentially between **Tournament Header** records and **Event** records. Track the active header while looping `records[]`:

- **Tournament Header fields:** `sharedindexes_tournament_name` (`"ENGLAND: Premier League"`), `country_id` (`"198"`), `country_name`, `tournament_id` (`"SY30SsKF"`), `sharedindexes_tournament_stage_id` (`"CfoA8Dmm"`), `tournament_template_id` (`"dYlOSQOD"`), `url`.
- **Event fields:**
  - `sharedindexes_event_id` -> `eventId` (`"YwsJMXZR"`).
  - `home_name` / fallback `CX` -> home side name; `away_name` -> away side name (`home_name` is often omitted when `CX` holds the name).
  - `home_participant_ids` / `away_participant_ids` -> `participantId` values.
  - `CR` (and `sharedindexes_event_stage_type_id`): `"1"` Scheduled, `"2"` Live (`marked_as_live` may also appear), `"3"` Finished.
  - `sharedindexes_home_current_result`, `sharedindexes_away_current_result` -> current/final score (empty list `[]` or absent before kickoff).
  - `sharedindexes_home_red_card_count`, `sharedindexes_away_red_card_count` -> red card counts when > 0.
  - `sharedindexes_match_start_utime` / `event_start_utime` -> Unix timestamp in seconds.

### Verified JSON example (`/sports/1/scoreboard?dayOffset=-1`)

```json
{
  "version": "2",
  "feed": "f_1_-1_2_en_1",
  "records": [
    {
      "fields": {
        "country_id": "198",
        "country_name": "England",
        "sharedindexes_tournament_name": "ENGLAND: Premier League",
        "tournament_id": "SY30SsKF",
        "sharedindexes_tournament_stage_id": "CfoA8Dmm",
        "tournament_template_id": "dYlOSQOD"
      }
    },
    {
      "fields": {
        "sharedindexes_event_id": "YwsJMXZR",
        "CR": "3",
        "CX": "Chelsea",
        "home_name": "Chelsea",
        "away_name": "Liverpool",
        "sharedindexes_home_current_result": "3",
        "sharedindexes_away_current_result": "0",
        "sharedindexes_away_red_card_count": "1",
        "sharedindexes_match_start_utime": "1796473800"
      }
    }
  ]
}
```

---

## 2. Match stats, incidents (`/tv/long`), commentary & H2H

- **`/matches/{eventId}/stats` (`df_st_1_{eventId}`):** Section header records (`{ "stats_group_title": "Top stats" }`) followed by metric rows (`{ "stats_id", "statistic_name": "Expected goals (xG)", "home_value": "2.77", "away_value": "0.65" }`).
- **`/matches/{eventId}/tv/long` (`df_sui_1_{eventId}`):** Timeline incidents with `incident_time` (`"17'"`), `incident_side` (`"1"` home / `"2"` away), `incident_type` (`"1"` card / `"2"` goal), `incident_player_name` (string or `["Scorer", "Assister"]`), `player_id` (or array), `incident_home_score` / `incident_away_score`, and `commentary_tooltip`.
- **`/matches/{eventId}/commentary` (`df_lc_1_{eventId}`):** Reverse-chronological entries with `matchball` (`"90+6'"`), `MK` (`"90:00 +5:13"`), `MD` (text), and `match_comments` (`"whistle"`, `"substitution"`, `"goal"`).
- **`/matches/{eventId}/h2h` (`df_hh_1_{eventId}`):** Section markers `KA` (`"Overall"`, `"Home"`, `"Away"`) and `KB` (`"Last matches: Chelsea"`) followed by past match records with `encoded_id`, `date_timestamp`, `event_name`, `home_first_name`, `away_first_name`, `home_current_result`, `away_current_result`, and `KL` (`"3:0"`).

---

## 3. Tournament standings & top scorers

- **`/tournaments/{tournamentId}/tables/{stageId}` (`tx_...`)** only returns hash pointers in `header` (`available_tables`, `standingssignsindexes_table_hash`).
- **`/tournaments/{tournamentId}/overview/{stageId}?tab=1` (`to_...`)** returns the actual standings rows alongside form sub-records and zone legends:

| Key on `"TR"` row | Meaning in football table | Example |
|-------------------|---------------------------|---------|
| `TR` | Position / Rank | `"1"` |
| `participant_team_name`, `participant_team_id` | Team name & `participantId` | `"Arsenal"`, `"hA1Zm19f"` |
| `cricket_wins_with_abandoned` | Matches Played | `"13"` |
| `wins`, `draws`, `losses` | Wins / Draws / Losses | `"9"`, `"3"`, `"1"` |
| `cricket_net_run_rate` | Goals For : Against | `"20:10"` |
| `goals_for_against_diff` | Goal Difference | `"10"` |
| `tourn_played` | Points | `"30"` |
| `rank_key`, `rank_color` | Zone key & 6-char hex color | `"q1"`, `"004682"` |

Each `"TR"` record is followed by recent-form records (`last_match_type`: `"upcoming"`, `"w"`, `"d"`, `"l"`, plus `home_participant_name`, `away_participant_name`, `last_match_home_score`, `last_match_away_score`), and near the tail `legend_color` lists flat triples `["q1", "Promotion - Champions League (League phase)", "004682", ...]`.

- **`/tournaments/{tournamentId}/top-scorers/{stageId}` (`tt_...`):** Player rows contain `UA` (rank), `final` (player name), `up` (`playerId`), `team_name`, `player_team_id`, `goals`, and `assists`.

---

## 4. Day odds & parallel-array feeds

- **`/sports/{sportId}/odds` (`fo_{sportId}_...`):** Each record has `sharedindexes_event_id`, `main_bookmaker_id`, and opening/current 1X2 odds: `oddsindexes_odds_1` (home), `odds0` (draw), `oddsindexes_odds_2` (away), plus `*_previous`.
- **`/rankings/{rankingId}` & `/participants/{participantId}/transfers`:** Every item in `records[]` stores parallel string arrays `property_type[]` and `property_value[]` of identical length. Pair `zip(property_type, property_value)`:
  - On `/rankings/{rankingId}`: `"ID"` begins each player entry, followed by `PN` (name), `PI` (`playerId`), `CI` (`countryId`), `CN` (country), `RA` (rank), `RAP` (previous rank), `PO` (points), `PU` (player path), `TP` (tournaments).
  - On `/participants/{participantId}/transfers`: `VA` (club/player name), `PID` (`playerId`), `CRNA` (nationality), `DATE` (Unix timestamp), `TD` (`"in"`/`"out"`), `TT` (`"Loan"`/`"Transfer"`), `TJ` (fee), `TEAT` (`"1"` origin / `"2"` destination).
