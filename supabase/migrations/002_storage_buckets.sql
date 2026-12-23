-- ============================================================================
-- SPECTRAL Lab — Supabase Storage Buckets & Access Policies
-- ============================================================================

INSERT INTO storage.buckets (id, name, public)
VALUES
  ('publications-pdfs', 'publications-pdfs', TRUE),
  ('media-assets', 'media-assets', TRUE),
  ('notices-attachments', 'notices-attachments', TRUE)
ON CONFLICT (id) DO NOTHING;

-- Public read access for public buckets
CREATE POLICY "Public read publications-pdfs"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'publications-pdfs');

CREATE POLICY "Public read media-assets"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'media-assets');

CREATE POLICY "Public read notices-attachments"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'notices-attachments');

-- Admin-only upload, update, and delete
CREATE POLICY "Admin write storage objects"
  ON storage.objects FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
