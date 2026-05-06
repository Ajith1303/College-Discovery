
CREATE TABLE public.colleges (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  established INT,
  type TEXT NOT NULL DEFAULT 'Private',
  rating NUMERIC(2,1) NOT NULL DEFAULT 0,
  fees_min INT NOT NULL DEFAULT 0,
  fees_max INT NOT NULL DEFAULT 0,
  courses TEXT[] NOT NULL DEFAULT '{}',
  image_url TEXT,
  description TEXT,
  placement_percentage NUMERIC(4,1),
  avg_package NUMERIC(10,2),
  highest_package NUMERIC(10,2),
  total_students INT,
  campus_size TEXT,
  website TEXT,
  accreditation TEXT,
  exam_cutoffs JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.colleges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read colleges" ON public.colleges FOR SELECT TO anon, authenticated USING (true);
