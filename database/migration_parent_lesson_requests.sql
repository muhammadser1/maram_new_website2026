-- Parent lesson requests (no login). Lesson date must be at least the next day.
CREATE SEQUENCE IF NOT EXISTS parent_lesson_requests_id_seq;

CREATE TABLE IF NOT EXISTS parent_lesson_requests (
  id integer NOT NULL DEFAULT nextval('parent_lesson_requests_id_seq'::regclass),
  full_name character varying(120) NOT NULL,
  class_name character varying(50) NOT NULL,
  subject character varying(80) NOT NULL,
  lesson_date date NOT NULL,
  hours numeric(4,2) NOT NULL,
  start_time time without time zone NOT NULL,
  end_time time without time zone NOT NULL,
  phone character varying(20) NOT NULL,
  note text,
  created_at timestamp without time zone DEFAULT now(),
  CONSTRAINT parent_lesson_requests_pkey PRIMARY KEY (id),
  CONSTRAINT parent_lesson_requests_hours_check CHECK (hours > 0 AND hours <= 8)
);

ALTER SEQUENCE parent_lesson_requests_id_seq OWNED BY parent_lesson_requests.id;

CREATE INDEX IF NOT EXISTS idx_parent_lesson_requests_date
  ON public.parent_lesson_requests USING btree (lesson_date);
