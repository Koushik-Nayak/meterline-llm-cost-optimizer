BEGIN;

ALTER TABLE public.leads
ADD COLUMN purpose TEXT NOT NULL DEFAULT 'report';

ALTER TABLE public.leads
ADD CONSTRAINT leads_purpose_check
CHECK (
  purpose IN (
    'report',
    'meterline-call',
    'price-drop'
  )
);

ALTER TABLE public.leads
DROP CONSTRAINT unique_report_email;

ALTER TABLE public.leads
ADD CONSTRAINT unique_report_email_purpose
UNIQUE (report_id, email, purpose);

COMMIT;
