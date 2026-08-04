-- ========================================================
-- DEMO DATA SEED SCRIPT FOR MINI CRM (crm-app)
-- Nạp đầy đủ dữ liệu Auth Users, Profiles (Admin, Manager, Sales) & Contacts
-- Copy toàn bộ dán vào SQL Editor trên Supabase Dashboard và bấm RUN
-- ========================================================

-- Enable pgcrypto để mã hóa mật khẩu
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. NẠP USERS VÀO TẦNG AUTH.USERS (ĐỂ CÓ THỂ ĐĂNG NHẬP THẬT BẰNG MẬT KHẨU: Password123!)
INSERT INTO auth.users (
  id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at
) VALUES
(
  'e0000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000000',
  'authenticated',
  'authenticated',
  'admin@crm.vn',
  crypt('Password123!', gen_salt('bf')),
  NOW(),
  '{"provider": "email", "providers": ["email"]}',
  '{"full_name": "Nguyễn Văn Admin"}',
  NOW(),
  NOW()
),
(
  'e0000000-0000-0000-0000-000000000002',
  '00000000-0000-0000-0000-000000000000',
  'authenticated',
  'authenticated',
  'truongphong.nam@crm.vn',
  crypt('Password123!', gen_salt('bf')),
  NOW(),
  '{"provider": "email", "providers": ["email"]}',
  '{"full_name": "Trần Quốc Bảo"}',
  NOW(),
  NOW()
),
(
  'e0000000-0000-0000-0000-000000000003',
  '00000000-0000-0000-0000-000000000000',
  'authenticated',
  'authenticated',
  'truongphong.bac@crm.vn',
  crypt('Password123!', gen_salt('bf')),
  NOW(),
  '{"provider": "email", "providers": ["email"]}',
  '{"full_name": "Nguyễn Thị Mai"}',
  NOW(),
  NOW()
),
(
  'e0000000-0000-0000-0000-000000000004',
  '00000000-0000-0000-0000-000000000000',
  'authenticated',
  'authenticated',
  'sales.tuan@crm.vn',
  crypt('Password123!', gen_salt('bf')),
  NOW(),
  '{"provider": "email", "providers": ["email"]}',
  '{"full_name": "Lê Minh Tuấn"}',
  NOW(),
  NOW()
),
(
  'e0000000-0000-0000-0000-000000000005',
  '00000000-0000-0000-0000-000000000000',
  'authenticated',
  'authenticated',
  'sales.ha@crm.vn',
  crypt('Password123!', gen_salt('bf')),
  NOW(),
  '{"provider": "email", "providers": ["email"]}',
  '{"full_name": "Phạm Thu Hà"}',
  NOW(),
  NOW()
),
(
  'e0000000-0000-0000-0000-000000000006',
  '00000000-0000-0000-0000-000000000000',
  'authenticated',
  'authenticated',
  'sales.duc@crm.vn',
  crypt('Password123!', gen_salt('bf')),
  NOW(),
  '{"provider": "email", "providers": ["email"]}',
  '{"full_name": "Vũ Anh Đức"}',
  NOW(),
  NOW()
)
ON CONFLICT (id) DO NOTHING;


