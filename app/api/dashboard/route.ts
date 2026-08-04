import { NextResponse } from "next/server";
import supabaseAdmin from "@/lib/supabaseAdmin";
import dayjs from "dayjs";

export const dynamic = "force-dynamic";

export async function GET() {
  const { data: contacts = [] } = await supabaseAdmin
    .from("dashboard_contacts_view")
    .select("*");

  const { data: appointments = [] } = await supabaseAdmin
    .from("appointments")
    .select("scheduled_at");

  const stageArr = ["Subscriber", "Lead", "Opportunity", "Customer"];
  const lifeStageData = stageArr.map((stage) => ({
    name: stage,
    value: contacts.filter((c: any) => c.life_stage?.toLowerCase() === stage.toLowerCase()).length || 0,
  }));

  const startOfThisMonth = dayjs().startOf("month");
  const startOfLastMonth = dayjs().subtract(1, "month").startOf("month");

  const totalContacts = contacts.length;
  const totalCustomers = contacts.filter((c: any) => c.life_stage === "Customer").length;
  const conversionRate = totalContacts === 0 ? 0 : (totalCustomers / totalContacts) * 100;
  const totalLeads = contacts.filter((c: any) => c.life_stage === "Lead").length;

  const newContactsThisMonth = contacts.filter((c: any) =>
    c.created_at && dayjs(c.created_at).isAfter(startOfThisMonth)
  ).length;

  const newContactsLastMonth = contacts.filter((c: any) =>
    c.created_at && dayjs(c.created_at).isSame(startOfLastMonth, "month")
  ).length;

  const calcChange = (current: number, previous: number) => {
    if (previous === 0) return "+100%";
    const diff = current - previous;
    const percent = ((diff / previous) * 100).toFixed(1);
    return `${diff >= 0 ? "+" : ""}${percent}%`;
  };

  const stats = [
    {
      title: "Total Contacts",
      vietnamese: "Tổng số liên hệ",
      value: totalContacts,
      change: calcChange(newContactsThisMonth, newContactsLastMonth),
      changeType: "positive",
      icon: "Users",
    },
    {
      title: "Conversion Rate",
      vietnamese: "Tỷ lệ chuyển đổi",
      value: `${conversionRate.toFixed(1)}%`,
      change: "+0% from last month",
      changeType: "positive",
      icon: "TrendingUp",
    },
    {
      title: "Active Leads",
      vietnamese: "Khách hàng tiềm năng",
      value: totalLeads,
      change: "+0% from last month",
      changeType: "positive",
      icon: "Target",
    },
    {
      title: "New Contacts",
      vietnamese: "Liên hệ mới",
      value: newContactsThisMonth,
      change: calcChange(newContactsThisMonth, newContactsLastMonth),
      changeType: "positive",
      icon: "UserPlus",
    },
  ];

  const months = Array.from({ length: 12 }, (_, i) =>
    dayjs().subtract(11 - i, "month").startOf("month")
  );
  const activityData = months.map((month) => {
    const label = month.format("MMM YYYY");
    const contactsCount = contacts.filter((c: any) =>
      c.created_at && dayjs(c.created_at).isSame(month, "month")
    ).length;
    const appointmentsCount = appointments.filter((a: any) =>
      a.scheduled_at && dayjs(a.scheduled_at).isSame(month, "month")
    ).length;
    return {
      month: label,
      contacts: contactsCount,
      appointments: appointmentsCount,
    };
  });

  return NextResponse.json({
    stats,
    lifeStageData,
    activityData,
  });
}
