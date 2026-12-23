-- ============================================================================
-- SPECTRAL Lab — Resources (Datasets / Code / Tools) & Opportunities (Join Us)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.resources (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL CHECK (category IN ('datasets', 'source_code', 'pretrained_models', 'research_tools', 'benchmarks', 'educational')),
  research_area_id TEXT REFERENCES public.research_areas(id) ON DELETE SET NULL,
  research_area_title TEXT,
  repository_url TEXT,
  download_url TEXT,
  documentation_url TEXT,
  license TEXT,
  authors TEXT[] NOT NULL DEFAULT '{}',
  publication_reference TEXT,
  date_published DATE,
  published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.opportunities (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  type TEXT NOT NULL DEFAULT 'research_assistant',
  requirements TEXT[] NOT NULL DEFAULT '{}',
  application_instructions TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
  contact_email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read published resources" ON public.resources FOR SELECT USING (published = TRUE OR public.is_admin());
CREATE POLICY "Admin write resources" ON public.resources FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read opportunities" ON public.opportunities FOR SELECT USING (TRUE);
CREATE POLICY "Admin write opportunities" ON public.opportunities FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
