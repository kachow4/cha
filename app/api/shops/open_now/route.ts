import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("shops")
    .select("*")
    .eq("user_id", user.id)
    .not("hours", "is", null);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Filter open shops in JS since hours logic is complex
  const now = new Date();
  const day = now.toLocaleDateString("en-US", { weekday: "long" }).toLowerCase();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const openShops = data.filter((shop) => {
    const todayHours = shop.hours?.[day];
    if (!todayHours) return false;
    const [open, close] = todayHours.split("-").map((t: string) => {
      const [h, m] = t.trim().split(":").map(Number);
      return h * 60 + m;
    });
    return currentMinutes >= open && currentMinutes < close;
  });

  return NextResponse.json(openShops);
}