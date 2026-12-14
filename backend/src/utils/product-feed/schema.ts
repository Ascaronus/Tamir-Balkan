export const feedSchema = `
CREATE TABLE IF NOT EXISTS tamir_feed_version(
 id bigserial PRIMARY KEY,created timestamptz NOT NULL DEFAULT now(),
 site text NOT NULL,xml text NOT NULL,report jsonb NOT NULL,total integer NOT NULL
);
CREATE TABLE IF NOT EXISTS tamir_feed_state(
 id int PRIMARY KEY CHECK (id=1),active bigint REFERENCES tamir_feed_version(id),
 settings jsonb NOT NULL,revision int NOT NULL DEFAULT 1,paused boolean NOT NULL DEFAULT false,
 dirty bigint NOT NULL DEFAULT 1,processed bigint NOT NULL DEFAULT 0,
 updated timestamptz, due timestamptz NOT NULL DEFAULT now(),error text,attempt jsonb,
 pending int NOT NULL DEFAULT 0
);
INSERT INTO tamir_feed_state(id,settings) VALUES(1,'{"minutes":5,"excludedProducts":[],"excludedCategories":[],"googleCategories":{}}') ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS tamir_feed_log(
 id bigserial PRIMARY KEY,at timestamptz NOT NULL DEFAULT now(),actor text NOT NULL,action text NOT NULL,message text NOT NULL, exclusions jsonb
);
CREATE TABLE IF NOT EXISTS tamir_feed_check(
 url text PRIMARY KEY,kind text NOT NULL, evidence jsonb,due timestamptz NOT NULL DEFAULT now(),
 touched timestamptz NOT NULL DEFAULT now(),failures int NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS tamir_feed_due ON tamir_feed_check(due);
`
