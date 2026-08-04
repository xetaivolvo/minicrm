require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

const demoUsers = [
  { email: 'admin@crm.vn', password: 'Password123!', full_name: 'Nguyễn Văn Admin (Tổng Quản Lý)', role: 'admin' },
  { email: 'truongphong.nam@crm.vn', password: 'Password123!', full_name: 'Trần Quốc Bảo (TP Kinh Doanh Miền Nam)', role: 'manager' },
  { email: 'truongphong.bac@crm.vn', password: 'Password123!', full_name: 'Nguyễn Thị Mai (TP Kinh Doanh Miền Bắc)', role: 'manager' },
  { email: 'sales.tuan@crm.vn', password: 'Password123!', full_name: 'Lê Minh Tuấn (NV Kinh Doanh)', role: 'sales' },
  { email: 'sales.ha@crm.vn', password: 'Password123!', full_name: 'Phạm Thu Hà (NV Kinh Doanh)', role: 'sales' },
  { email: 'sales.duc@crm.vn', password: 'Password123!', full_name: 'Vũ Anh Đức (NV Kinh Doanh)', role: 'sales' },
];

async function createUsers() {
  console.log("Đang xử lý tạo tài khoản demo qua Supabase Admin API...");

  const createdProfiles = {};

  for (const u of demoUsers) {
    // 1. Tạo user mới chuẩn Supabase Auth
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email: u.email,
      password: u.password,
      email_confirm: true,
      user_metadata: { full_name: u.full_name }
    });

    if (error) {
      console.error(`❌ Lỗi tạo ${u.email}:`, error.message);
    } else {
      console.log(`✅ Đã tạo thành công Auth User: ${u.email} (ID: ${data.user.id})`);
      createdProfiles[u.email] = data.user.id;

      // 2. Cập nhật profile tương ứng
      await supabaseAdmin.from('profiles').upsert({
        id: data.user.id,
        email: u.email,
        full_name: u.full_name,
        role: u.role,
        status: 'active',
      });
    }
  }

  // 3. Cập nhật quan hệ Manager - Sales
  if (createdProfiles['sales.tuan@crm.vn'] && createdProfiles['truongphong.nam@crm.vn']) {
    await supabaseAdmin.from('profiles').update({ manager_id: createdProfiles['truongphong.nam@crm.vn'] }).eq('id', createdProfiles['sales.tuan@crm.vn']);
  }
  if (createdProfiles['sales.duc@crm.vn'] && createdProfiles['truongphong.nam@crm.vn']) {
    await supabaseAdmin.from('profiles').update({ manager_id: createdProfiles['truongphong.nam@crm.vn'] }).eq('id', createdProfiles['sales.duc@crm.vn']);
  }
  if (createdProfiles['sales.ha@crm.vn'] && createdProfiles['truongphong.bac@crm.vn']) {
    await supabaseAdmin.from('profiles').update({ manager_id: createdProfiles['truongphong.bac@crm.vn'] }).eq('id', createdProfiles['sales.ha@crm.vn']);
  }

  console.log("\n🎉 HOÀN TẤT XỬ LÝ TẠO 6 TÀI KHOẢN!");
}

createUsers();
