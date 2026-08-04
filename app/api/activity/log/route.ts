import { NextRequest, NextResponse } from "next/server";
import supabaseAdmin from "@/lib/supabaseAdmin";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { user_id, action_type, target_id, target_type, detail } = body;

  if (target_type === "contact") {
    const { error: updateError } = await supabaseAdmin
      .from("contacts")
      .update({ last_updated_by: user_id })
      .eq("id", target_id);
    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    if ((action_type === "life_stage_changed" || action_type === "pipeline_moved") && detail?.to) {
      const { error: lifeStageError } = await supabaseAdmin
        .from("contacts")
        .update({ life_stage: detail.to })
        .eq("id", target_id);
      if (lifeStageError) {
        return NextResponse.json({ error: lifeStageError.message }, { status: 500 });
      }
    }
  }

  const { error } = await supabaseAdmin
    .from("activity_log")
    .insert([{ user_id, action_type, target_id, target_type, detail, created_at: new Date() }]);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}