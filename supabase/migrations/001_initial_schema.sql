-- ============================================================================
-- SPECTRAL Lab — Initial Supabase PostgreSQL Schema & RLS Policies
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Helper: auto-update updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. Admin Profiles (linked to auth.users; no public self-registration as admin)
CREATE TABLE IF NOT EXISTS public.admin_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'editor' CHECK (role IN ('super_admin', 'editor')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Helper function for RLS: checks if current authenticated user is an admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_profiles
    WHERE id = auth.uid() AND role IN ('super_admin', 'editor')
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- 2. Researchers / Team Members
CREATE TABLE IF NOT EXISTS public.people (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  role_category TEXT NOT NULL CHECK (role_category IN ('pi', 'advisor', 'researcher', 'student', 'alumni')),
  designation TEXT NOT NULL,
  department TEXT NOT NULL DEFAULT 'Department of CSE',
  institution TEXT NOT NULL DEFAULT 'Pabna University of Science and Technology (PUST)',
  bio TEXT NOT NULL DEFAULT '',
  research_interests TEXT[] NOT NULL DEFAULT '{}',
  email TEXT,
  photo_url TEXT,
  google_scholar_url TEXT,
  orcid_url TEXT,
  researchgate_url TEXT,
  github_url TEXT,
  linkedin_url TEXT,
  website_url TEXT,
  display_order INT NOT NULL DEFAULT 0,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  visible BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Research Areas
CREATE TABLE IF NOT EXISTS public.research_areas (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  short_description TEXT NOT NULL,
  full_description TEXT NOT NULL DEFAULT '',
  objectives TEXT[] NOT NULL DEFAULT '{}',
  display_order INT NOT NULL DEFAULT 0,
  visible BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Publications
CREATE TABLE IF NOT EXISTS public.publications (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  authors JSONB NOT NULL DEFAULT '[]',
  year INT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('journal', 'conference', 'book_chapter', 'preprint', 'thesis')),
  venue TEXT NOT NULL,
  quartile TEXT CHECK (quartile IN ('Q1', 'Q2', 'Q3', 'Q4')),
  impact_factor TEXT,
  volume TEXT,
  issue TEXT,
  pages TEXT,
  publisher TEXT,
  doi TEXT,
  url TEXT,
  abstract TEXT,
  graphical_abstract TEXT,
  pdf_url TEXT,
  keywords TEXT[] NOT NULL DEFAULT '{}',
  research_area_id TEXT REFERENCES public.research_areas(id) ON DELETE SET NULL,
  research_area_title TEXT,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  publication_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Research Projects
CREATE TABLE IF NOT EXISTS public.research_projects (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT NOT NULL,
  objectives TEXT[] NOT NULL DEFAULT '{}',
  research_area_id TEXT REFERENCES public.research_areas(id) ON DELETE SET NULL,
  research_area_title TEXT,
  status TEXT NOT NULL DEFAULT 'ongoing' CHECK (status IN ('ongoing', 'completed', 'proposed')),
  start_date DATE,
  end_date DATE,
  principal_investigator TEXT NOT NULL,
  funding_organization TEXT,
  image_url TEXT,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. News
CREATE TABLE IF NOT EXISTS public.news (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  excerpt TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'announcements',
  image_url TEXT,
  author TEXT NOT NULL DEFAULT 'SPECTRAL',
  publication_date DATE NOT NULL DEFAULT CURRENT_DATE,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Notices
CREATE TABLE IF NOT EXISTS public.notices (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  notice_date DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE,
  attachment_url TEXT,
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  pinned BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Events
CREATE TABLE IF NOT EXISTS public.events (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  event_date TIMESTAMPTZ NOT NULL,
  location TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT,
  registration_url TEXT,
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'completed', 'cancelled')),
  published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Gallery
CREATE TABLE IF NOT EXISTS public.gallery (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  media_url TEXT NOT NULL,
  media_type TEXT NOT NULL DEFAULT 'image' CHECK (media_type IN ('image', 'video')),
  category TEXT NOT NULL DEFAULT 'lab',
  display_order INT NOT NULL DEFAULT 0,
  published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Website Settings (single-row config)
CREATE TABLE IF NOT EXISTS public.website_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  lab_name TEXT NOT NULL DEFAULT 'SPECTRAL',
  lab_full_name TEXT NOT NULL,
  department TEXT NOT NULL,
  university TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  footer_text TEXT NOT NULL DEFAULT '',
  social_links JSONB NOT NULL DEFAULT '{}',
  metadata JSONB NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Activity Logs
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_publications_year ON public.publications(year DESC);
CREATE INDEX IF NOT EXISTS idx_publications_status ON public.publications(status);
CREATE INDEX IF NOT EXISTS idx_news_published_date ON public.news(published, publication_date DESC);
CREATE INDEX IF NOT EXISTS idx_notices_status_pinned ON public.notices(status, pinned DESC, notice_date DESC);
CREATE INDEX IF NOT EXISTS idx_projects_status ON public.research_projects(status);
CREATE INDEX IF NOT EXISTS idx_people_order ON public.people(visible, display_order ASC);

-- Enable RLS on all tables
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.people ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.research_areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.publications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.research_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- Public Read Policies (published/visible content only)
CREATE POLICY "Public read visible people" ON public.people FOR SELECT USING (visible = TRUE OR public.is_admin());
CREATE POLICY "Public read visible research_areas" ON public.research_areas FOR SELECT USING (visible = TRUE OR public.is_admin());
CREATE POLICY "Public read published publications" ON public.publications FOR SELECT USING (status = 'published' OR public.is_admin());
CREATE POLICY "Public read published projects" ON public.research_projects FOR SELECT USING (published = TRUE OR public.is_admin());
CREATE POLICY "Public read published news" ON public.news FOR SELECT USING (published = TRUE OR public.is_admin());
CREATE POLICY "Public read published notices" ON public.notices FOR SELECT USING (status = 'published' OR public.is_admin());
CREATE POLICY "Public read published events" ON public.events FOR SELECT USING (published = TRUE OR public.is_admin());
CREATE POLICY "Public read published gallery" ON public.gallery FOR SELECT USING (published = TRUE OR public.is_admin());
CREATE POLICY "Public read website_settings" ON public.website_settings FOR SELECT USING (TRUE);

-- Admin-only Write Policies
CREATE POLICY "Admin read own profile" ON public.admin_profiles FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Admin write people" ON public.people FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin write research_areas" ON public.research_areas FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin write publications" ON public.publications FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin write projects" ON public.research_projects FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin write news" ON public.news FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin write notices" ON public.notices FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin write events" ON public.events FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin write gallery" ON public.gallery FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin write website_settings" ON public.website_settings FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin read/insert activity_logs" ON public.activity_logs FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