-- 2. NẠP DỮ LIỆU TÀI KHOẢN & VAI TRÒ (PROFILES: ADMIN, MANAGER, SALES)
INSERT INTO public.profiles (
  id, email, full_name, role, status, manager_id, phone, permissions
) VALUES
-- Admin (Tổng quản lý hệ thống)
(
  'e0000000-0000-0000-0000-000000000001',
  'admin@crm.vn',
  'Nguyễn Văn Admin (Tổng Quản Lý)',
  'admin',
  'active',
  NULL,
  '0909000001',
  '{"contacts": {"read": true, "write": true, "delete": true}, "analytics": {"read": true}}'
),
-- Manager 1 (Trưởng phòng Kinh Doanh Miền Nam)
(
  'e0000000-0000-0000-0000-000000000002',
  'truongphong.nam@crm.vn',
  'Trần Quốc Bảo (TP Kinh Doanh Miền Nam)',
  'manager',
  'active',
  NULL,
  '0909000002',
  '{"contacts": {"read": true, "write": true, "delete": false}, "analytics": {"read": true}}'
),
-- Manager 2 (Trưởng phòng Kinh Doanh Miền Bắc)
(
  'e0000000-0000-0000-0000-000000000003',
  'truongphong.bac@crm.vn',
  'Nguyễn Thị Mai (TP Kinh Doanh Miền Bắc)',
  'manager',
  'active',
  NULL,
  '0909000003',
  '{"contacts": {"read": true, "write": true, "delete": false}, "analytics": {"read": true}}'
),
-- Sales 1 (Nhân viên kinh doanh thuộc TP Nam)
(
  'e0000000-0000-0000-0000-000000000004',
  'sales.tuan@crm.vn',
  'Lê Minh Tuấn (NV Kinh Doanh)',
  'sales',
  'active',
  'e0000000-0000-0000-0000-000000000002',
  '0909000004',
  '{"contacts": {"read": true, "write": true, "delete": false}}'
),
-- Sales 2 (Nhân viên kinh doanh thuộc TP Bắc)
(
  'e0000000-0000-0000-0000-000000000005',
  'sales.ha@crm.vn',
  'Phạm Thu Hà (NV Kinh Doanh)',
  'sales',
  'active',
  'e0000000-0000-0000-0000-000000000003',
  '0909000005',
  '{"contacts": {"read": true, "write": true, "delete": false}}'
),
-- Sales 3 (Nhân viên kinh doanh thuộc TP Nam)
(
  'e0000000-0000-0000-0000-000000000006',
  'sales.duc@crm.vn',
  'Vũ Anh Đức (NV Kinh Doanh)',
  'sales',
  'active',
  'e0000000-0000-0000-0000-000000000002',
  '0909000006',
  '{"contacts": {"read": true, "write": true, "delete": false}}'
)
ON CONFLICT (id) DO UPDATE SET 
  role = EXCLUDED.role,
  status = EXCLUDED.status,
  manager_id = EXCLUDED.manager_id,
  full_name = EXCLUDED.full_name;


-- 3. NẠP DỮ LIỆU KHÁCH HÀNG MẪU (CONTACTS)
INSERT INTO public.contacts (
  id, name, email, phone, zalo, company, company_size, industry, data_source, life_stage, position, address, tags, notes, assigned_to, created_by
) VALUES
(
  'a1111111-1111-1111-1111-111111111111',
  'Nguyen Van An',
  'nguyenvanan@techcorp.vn',
  '0901234567',
  '0901234567',
  'Công ty TNHH Giải Pháp Công Nghệ TechCorp',
  '50-100 nhân sự',
  'Công nghệ thông tin',
  'Website Form',
  'customer',
  'Giám Đốc Công Nghệ (CTO)',
  '123 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh',
  ARRAY['VIP', 'Chủ chốt', 'Khách hàng cũ'],
  'Đã ký hợp đồng giải pháp CRM trị giá 150tr năm 2024.',
  'e0000000-0000-0000-0000-000000000004',
  'e0000000-0000-0000-0000-000000000002'
),
(
  'a2222222-2222-2222-2222-222222222222',
  'Tran Thi Bich',
  'bich.tran@vietdecor.com',
  '0912345678',
  '0912345678',
  'Công ty Thiết Kế Nội Thất Việt Decor',
  '10-50 nhân sự',
  'Thiết kế & Kiến trúc',
  'Facebook Ads',
  'opportunity',
  'Trưởng Phòng Thiết Kế',
  '456 Lê Văn Sỹ, Quận 3, TP. Hồ Chí Minh',
  ARRAY['Tiềm năng cao', 'Cần tư vấn sâu'],
  'Đang quan tâm đến gói tư vấn chuyển đổi số doanh nghiệp.',
  'e0000000-0000-0000-0000-000000000004',
  'e0000000-0000-0000-0000-000000000002'
),
(
  'a3333333-3333-3333-3333-333333333333',
  'Le Hoang Cuong',
  'cuong.le@hoanggiagroup.vn',
  '0987654321',
  '0987654321',
  'Tập đoàn Bất Động Sản Hoàng Gia',
  '500+ nhân sự',
  'Bất động sản',
  'Giới thiệu',
  'lead',
  'Giám Đốc Dự Án',
  '789 Nguyễn Văn Linh, Quận 7, TP. Hồ Chí Minh',
  ARRAY['Dự án lớn', 'Doanh nghiệp lớn'],
  'Liên hệ từ sự kiện triển lãm CNTT 2024.',
  'e0000000-0000-0000-0000-000000000005',
  'e0000000-0000-0000-0000-000000000003'
),
(
  'a4444444-4444-4444-4444-444444444444',
  'Pham Dung',
  'pham.dung@logisticsvn.com',
  '0938889999',
  '0938889999',
  'Công ty Cổ Phần Vận Tải Logistics Việt',
  '100-200 nhân sự',
  'Vận tải & Logistics',
  'Google Search',
  'subscriber',
  'Quản Lý Vận Hành',
  '12 Tôn Đức Thắng, Quận 1, TP. Hồ Chí Minh',
  ARRAY['Đăng ký tin tức'],
  'Đăng ký nhận ebook hướng dẫn tối ưu quy trình kinh doanh.',
  'e0000000-0000-0000-0000-000000000006',
  'e0000000-0000-0000-0000-000000000002'
),
(
  'a5555555-5555-5555-5555-555555555555',
  'Hoang Minh Tam',
  'tam.hoang@greenfarm.vn',
  '0977112233',
  '0977112233',
  'Công ty Nông Nghiệp Sạch GreenFarm',
  '20-50 nhân sự',
  'Nông nghiệp',
  'Cold Call',
  'opportunity',
  'Giám Đốc Điều Hành (CEO)',
  '88 Đường 3/2, Quận 10, TP. Hồ Chí Minh',
  ARRAY['Nóng', 'Chờ báo giá'],
  'Yêu cầu báo giá gói hạ tầng Cloud cho 30 nhân sự.',
  'e0000000-0000-0000-0000-000000000006',
  'e0000000-0000-0000-0000-000000000002'
)
ON CONFLICT (id) DO NOTHING;


