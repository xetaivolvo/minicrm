-- ========================================================
-- SUPABASE SCHEMA MIGRATION FOR MINI CRM (crm-app)
-- Copy toàn bộ nội dung file này dán vào SQL Editor trên Supabase Dashboard và bấm RUN
-- ========================================================

-- 1. BẢNG PROFILES (Lưu thông tin tài khoản người dùng & phân quyền)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  role TEXT DEFAULT 'sales', -- 'admin', 'manager', 'sales'
  status TEXT DEFAULT 'active', -- 'active', 'inactive'
  manager_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  permissions JSONB DEFAULT '{}',
  avatar_url TEXT,
  fcm_token TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Thêm cột nếu bảng đã tồn tại từ trước
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'sales';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS manager_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS permissions JSONB DEFAULT '{}';

-- Trigger tự động tạo record profile khi có User đăng ký mới
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role, status, avatar_url, created_at)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    'sales',
    'active',
    NEW.raw_user_meta_data->>'avatar_url',
    NOW()
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Enable RLS cho profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public profiles are viewable by authenticated users" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;

CREATE POLICY "Public profiles are viewable by authenticated users" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (true);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (true);


-- 2. BẢNG CONTACTS (Lưu thông tin khách hàng)
CREATE TABLE IF NOT EXISTS public.contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  zalo TEXT,
  company TEXT,
  company_size TEXT,
  industry TEXT,
  data_source TEXT,
  life_stage TEXT DEFAULT 'lead',
  position TEXT,
  address TEXT,
  tags TEXT[] DEFAULT '{}',
  notes TEXT,
  assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Authenticated users can read contacts" ON public.contacts;
DROP POLICY IF EXISTS "Authenticated users can insert contacts" ON public.contacts;
DROP POLICY IF EXISTS "Authenticated users can update contacts" ON public.contacts;
DROP POLICY IF EXISTS "Authenticated users can delete contacts" ON public.contacts;

CREATE POLICY "Authenticated users can read contacts" ON public.contacts FOR SELECT USING (true);
CREATE POLICY "Authenticated users can insert contacts" ON public.contacts FOR INSERT WITH CHECK (true);
CREATE POLICY "Authenticated users can update contacts" ON public.contacts FOR UPDATE USING (true);
CREATE POLICY "Authenticated users can delete contacts" ON public.contacts FOR DELETE USING (true);


-- 3. BẢNG CONTACT_HISTORY (Lưu nhật ký tương tác với khách hàng)
CREATE TABLE IF NOT EXISTS public.contact_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id UUID REFERENCES public.contacts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL DEFAULT 'note',
  note TEXT,
  action_time TIMESTAMPTZ DEFAULT NOW(),
  duration_min INTEGER DEFAULT 0,
  location TEXT,
  due_date TIMESTAMPTZ,
  attachment_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.contact_history ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Authenticated users can manage contact_history" ON public.contact_history;
CREATE POLICY "Authenticated users can manage contact_history" ON public.contact_history FOR ALL USING (true);


-- 4. BẢNG APPOINTMENTS (Lưu lịch hẹn & cuộc họp)
CREATE TABLE IF NOT EXISTS public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  type TEXT DEFAULT 'meeting',
  scheduled_at TIMESTAMPTZ NOT NULL,
  duration_min INTEGER DEFAULT 30,
  location TEXT,
  note TEXT,
  attendees TEXT[] DEFAULT '{}',
  created_by UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  contact_id UUID REFERENCES public.contacts(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Authenticated users can manage appointments" ON public.appointments;
CREATE POLICY "Authenticated users can manage appointments" ON public.appointments FOR ALL USING (true);


-- 5. BẢNG NOTIFICATIONS (Lưu thông báo hệ thống)
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  payload JSONB,
  priority TEXT DEFAULT 'normal',
  read_at TIMESTAMPTZ,
  link TEXT,
  contact_id UUID,
  contact_name TEXT,
  actor_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Authenticated users can manage notifications" ON public.notifications;
CREATE POLICY "Authenticated users can manage notifications" ON public.notifications FOR ALL USING (true);


-- 6. BẢNG NOTIFICATION_SETTINGS (Lưu cài đặt thông báo)
CREATE TABLE IF NOT EXISTS public.notification_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  enabled BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, type)
);

ALTER TABLE public.notification_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Authenticated users can manage notification_settings" ON public.notification_settings;
CREATE POLICY "Authenticated users can manage notification_settings" ON public.notification_settings FOR ALL USING (true);


-- 7. BẢNG AVATARS (Lưu thông tin ảnh đại diện)
CREATE TABLE IF NOT EXISTS public.avatars (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.avatars ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Authenticated users can manage avatars" ON public.avatars;
CREATE POLICY "Authenticated users can manage avatars" ON public.avatars FOR ALL USING (true);


-- 8. BẢNG APP_CONFIG (Lưu cấu hình hệ thống)
CREATE TABLE IF NOT EXISTS public.app_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  value JSONB,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.app_config ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Authenticated users can manage app_config" ON public.app_config;
CREATE POLICY "Authenticated users can manage app_config" ON public.app_config FOR ALL USING (true);


-- 9. VIEW DASHBOARD_CONTACTS_VIEW (Cho trang Dashboard)
CREATE OR REPLACE VIEW public.dashboard_contacts_view AS 
SELECT * FROM public.contacts;

