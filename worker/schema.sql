CREATE TABLE IF NOT EXISTS users (
  discord_id TEXT PRIMARY KEY,
  nome TEXT,
  avatar TEXT,
  login TEXT,
  saldo INTEGER,
  saldo_em INTEGER,
  criado INTEGER
);
CREATE INDEX IF NOT EXISTS users_login ON users(login);
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  discord_id TEXT NOT NULL,
  expira INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS link_codes (
  code TEXT PRIMARY KEY,
  discord_id TEXT NOT NULL,
  expira INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  discord_id TEXT NOT NULL,
  login TEXT NOT NULL,
  listing_id TEXT NOT NULL,
  item TEXT,
  preco INTEGER,
  status TEXT NOT NULL,
  motivo TEXT,
  criado INTEGER NOT NULL,
  atualizado INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS orders_user ON orders(discord_id, criado);
CREATE INDEX IF NOT EXISTS orders_status ON orders(status);

-- Prefeitura Z: Depois da Queda (jogo do site)
CREATE TABLE IF NOT EXISTS game_accounts (
  discord_id TEXT PRIMARY KEY,
  estado TEXT NOT NULL,
  criado INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS characters (
  discord_id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  aparencia TEXT NOT NULL,
  origem TEXT NOT NULL,
  nivel INTEGER NOT NULL,
  xp INTEGER NOT NULL,
  flags TEXT NOT NULL,
  versao INTEGER NOT NULL,
  criado INTEGER NOT NULL,
  atualizado INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS role_assignments (
  id TEXT PRIMARY KEY,
  discord_id TEXT NOT NULL,
  papel TEXT NOT NULL,
  autor TEXT NOT NULL,
  motivo TEXT,
  criado INTEGER NOT NULL,
  expira INTEGER,
  revogado_em INTEGER,
  revogado_por TEXT
);
CREATE INDEX IF NOT EXISTS roles_conta ON role_assignments(discord_id, revogado_em);
CREATE TABLE IF NOT EXISTS admin_audit (
  id TEXT PRIMARY KEY,
  ator TEXT NOT NULL,
  alvo TEXT,
  acao TEXT NOT NULL,
  motivo TEXT,
  antes TEXT,
  depois TEXT,
  criado INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS audit_data ON admin_audit(criado);

-- Depois da Queda, etapa 2: estoque, equipamento, expedições e recibos
CREATE TABLE IF NOT EXISTS game_inventory (
  discord_id TEXT NOT NULL,
  item TEXT NOT NULL,
  qtd INTEGER NOT NULL DEFAULT 0 CHECK (qtd >= 0),
  PRIMARY KEY (discord_id, item)
);
CREATE TABLE IF NOT EXISTS game_equipment (
  id TEXT PRIMARY KEY,
  discord_id TEXT NOT NULL,
  item TEXT NOT NULL,
  condicao INTEGER NOT NULL DEFAULT 100,
  equipado INTEGER NOT NULL DEFAULT 0,
  criado INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS equip_dono ON game_equipment(discord_id);
CREATE TABLE IF NOT EXISTS game_expeditions (
  id TEXT PRIMARY KEY,
  discord_id TEXT NOT NULL,
  rota TEXT NOT NULL,
  semente INTEGER NOT NULL,
  regras INTEGER NOT NULL,
  inicio INTEGER NOT NULL,
  fim INTEGER NOT NULL,
  status TEXT NOT NULL,
  sim TEXT NOT NULL,
  resultado TEXT,
  encerrada_em INTEGER
);
-- uma expedição por personagem de cada vez: o banco recusa a segunda
CREATE UNIQUE INDEX IF NOT EXISTS exp_ativa ON game_expeditions(discord_id) WHERE status IN ('andamento', 'premiando');
CREATE INDEX IF NOT EXISTS exp_dono ON game_expeditions(discord_id, inicio);
-- recibo de cada ação econômica: garante que um clique repetido não vale duas vezes
CREATE TABLE IF NOT EXISTS game_ledger (
  id TEXT PRIMARY KEY,
  discord_id TEXT NOT NULL,
  tipo TEXT NOT NULL,
  dados TEXT NOT NULL,
  estado TEXT NOT NULL,
  criado INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS ledger_dono ON game_ledger(discord_id, criado);

-- ponte com o servidor: o que o mod do servidor anunciou que sabe fazer (ex.: entregar lootbox)
CREATE TABLE IF NOT EXISTS bridge_state (
  chave TEXT PRIMARY KEY,
  valor TEXT,
  em INTEGER NOT NULL
);

-- Extensão de Depois da Queda: instalação aditiva em D1.
CREATE TABLE IF NOT EXISTS game_class_tickets (
  id TEXT PRIMARY KEY,
  discord_id TEXT NOT NULL,
  criado INTEGER NOT NULL,
  usado INTEGER
);
CREATE UNIQUE INDEX IF NOT EXISTS ticket_pendente ON game_class_tickets(discord_id) WHERE usado IS NULL;
CREATE INDEX IF NOT EXISTS audit_alvo_data ON admin_audit(alvo, criado);
CREATE INDEX IF NOT EXISTS audit_acao_data ON admin_audit(acao, criado);

-- Guarda o excedente anterior à Comporta sem usá-lo na nova progressão.
CREATE TABLE IF NOT EXISTS game_comporta_xp_legado (
  discord_id TEXT PRIMARY KEY,
  xp_total_anterior INTEGER NOT NULL,
  xp_excedente INTEGER NOT NULL CHECK (xp_excedente > 0),
  registrado_em INTEGER NOT NULL
);