-- 4. NẠP DỮ LIỆU LỊCH HẸN MẪU (APPOINTMENTS)
INSERT INTO public.appointments (
  id, title, type, scheduled_at, duration_min, location, note, attendees, contact_id, created_by
) VALUES
(
  'b1111111-1111-1111-1111-111111111111',
  'Họp demo sản phẩm phần mềm cho Việt Decor',
  'demo',
  NOW() + INTERVAL '1 day',
  45,
  'Phòng họp Online (Google Meet)',
  'Demo các tính năng quản lý pipeline và báo cáo doanh thu.',
  ARRAY['bich.tran@vietdecor.com'],
  'a2222222-2222-2222-2222-222222222222',
  'e0000000-0000-0000-0000-000000000004'
),
(
  'b2222222-2222-2222-2222-222222222222',
  'Cuộc gọi tư vấn hợp đồng với TechCorp',
  'call',
  NOW() + INTERVAL '2 days',
  30,
  'Điện thoại trực tiếp',
  'Trao đổi lại về phụ lục hợp đồng gia hạn gói dịch vụ năm 2025.',
  ARRAY['nguyenvanan@techcorp.vn'],
  'a1111111-1111-1111-1111-111111111111',
  'e0000000-0000-0000-0000-000000000004'
),
(
  'b3333333-3333-3333-3333-333333333333',
  'Gặp trực tiếp tư vấn giải pháp BĐS Hoàng Gia',
  'meeting',
  NOW() + INTERVAL '3 days',
  60,
  'Văn phòng BĐS Hoàng Gia - Q7',
  'Thuyết trình giải pháp chuyển đổi số cho khối dự án.',
  ARRAY['cuong.le@hoanggiagroup.vn'],
  'a3333333-3333-3333-3333-333333333333',
  'e0000000-0000-0000-0000-000000000005'
)
ON CONFLICT (id) DO NOTHING;


-- 5. NẠP DỮ LIỆU NHẬT KÝ TƯƠNG TÁC (CONTACT HISTORY)
INSERT INTO public.contact_history (
  id, contact_id, user_id, type, note, action_time, duration_min, location
) VALUES
(
  'c1111111-1111-1111-1111-111111111111',
  'a2222222-2222-2222-2222-222222222222',
  'e0000000-0000-0000-0000-000000000004',
  'call',
  'Đã gọi điện hỏi thăm nhu cầu và chốt lịch họp demo vào ngày mai.',
  NOW() - INTERVAL '2 hours',
  15,
  'Điện thoại'
),
(
  'c2222222-2222-2222-2222-222222222222',
  'a1111111-1111-1111-1111-111111111111',
  'e0000000-0000-0000-0000-000000000004',
  'email',
  'Đã gửi email nhắc lịch gia hạn hợp đồng phần mềm năm 2025.',
  NOW() - INTERVAL '1 day',
  5,
  'Email'
),
(
  'c3333333-3333-3333-3333-333333333333',
  'a5555555-5555-5555-5555-555555555555',
  'e0000000-0000-0000-0000-000000000006',
  'note',
  'Khách hàng có ngân sách khoảng 50-70 triệu, ưu tiên triển khai nhanh trong tháng này.',
  NOW() - INTERVAL '3 hours',
  0,
  'Ghi chú nội bộ'
)
ON CONFLICT (id) DO NOTHING;
