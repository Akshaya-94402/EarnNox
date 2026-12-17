/*
# Seed individual job services (subcategories) under the 4 top categories

1. New Table
- `job_services`: individual service rows that belong to a job category.
  Columns: id, category_id (FK to job_categories), name (unique per
  category), min_age (18 for local-category services, 13 otherwise),
  created_at.

2. Seed data (from the EarnNox spec, exact service lists)
- Creative (18 services): Canva Graphic Designing, Instagram Reels
  Creation, Video Editing, Product Photography, Product Catalog
  Designing, Festival Social Media Posts, Invitation Card Designing,
  Poster Designing, Logo Designing, YouTube Thumbnail Designing, Social
  Media Management, Business Advertisement Designing, Resume Designing,
  Presentation Designing, Infographic Designing, Digital Illustration,
  Photo Editing, Greeting Card Designing.
- Local (10 services, min_age 18): Society Event Assistance, Festival
  Event Assistance, Birthday Event Assistance, Product Promotion, Store
  Assistance, Local Business Promotion, Photography Assistance,
  Exhibition Assistance, Event Poster Distribution, Local Business Social
  Media Assistance.
- Educational (12 services): Tuition for Small Children, Basic Computer
  Teaching, English Speaking Practice, Homework Assistance, Educational
  Content Creation, Study Notes Preparation, Worksheet Creation,
  Flashcard Designing, Educational Presentation Creation, Subject
  Explanation Content, Quiz Creation, Handwriting Practice Material
  Creation.
- Remote (18 services): Content Writing, Blog Writing, Translation,
  Proofreading, Data Entry, Excel Data Management, PDF to Word Conversion,
  Document Formatting, PowerPoint Creation, Product Description Writing,
  Voice-over Recording, Transcription, Subtitle Creation, Image Tagging,
  Product Listing, Website Testing, Basic HTML/CSS Editing, Website
  Content Updating.

3. Security
- RLS enabled on job_services; public read (same as job_categories).
- Write access only via service_role (admin/server context).
- Grants: SELECT for anon + authenticated; full CRUD for service_role.

4. Notes
- Idempotent: rows inserted ON CONFLICT DO NOTHING using a unique
  (category_id, name) constraint. Safe to re-run.
- No destructive operations.
*/

CREATE TABLE IF NOT EXISTS public.job_services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES public.job_categories(id) ON DELETE CASCADE,
  name text NOT NULL,
  min_age integer NOT NULL DEFAULT 13 CHECK (min_age BETWEEN 13 AND 99),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (category_id, name)
);

ALTER TABLE public.job_services ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "job_services_public_read" ON public.job_services;
CREATE POLICY "job_services_public_read" ON public.job_services FOR SELECT
TO anon, authenticated USING (true);

GRANT SELECT ON public.job_services TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.job_services TO service_role;

-- Seed services per category (idempotent)
INSERT INTO public.job_services (category_id, name, min_age)
SELECT c.id, s.name, s.min_age
FROM public.job_categories c
JOIN (VALUES
  ('creative', 'Canva Graphic Designing', 13),
  ('creative', 'Instagram Reels Creation', 13),
  ('creative', 'Video Editing', 13),
  ('creative', 'Product Photography', 13),
  ('creative', 'Product Catalog Designing', 13),
  ('creative', 'Festival Social Media Posts', 13),
  ('creative', 'Invitation Card Designing', 13),
  ('creative', 'Poster Designing', 13),
  ('creative', 'Logo Designing', 13),
  ('creative', 'YouTube Thumbnail Designing', 13),
  ('creative', 'Social Media Management', 13),
  ('creative', 'Business Advertisement Designing', 13),
  ('creative', 'Resume Designing', 13),
  ('creative', 'Presentation Designing', 13),
  ('creative', 'Infographic Designing', 13),
  ('creative', 'Digital Illustration', 13),
  ('creative', 'Photo Editing', 13),
  ('creative', 'Greeting Card Designing', 13),
  ('local', 'Society Event Assistance', 18),
  ('local', 'Festival Event Assistance', 18),
  ('local', 'Birthday Event Assistance', 18),
  ('local', 'Product Promotion', 18),
  ('local', 'Store Assistance', 18),
  ('local', 'Local Business Promotion', 18),
  ('local', 'Photography Assistance', 18),
  ('local', 'Exhibition Assistance', 18),
  ('local', 'Event Poster Distribution', 18),
  ('local', 'Local Business Social Media Assistance', 18),
  ('educational', 'Tuition for Small Children', 13),
  ('educational', 'Basic Computer Teaching', 13),
  ('educational', 'English Speaking Practice', 13),
  ('educational', 'Homework Assistance', 13),
  ('educational', 'Educational Content Creation', 13),
  ('educational', 'Study Notes Preparation', 13),
  ('educational', 'Worksheet Creation', 13),
  ('educational', 'Flashcard Designing', 13),
  ('educational', 'Educational Presentation Creation', 13),
  ('educational', 'Subject Explanation Content', 13),
  ('educational', 'Quiz Creation', 13),
  ('educational', 'Handwriting Practice Material Creation', 13),
  ('remote', 'Content Writing', 13),
  ('remote', 'Blog Writing', 13),
  ('remote', 'Translation', 13),
  ('remote', 'Proofreading', 13),
  ('remote', 'Data Entry', 13),
  ('remote', 'Excel Data Management', 13),
  ('remote', 'PDF to Word Conversion', 13),
  ('remote', 'Document Formatting', 13),
  ('remote', 'PowerPoint Creation', 13),
  ('remote', 'Product Description Writing', 13),
  ('remote', 'Voice-over Recording', 13),
  ('remote', 'Transcription', 13),
  ('remote', 'Subtitle Creation', 13),
  ('remote', 'Image Tagging', 13),
  ('remote', 'Product Listing', 13),
  ('remote', 'Website Testing', 13),
  ('remote', 'Basic HTML/CSS Editing', 13),
  ('remote', 'Website Content Updating', 13)
) AS s(slug, name, min_age) ON c.slug = s.slug
ON CONFLICT (category_id, name) DO NOTHING;
