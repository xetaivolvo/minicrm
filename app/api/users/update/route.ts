import { NextRequest, NextResponse } from "next/server";
import supabaseAdmin from "@/lib/supabaseAdmin";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      id,
      name,
      email,
      phone,
      role,
      status,
      manager_id,
      password,
    } = body;

    if (!id) {
      return NextResponse.json({ error: "Missing user ID" }, { status: 400 });
    }

    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .update({
        full_name: name,
        email,
        phone,
        role,
        status,
        manager_id: manager_id || null,
      })
      .eq("id", id);

    if (profileError) {
      return NextResponse.json({ error: "Failed to update profile!" }, { status: 400 });
    }

    if (password && password.length >= 6) {
      const { error: authError } = await supabaseAdmin.auth.admin.updateUserById(id, { password });
      if (authError) {
        return NextResponse.json({ error: "Failed to update password!" }, { status: 400 });
      }
    }

    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
