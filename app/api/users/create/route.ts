import { NextRequest, NextResponse } from "next/server";
import supabaseAdmin from "@/lib/supabaseAdmin";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, phone, role, status, password, manager_id } = body;

    const finalPassword =
      password && password.length >= 6
        ? password
        : Math.random().toString(36).slice(-8);

    const { data: userData, error: userError } =
      await supabaseAdmin.auth.admin.createUser({
        email,
        password: finalPassword,
        email_confirm: true,
      });

    if (userError || !userData?.user) {
      return NextResponse.json(
        { error: "Failed to create Auth user!", detail: userError?.message },
        { status: 400 }
      );
    }

    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .insert([
        {
          id: userData.user.id,
          full_name: name,
          phone,
          role,
          status: status?.toLowerCase(),
          email,
          manager_id: manager_id || null,
        },
      ]);

    if (profileError) {
      return NextResponse.json({ error: "Failed to save profile!" }, { status: 400 });
    }

    return NextResponse.json({ success: true, uid: userData.user.id });
  } catch (e) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
