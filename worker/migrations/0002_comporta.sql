-- Guarda o excedente anterior à Comporta sem usá-lo na nova progressão.
CREATE TABLE IF NOT EXISTS game_comporta_xp_legado (
  discord_id TEXT PRIMARY KEY,
  xp_total_anterior INTEGER NOT NULL,
  xp_excedente INTEGER NOT NULL CHECK (xp_excedente > 0),
  registrado_em INTEGER NOT NULL
);
