require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);

async function seedData() {
  console.log("Đang nạp dữ liệu mẫu Contacts, Appointments & History...");

  const tuanId = 'c4c10d82-30be-4afb-a2bb-52b03f33e5ae';
  const haId   = '9b0ee9cf-c981-429e-bb32-11cefb279cf3';
  const ducId  = '3ca881a3-c25e-4b65-aac5-378e12978830';
  const tpNam  = '6b610553-644e-4d55-84ef-5d7888be597f';
  const tpBac  = '07d9ae87-26aa-4489-994e-9888e85cb1c6';

  // 1. Contacts
  const contacts = [
    {
      id: 'a1111111-1111-1111-1111-111111111111',
      name: 'Nguyen Van An',
      email: 'nguyenvanan@techcorp.vn',
      phone: '0901234567',
      zalo: '0901234567',
      company: 'Công ty TNHH Giải Pháp Công Nghệ TechCorp',
      company_size: '50-100 nhân sự',
      industry: 'Công nghệ thông tin',
      data_source: 'Website Form',
      life_stage: 'customer',
      position: 'Giám Đốc Công Nghệ (CTO)',
      address: '123 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh',
      tags: ['VIP', 'Chủ chốt', 'Khách hàng cũ'],
      notes: 'Đã ký hợp đồng giải pháp CRM trị giá 150tr năm 2024.',
      assigned_to: tuanId,
      created_by: tpNam,
    },
    {
      id: 'a2222222-2222-2222-2222-222222222222',
      name: 'Tran Thi Bich',
      email: 'bich.tran@vietdecor.com',
      phone: '0912345678',
      zalo: '0912345678',
      company: 'Công ty Thiết Kế Nội Thất Việt Decor',
      company_size: '10-50 nhân sự',
      industry: 'Thiết kế & Kiến trúc',
      data_source: 'Facebook Ads',
      life_stage: 'opportunity',
      position: 'Trưởng Phòng Thiết Kế',
      address: '456 Lê Văn Sỹ, Quận 3, TP. Hồ Chí Minh',
      tags: ['Tiềm năng cao', 'Cần tư vấn sâu'],
      notes: 'Đang quan tâm đến gói tư vấn chuyển đổi số doanh nghiệp.',
      assigned_to: tuanId,
      created_by: tpNam,
    },
    {
      id: 'a3333333-3333-3333-3333-333333333333',
      name: 'Le Hoang Cuong',
      email: 'cuong.le@hoanggiagroup.vn',
      phone: '0987654321',
      zalo: '0987654321',
      company: 'Tập đoàn Bất Động Sản Hoàng Gia',
      company_size: '500+ nhân sự',
      industry: 'Bất động sản',
      data_source: 'Giới thiệu',
      life_stage: 'lead',
      position: 'Giám Đốc Dự Án',
      address: '789 Nguyễn Văn Linh, Quận 7, TP. Hồ Chí Minh',
      tags: ['Dự án lớn', 'Doanh nghiệp lớn'],
      notes: 'Liên hệ từ sự kiện triển lãm CNTT 2024.',
      assigned_to: haId,
      created_by: tpBac,
    },
    {
      id: 'a4444444-4444-4444-4444-444444444444',
      name: 'Pham Dung',
      email: 'pham.dung@logisticsvn.com',
      phone: '0938889999',
      zalo: '0938889999',
      company: 'Công ty Cổ Phần Vận Tải Logistics Việt',
      company_size: '100-200 nhân sự',
      industry: 'Vận tải & Logistics',
      data_source: 'Google Search',
      life_stage: 'subscriber',
      position: 'Quản Lý Vận Hành',
      address: '12 Tôn Đức Thắng, Quận 1, TP. Hồ Chí Minh',
      tags: ['Đăng ký tin tức'],
      notes: 'Đăng ký nhận ebook hướng dẫn tối ưu quy trình kinh doanh.',
      assigned_to: ducId,
      created_by: tpNam,
    },
    {
      id: 'a5555555-5555-5555-5555-555555555555',
      name: 'Hoang Minh Tam',
      email: 'tam.hoang@greenfarm.vn',
      phone: '0977112233',
      zalo: '0977112233',
      company: 'Công ty Nông Nghiệp Sạch GreenFarm',
      company_size: '20-50 nhân sự',
      industry: 'Nông nghiệp',
      data_source: 'Cold Call',
      life_stage: 'opportunity',
      position: 'Giám Đốc Điều Hành (CEO)',
      address: '88 Đường 3/2, Quận 10, TP. Hồ Chí Minh',
      tags: ['Nóng', 'Chờ báo giá'],
      notes: 'Yêu cầu báo giá gói hạ tầng Cloud cho 30 nhân sự.',
      assigned_to: ducId,
      created_by: tpNam,
    }
  ];

  await supabaseAdmin.from('contacts').upsert(contacts);
  console.log("✅ Đã nạp thành công Contacts!");

  // 2. Appointments
  const tomorrow = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
  const next2Days = new Date(Date.now() + 48 * 3600 * 1000).toISOString();

  const appointments = [
    {
      id: 'b1111111-1111-1111-1111-111111111111',
      title: 'Họp demo sản phẩm phần mềm cho Việt Decor',
      type: 'demo',
      scheduled_at: tomorrow,
      duration_min: 45,
      location: 'Phòng họp Online (Google Meet)',
      note: 'Demo các tính năng quản lý pipeline và báo cáo doanh thu.',
      attendees: ['bich.tran@vietdecor.com'],
      contact_id: 'a2222222-2222-2222-2222-222222222222',
      created_by: tuanId
    },
    {
      id: 'b2222222-2222-2222-2222-222222222222',
      title: 'Cuộc gọi tư vấn hợp đồng với TechCorp',
      type: 'call',
      scheduled_at: next2Days,
      duration_min: 30,
      location: 'Điện thoại trực tiếp',
      note: 'Trao đổi lại về phụ lục hợp đồng gia hạn gói dịch vụ năm 2025.',
      attendees: ['nguyenvanan@techcorp.vn'],
      contact_id: 'a1111111-1111-1111-1111-111111111111',
      created_by: tuanId
    }
  ];

  await supabaseAdmin.from('appointments').upsert(appointments);
  console.log("✅ Đã nạp thành công Appointments!");

  // 3. Contact History
  const history = [
    {
      id: 'c1111111-1111-1111-1111-111111111111',
      contact_id: 'a2222222-2222-2222-2222-222222222222',
      user_id: tuanId,
      type: 'call',
      note: 'Đã gọi điện hỏi thăm nhu cầu và chốt lịch họp demo vào ngày mai.',
      duration_min: 15,
      location: 'Điện thoại'
    },
    {
      id: 'c2222222-2222-2222-2222-222222222222',
      contact_id: 'a1111111-1111-1111-1111-111111111111',
      user_id: tuanId,
      type: 'email',
      note: 'Đã gửi email nhắc lịch gia hạn hợp đồng phần mềm năm 2025.',
      duration_min: 5,
      location: 'Email'
    }
  ];

  await supabaseAdmin.from('contact_history').upsert(history);
  console.log("✅ Đã nạp thành công Contact History!");

  console.log("\n🎉 HOÀN TẤT NẠP TẤT CẢ DỮ LIỆU DEMO!");
}

seedData();
