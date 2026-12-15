BEGIN;

UPDATE public.leads
SET email = LOWER(TRIM(email))
WHERE email <> LOWER(TRIM(email));

ALTER TABLE public.leads
ADD CONSTRAINT leads_normalized_email_check
CHECK (email = LOWER(TRIM(email)));

ALTER TABLE public.leads
ADD CONSTRAINT unique_report_email
UNIQUE (report_id, email);

COMMIT;