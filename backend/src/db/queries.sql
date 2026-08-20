CREATE TABLE tasks (
	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	title TEXT NOT NULL,
	description TEXT,
	is_completed BOOLEAN DEFAULT FALSE,
	created_at TIMESTAMP DEFAULT now(),
	updated_at TIMESTAMP DEFAULT now()
);


INSERT INTO tasks (title)
VALUES ('My first task');

SELECT * FROM tasks;

TRUNCATE TABLE tasks