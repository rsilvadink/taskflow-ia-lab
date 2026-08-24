ALTER TABLE tasks
ADD COLUMN IF NOT EXISTS author VARCHAR(10);

UPDATE tasks
SET author = 'Rafael'
WHERE author IS NULL OR author <> 'Rafael';

ALTER TABLE tasks
ALTER COLUMN author TYPE VARCHAR(10) USING left(author, 10);

ALTER TABLE tasks
ALTER COLUMN author SET NOT NULL;

ALTER TABLE tasks
ALTER COLUMN author SET DEFAULT 'Rafael';
