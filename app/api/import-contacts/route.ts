import { NextResponse } from "next/server";
import supabaseAdmin from "@/lib/supabaseAdmin";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const { contacts } = await req.json();

    if (!contacts || !Array.isArray(contacts)) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const allowedLifeStages = ["Subscriber", "Lead", "Opportunity", "Customer"];

    const cleanedContacts = contacts.map((c: any) => {
      const { errors, status, ...rest } = c;
      return {
        ...rest,
        tags: c.tags ? c.tags.split(",").map((t: string) => t.trim()) : [],
        assigned_to: c.assigned_to || null,
        created_by: c.created_by || null,
        next_appointment_at: c.next_appointment_at || null,
        life_stage: allowedLifeStages.includes(c.life_stage) ? c.life_stage : null,
      };
    });

    const emails = cleanedContacts.map((c) => c.email).filter(Boolean);
    const phones = cleanedContacts.map((c) => c.phone).filter(Boolean);

    const { data: existing, error: fetchError } = await supabaseAdmin
      .from("contacts")
      .select("email, phone")
      .or([
        `email.in.(${emails.map((e) => `"${e}"`).join(",")})`,
        `phone.in.(${phones.map((p) => `"${p}"`).join(",")})`,
      ].join(","));

    if (fetchError) {
      return NextResponse.json({ error: fetchError.message }, { status: 500 });
    }

    const existingEmails = new Set((existing || []).map((e: any) => e.email));
    const existingPhones = new Set((existing || []).map((e: any) => e.phone));

    const contactsToInsert = cleanedContacts.filter((c) => {
      return !(existingEmails.has(c.email) || existingPhones.has(c.phone));
    });

    const duplicates = cleanedContacts.filter((c) => {
      return existingEmails.has(c.email) || existingPhones.has(c.phone);
    });

    const { error: insertError } = await supabaseAdmin
      .from("contacts")
      .insert(contactsToInsert);

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      inserted: contactsToInsert.length,
      skipped: duplicates.length,
      duplicates,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Unknown error" }, { status: 500 });
  }
}
