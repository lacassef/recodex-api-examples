# UniqueStage

A **UniqueStage** represents a stage of a competition — for example a round, phase or
leg within a larger event structure. It is most relevant to sports organised in stages
(such as motorsport) and carries its own identity, name and branding colors.

**Where you'll see it:** stage‑based competitions and their season/standings endpoints.

**Related models:** [Category](Category.md) · [UniqueTournament](UniqueTournament.md) ·
[Tournament](Tournament.md).

### Example (trimmed)

```json
{
  "id": 40,
  "name": "Formula 1",
  "slug": "formula-1",
  "liveActivityEnabled": true,
  "category": { "id": 36, "name": "Formula 1", "slug": "formula-1", "flag": "formula-1" }
}
```

## Properties

- **category** (`Category`):
    - [Category](Category.md) to which the stage belongs.

- **id** (`number`):
    - Unique identifier for the stage.

- **liveActivityEnabled** (`boolean`):
    - Whether live activity tracking is enabled for this stage.

- **name** (`string`):
    - The official name of the stage. This could refer to the stage's round name, like "Quarterfinals" or "Group Stage".

- **primaryColorHex** (`string`):
    - The primary color of the stage, represented as a hexadecimal color code. This color may be used for branding, visual representation, or theming specific to this stage.

- **secondaryColorHex** (`string`):
    - The secondary color of the stage, also represented as a hexadecimal color code. This complements the primary color in the stage's visual identity.

- **slug** (`string`):
    - A URL-friendly identifier for the stage, often used in web applications for routing or identifying the stage in a readable manner.