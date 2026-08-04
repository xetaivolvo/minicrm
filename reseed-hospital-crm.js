require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error("Missing SUPABASE env variables!");
  process.exit(1);
}

const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function reseed() {
  console.log("🧹 BƯỚC 1: Xóa sạch dữ liệu demo cũ...");

  await supabaseAdmin.from('contact_history').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabaseAdmin.from('appointments').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabaseAdmin.from('notifications').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabaseAdmin.from('contacts').delete().neq('id', '00000000-0000-0000-0000-000000000000');

  // Delete old auth users
  const { data: oldUsersData } = await supabaseAdmin.auth.admin.listUsers();
  if (oldUsersData?.users) {
    for (const u of oldUsersData.users) {
      await supabaseAdmin.auth.admin.deleteUser(u.id);
    }
  }

  // Clear profiles
  await supabaseAdmin.from('profiles').delete().neq('id', '00000000-0000-0000-0000-000000000000');

  console.log("✅ Đã làm sạch toàn bộ dữ liệu cũ!");

  console.log("\n👤 BƯỚC 2: Khởi tạo 1 Trưởng phòng + 2 Nhân viên Sales...");

  const usersList = [
    {
      email: 'admin@t-cmedical.com.vn',
      password: 'Password123!',
      full_name: 'Nguyễn Văn Admin (Tổng Quản Lý)',
      role: 'admin',
    },
    {
      email: 'huyendtk@t-cmedical.com.vn',
      password: 'Password123!',
      full_name: 'Dương Thị Kim Huyền (Trưởng Phòng Kinh Doanh)',
      role: 'manager',
    },
    {
      email: 'halv@t-cmedical.com.vn',
      password: 'Password123!',
      full_name: 'Lê Văn Hạ (NV Kinh Doanh 1)',
      role: 'sales',
    },
    {
      email: 'dungna@t-cmedical.com.vn',
      password: 'Password123!',
      full_name: 'Nguyễn Anh Dũng (NV Kinh Doanh 2)',
      role: 'sales',
    },
  ];

  const userMap = {};

  for (const u of usersList) {
    const { data: newUser, error } = await supabaseAdmin.auth.admin.createUser({
      email: u.email,
      password: u.password,
      email_confirm: true,
      user_metadata: { full_name: u.full_name }
    });

    if (error) {
      console.error(`❌ Lỗi tạo ${u.email}:`, error.message);
    } else {
      userMap[u.email] = newUser.user.id;
      console.log(`  ✅ Đã tạo tài khoản: ${u.full_name} (${u.email})`);

      await supabaseAdmin.from('profiles').upsert({
        id: newUser.user.id,
        email: u.email,
        full_name: u.full_name,
        role: u.role,
        status: 'active',
      });
    }
  }

  // Update manager_id for sales reps
  const managerId = userMap['huyendtk@t-cmedical.com.vn'];
  const haId = userMap['halv@t-cmedical.com.vn'];
  const dungId = userMap['dungna@t-cmedical.com.vn'];

  if (haId && managerId) {
    await supabaseAdmin.from('profiles').update({ manager_id: managerId }).eq('id', haId);
  }
  if (dungId && managerId) {
    await supabaseAdmin.from('profiles').update({ manager_id: managerId }).eq('id', dungId);
  }

  console.log("\n🏥 BƯỚC 3: Nạp danh sách Khách hàng Bệnh viện vào Database...");

  const contactsToInsert = [
    // --- Bệnh viện do NV Lê Văn Hạ (halv@t-cmedical.com.vn) phụ trách ---
    {
      id: '11111111-1111-1111-1111-000000000001',
      name: 'BỆNH VIỆN BỆNH NHIỆT ĐỚI',
      email: 'lienhe@nhietdoi.org.vn',
      phone: '02839235804',
      company: 'Bệnh Viện Bệnh Nhiệt Đới TP.HCM',
      position: 'Trưởng Khoa Dược / Thiết Bị Y Tế',
      address: '764 Võ Văn Kiệt, Phường 1, Quận 5, TP. Hồ Chí Minh',
      life_stage: 'customer',
      data_source: 'Danh mục Y Tế',
      tags: ['Bệnh viện công lập', 'TCM037', 'Khách hàng VIP'],
      notes: 'Lê Văn Hạ phụ trách. Đã cung cấp thiết bị xét nghiệm chuyên khoa.',
      assigned_to: haId,
      created_by: managerId,
    },
    {
      id: '11111111-1111-1111-1111-000000000002',
      name: 'BỆNH VIỆN ĐA KHOA KHU VỰC THỦ ĐỨC',
      email: 'bvdkkvthuduc@tphcm.gov.vn',
      phone: '02838966824',
      company: 'Bệnh Viện Đa Khoa Khu Vực Thủ Đức',
      position: 'Trưởng Phòng Vật Tư Y Tế',
      address: '64 Lê Văn Chí, Linh Trung, Thủ Đức, TP. Hồ Chí Minh',
      life_stage: 'opportunity',
      data_source: 'Hồ sơ đấu thầu',
      tags: ['Bệnh viện công lập', 'TCM037', 'Đang báo giá'],
      notes: 'Lê Văn Hạ phụ trách. Đang đàm phán hợp đồng cung cấp vật tư y tế 120 triệu.',
      assigned_to: haId,
      created_by: managerId,
    },
    {
      id: '11111111-1111-1111-1111-000000000003',
      name: 'BỆNH VIỆN ĐA KHOA BÌNH THUẬN',
      email: 'bvdkbinhthuan@binhthuan.gov.vn',
      phone: '02523821041',
      company: 'Bệnh Viện Đa Khoa Tỉnh Bình Thuận',
      position: 'Phó Giám Đốc Bệnh Viện',
      address: 'Trường Chinh, Phú Tài, Phan Thiết, Bình Thuận',
      life_stage: 'lead',
      data_source: 'Giới thiệu',
      tags: ['Tỉnh Bình Thuận', 'TCM037', 'Tiềm năng'],
      notes: 'Lê Văn Hạ phụ trách. Đã gửi catalog sản phẩm máy móc y khoa 2025.',
      assigned_to: haId,
      created_by: managerId,
    },
    {
      id: '11111111-1111-1111-1111-000000000004',
      name: 'BỆNH VIỆN THÀNH PHỐ THỦ ĐỨC',
      email: 'bv.thuduc@tphcm.gov.vn',
      phone: '02837223556',
      company: 'Bệnh Viện TP Thủ Đức',
      position: 'Trưởng Khoa Xét Nghiệm',
      address: '29 Phú Châu, Tam Phú, Thủ Đức, TP. Hồ Chí Minh',
      life_stage: 'opportunity',
      data_source: 'Triển lãm Y Tế',
      tags: ['Bệnh viện hạng 1', 'TCM037'],
      notes: 'Lê Văn Hạ phụ trách. Yêu cầu demo máy xét nghiệm sinh hóa tự động.',
      assigned_to: haId,
      created_by: managerId,
    },

    // --- Bệnh viện do NV Nguyễn Anh Dũng (dungna@t-cmedical.com.vn) phụ trách ---
    {
      id: '22222222-2222-2222-2222-000000000001',
      name: 'BỆNH VIỆN NHI ĐỒNG THÀNH PHỐ CẦN THƠ',
      email: 'nhidongcantho@cantho.gov.vn',
      phone: '02923831234',
      company: 'Bệnh Viện Nhi Đồng TP Cần Thơ',
      position: 'Trưởng Phòng Kế Hoạch Tổng Hợp',
      address: '345 Nguyễn Văn Cừ, An Bình, Ninh Kiều, Cần Thơ',
      life_stage: 'customer',
      data_source: 'Danh mục Y Tế',
      tags: ['Cần Thơ', 'TCM058', 'Khách hàng VIP'],
      notes: 'Nguyễn Anh Dũng phụ trách. Đã giao hàng đợt 1 thiết bị chăm sóc nhi khoa.',
      assigned_to: dungId,
      created_by: managerId,
    },
    {
      id: '22222222-2222-2222-2222-000000000002',
      name: 'BỆNH VIỆN ĐA KHOA TRUNG ƯƠNG CẦN THƠ',
      email: 'bvdkbtwcantho@moh.gov.vn',
      phone: '02923820071',
      company: 'Bệnh Viện ĐK Trung Ương Cần Thơ',
      position: 'Giám Đốc Trung Tâm XN',
      address: '315 Nguyễn Văn Linh, An Khánh, Ninh Kiều, Cần Thơ',
      life_stage: 'opportunity',
      data_source: 'Hồ sơ thầu',
      tags: ['Tuyến Trung Ương', 'TCM058', 'Gói thầu lớn'],
      notes: 'Nguyễn Anh Dũng phụ trách. Đang tham gia gói thầu vật tư y tế 250 triệu.',
      assigned_to: dungId,
      created_by: managerId,
    },
    {
      id: '22222222-2222-2222-2222-000000000003',
      name: 'BỆNH VIỆN PHỤ SẢN THÀNH PHỐ CẦN THƠ',
      email: 'phusanct@cantho.gov.vn',
      phone: '02923912888',
      company: 'Bệnh Viện Phụ Sản TP Cần Thơ',
      position: 'Trưởng Khoa Phụ Sản',
      address: '106 Cách Mạng Tháng 8, Cái Khế, Ninh Kiều, Cần Thơ',
      life_stage: 'lead',
      data_source: 'Giới thiệu',
      tags: ['Cần Thơ', 'TCM058'],
      notes: 'Nguyễn Anh Dũng phụ trách. Khách hàng quan tâm siêu âm chẩn đoán hình ảnh.',
      assigned_to: dungId,
      created_by: managerId,
    },
    {
      id: '22222222-2222-2222-2222-000000000004',
      name: 'BỆNH VIỆN TIM MẠCH THÀNH PHỐ CẦN THƠ',
      email: 'timmachct@cantho.gov.vn',
      phone: '02923811999',
      company: 'Bệnh Viện Tim Mạch Cần Thơ',
      position: 'Trưởng Phòng Vật Tư',
      address: 'Trần Hưng Đạo, An Phú, Ninh Kiều, Cần Thơ',
      life_stage: 'subscriber',
      data_source: 'Website Form',
      tags: ['Tim Mạch', 'TCM058'],
      notes: 'Nguyễn Anh Dũng phụ trách. Đăng ký thông tin cập nhật thiết bị tim mạch.',
      assigned_to: dungId,
      created_by: managerId,
    },

    // --- Bệnh viện do Trưởng phòng Dương Thị Kim Huyền (huyendtk@t-cmedical.com.vn) trực tiếp quản lý ---
    {
      id: '33333333-3333-3333-3333-000000000001',
      name: 'BỆNH VIỆN CHỢ RẪY',
      email: 'bvchoray@choray.vn',
      phone: '02838554137',
      company: 'Bệnh Viện Chợ Rẫy TP.HCM',
      position: 'Trưởng Ban Quản Lý Dự Án Y Tế',
      address: '201B Nguyễn Chí Thanh, Phường 12, Quận 5, TP. Hồ Chí Minh',
      life_stage: 'customer',
      data_source: 'Dự án Quốc Gia',
      tags: ['Tuyến Đặc Biệt', 'Trực thuộc Trưởng phòng', 'Key Account'],
      notes: 'Trưởng phòng Kim Huyền trực tiếp quản lý. Hợp đồng hệ thống XN 1.2 Tỷ.',
      assigned_to: managerId,
      created_by: managerId,
    },
    {
      id: '33333333-3333-3333-3333-000000000002',
      name: 'BỆNH VIỆN THỐNG NHẤT',
      email: 'thongnhathospital@bvtn.org.vn',
      phone: '02838642142',
      company: 'Bệnh Viện Thống Nhất',
      position: 'Phó Giám Đốc Trung Tâm Y Khoa',
      address: '1 Lý Thường Kiệt, Phường 7, Tân Bình, TP. Hồ Chí Minh',
      life_stage: 'customer',
      data_source: 'Dự án Cán bộ',
      tags: ['Bệnh viện Trung Ương', 'Trực thuộc Trưởng phòng'],
      notes: 'Trưởng phòng Kim Huyền quản lý. Hợp đồng bảo trì hệ thống 400 triệu.',
      assigned_to: managerId,
      created_by: managerId,
    }
  ];

  const { error: contactsErr } = await supabaseAdmin.from('contacts').upsert(contactsToInsert);
  if (contactsErr) {
    console.error("❌ Lỗi nạp Contacts:", contactsErr.message);
  } else {
    console.log("✅ Đã nạp thành công 10 Bệnh viện lớn vào Database!");
  }

  console.log("\n📅 BƯỚC 4: Tạo lịch hẹn Demo & Cuộc gọi tư vấn cho từng Bệnh viện...");

  const tomorrow = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
  const next2Days = new Date(Date.now() + 48 * 3600 * 1000).toISOString();

  const appointments = [
    {
      id: 'b1111111-1111-1111-1111-111111111111',
      title: 'Demo máy xét nghiệm tự động tại BV TP Thủ Đức',
      type: 'demo',
      scheduled_at: tomorrow,
      duration_min: 60,
      location: 'Khoa Xét Nghiệm - BV TP Thủ Đức',
      note: 'Mang thiết bị mẫu đến demo cho Trưởng Khoa.',
      attendees: ['bv.thuduc@tphcm.gov.vn'],
      contact_id: '11111111-1111-1111-1111-000000000004',
      created_by: haId,
    },
    {
      id: 'b2222222-2222-2222-2222-222222222222',
      title: 'Họp thương thảo gói thầu tại BV ĐK Trung Ương Cần Thơ',
      type: 'meeting',
      scheduled_at: next2Days,
      duration_min: 90,
      location: 'Phòng họp Hội đồng - BV ĐK TW Cần Thơ',
      note: 'Thỏa thuận chi tiết điều khoản hợp đồng 250 triệu.',
      attendees: ['bvdkbtwcantho@moh.gov.vn'],
      contact_id: '22222222-2222-2222-2222-000000000002',
      created_by: dungId,
    }
  ];

  const { error: aptErr } = await supabaseAdmin.from('appointments').upsert(appointments);
  if (aptErr) {
    console.error("❌ Lỗi nạp Appointments:", aptErr.message);
  } else {
    console.log("✅ Đã nạp thành công Lịch hẹn mẫu!");
  }

  console.log("\n🎉 HOÀN TẤT TÁI KHỞI TẠO HỆ THỐNG CRM BỆNH VIỆN!");
}

reseed();
