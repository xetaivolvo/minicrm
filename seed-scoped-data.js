require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);

async function seedScopedData() {
  console.log("Đang nạp dữ liệu phân quyền thực tế cho từng Sales & Trưởng phòng...");

  const tuanId = 'c4c10d82-30be-4afb-a2bb-52b03f33e5ae'; // Sales Tuấn (Miền Nam)
  const ducId  = '3ca881a3-c25e-4b65-aac5-378e12978830'; // Sales Đức (Miền Nam)
  const haId   = '9b0ee9cf-c981-429e-bb32-11cefb279cf3'; // Sales Hà (Miền Bắc)
  const tpNam  = '6b610553-644e-4d55-84ef-5d7888be597f'; // TP Trần Quốc Bảo (Miền Nam)
  const tpBac  = '07d9ae87-26aa-4489-994e-9888e85cb1c6'; // TP Nguyễn Thị Mai (Miền Bắc)
  const adminId = 'e157bd75-ac04-4293-9ded-f106105595a2'; // Admin

  // 1. Nạp danh sách Contacts chia theo từng Sales & Trưởng phòng
  const contacts = [
    // --- Khách hàng của Sales Lê Minh Tuấn (Miền Nam) ---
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
      tags: ['VIP', 'Chủ chốt', 'Miền Nam'],
      notes: 'Khách hàng Tuấn phụ trách. Đã ký hợp đồng 150 triệu.',
      assigned_to: tuanId,
      created_by: tuanId,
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
      tags: ['Tiềm năng cao', 'Miền Nam'],
      notes: 'Khách hàng Tuấn phụ trách. Quan tâm gói tư vấn 80 triệu.',
      assigned_to: tuanId,
      created_by: tuanId,
    },
    {
      id: 'a6666666-6666-6666-6666-666666666666',
      name: 'Phung Quoc Viet',
      email: 'viet.phung@dongduonghotel.vn',
      phone: '0903998877',
      zalo: '0903998877',
      company: 'Chuỗi Khách Sạn Đông Dương',
      company_size: '100-200 nhân sự',
      industry: 'Du lịch & Khách sạn',
      data_source: 'Giới thiệu',
      life_stage: 'lead',
      position: 'Tổng Giám Đốc',
      address: '15 Tôn Đức Thắng, Quận 1, TP. Hồ Chí Minh',
      tags: ['Lead nóng', 'Miền Nam'],
      notes: 'Tuấn đang liên hệ tư vấn hệ thống quản lý phòng.',
      assigned_to: tuanId,
      created_by: tuanId,
    },

    // --- Khách hàng của Sales Vũ Anh Đức (Miền Nam) ---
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
      tags: ['Đăng ký tin tức', 'Miền Nam'],
      notes: 'Khách hàng Đức phụ trách. Đăng ký nhận ebook.',
      assigned_to: ducId,
      created_by: ducId,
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
      tags: ['Chờ báo giá', 'Miền Nam'],
      notes: 'Khách hàng Đức phụ trách. Yêu cầu báo giá gói Cloud 50tr.',
      assigned_to: ducId,
      created_by: ducId,
    },
    {
      id: 'a7777777-7777-7777-7777-777777777777',
      name: 'Bui Thanh Tuan',
      email: 'tuan.bui@phonuong.vn',
      phone: '0908112244',
      zalo: '0908112244',
      company: 'Chuỗi Nhà Hàng Phố Nướng',
      company_size: '50-100 nhân sự',
      industry: 'F&B / Ẩm thực',
      data_source: 'Facebook Ads',
      life_stage: 'opportunity',
      position: 'Chủ Tịch HĐQT',
      address: '234 Nguyễn Trãi, Quận 5, TP. Hồ Chí Minh',
      tags: ['Chờ chốt', 'Miền Nam'],
      notes: 'Đức đang đàm phán hợp đồng POS & CRM 120tr.',
      assigned_to: ducId,
      created_by: ducId,
    },

    // --- Khách hàng của Sales Phạm Thu Hà (Miền Bắc) ---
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
      address: 'Hoàn Kiếm, Hà Nội',
      tags: ['Dự án lớn', 'Miền Bắc'],
      notes: 'Khách hàng Hà phụ trách. Dự án chuyển đổi số 500tr.',
      assigned_to: haId,
      created_by: haId,
    },
    {
      id: 'a8888888-8888-8888-8888-888888888888',
      name: 'Do Thi Thanh',
      email: 'thanh.do@hanoitextile.vn',
      phone: '0913556677',
      zalo: '0913556677',
      company: 'Tập Đoàn Dệt May Hà Nội',
      company_size: '500+ nhân sự',
      industry: 'Sản xuất & Dệt may',
      data_source: 'Triển lãm',
      life_stage: 'customer',
      position: 'Phó Tổng Giám Đốc',
      address: 'Hai Bà Trưng, Hà Nội',
      tags: ['Khách hàng cũ', 'VIP', 'Miền Bắc'],
      notes: 'Khách hàng Hà phụ trách. Hợp đồng ERP 300tr đã ký.',
      assigned_to: haId,
      created_by: haId,
    },

    // --- Khách hàng trực thuộc Trưởng Phòng Miền Nam (Trần Quốc Bảo) ---
    {
      id: 'a9999999-9999-9999-9999-999999999999',
      name: 'Ngo Minh Tri',
      email: 'tri.ngo@sgbank.com.vn',
      phone: '0909990011',
      zalo: '0909990011',
      company: 'Ngân Hàng Thương Mại Sài Gòn',
      company_size: '500+ nhân sự',
      industry: 'Tài chính & Ngân hàng',
      data_source: 'Đối tác chiến lược',
      life_stage: 'customer',
      position: 'Giám Đốc Khối CNTT',
      address: 'Quận 1, TP. Hồ Chí Minh',
      tags: ['Key Account', 'Trưởng phòng trực tiếp'],
      notes: 'Trưởng phòng Bảo trực tiếp quản lý hợp đồng 800tr.',
      assigned_to: tpNam,
      created_by: tpNam,
    },

    // --- Khách hàng trực thuộc Trưởng Phòng Miền Bắc (Nguyễn Thị Mai) ---
    {
      id: 'a0000000-0000-0000-0000-000000000000',
      name: 'Vũ Thanh Tùng',
      email: 'tung.vu@evnhanoi.vn',
      phone: '0912003344',
      zalo: '0912003344',
      company: 'Tổng Công Ty Điện Lực Hà Nội',
      company_size: '500+ nhân sự',
      industry: 'Năng lượng & Điện lực',
      data_source: 'Đấu thầu',
      life_stage: 'customer',
      position: 'Trưởng Ban CNTT',
      address: 'Cầu Giấy, Hà Nội',
      tags: ['Key Account', 'Trưởng phòng trực tiếp'],
      notes: 'Trưởng phòng Mai trực tiếp quản lý dự án 600tr.',
      assigned_to: tpBac,
      created_by: tpBac,
    }
  ];

  await supabaseAdmin.from('contacts').upsert(contacts);
  console.log("✅ Đã nạp thành công 10 Contacts phân quyền mượt mà!");

  // 2. Nạp Lịch hẹn cho từng Sales
  const tomorrow = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
  const next2Days = new Date(Date.now() + 48 * 3600 * 1000).toISOString();
  const next3Days = new Date(Date.now() + 72 * 3600 * 1000).toISOString();

  const appointments = [
    {
      id: 'b1111111-1111-1111-1111-111111111111',
      title: 'Họp demo phần mềm cho Việt Decor (Sales Tuấn)',
      type: 'demo',
      scheduled_at: tomorrow,
      duration_min: 45,
      location: 'Google Meet',
      note: 'Demo báo cáo doanh thu.',
      attendees: ['bich.tran@vietdecor.com'],
      contact_id: 'a2222222-2222-2222-2222-222222222222',
      created_by: tuanId
    },
    {
      id: 'b2222222-2222-2222-2222-222222222222',
      title: 'Tư vấn hợp đồng Phố Nướng (Sales Đức)',
      type: 'meeting',
      scheduled_at: next2Days,
      duration_min: 60,
      location: 'Nhà hàng Phố Nướng - Q5',
      note: 'Thỏa thuận chiết khấu hợp đồng 120tr.',
      attendees: ['tuan.bui@phonuong.vn'],
      contact_id: 'a7777777-7777-7777-7777-777777777777',
      created_by: ducId
    },
    {
      id: 'b3333333-3333-3333-3333-333333333333',
      title: 'Thuyết trình giải pháp BĐS Hoàng Gia (Sales Hà)',
      type: 'presentation',
      scheduled_at: next3Days,
      duration_min: 90,
      location: 'VP Hoàng Gia - Hà Nội',
      note: 'Thuyết trình cho Ban Giám Đốc.',
      attendees: ['cuong.le@hoanggiagroup.vn'],
      contact_id: 'a3333333-3333-3333-3333-333333333333',
      created_by: haId
    }
  ];

  await supabaseAdmin.from('appointments').upsert(appointments);
  console.log("✅ Đã nạp thành công Appointments theo từng Sales!");

  console.log("\n🎉 HOÀN TẤT NẠP DỮ LIỆU PHÂN QUYỀN!");
}

seedScopedData();
