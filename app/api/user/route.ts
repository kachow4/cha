import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

// fetch current user profile from the users table
export async function GET() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
  
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("id", user.id)
      .single();
  
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
  
    return NextResponse.json(data);
  }

// update current user profile
export async function PATCH(request: Request) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
  
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  
    const body = await request.json();
  
    const { data, error } = await supabase
      .from("users")
      .update(body)
      .eq("id", user.id)
      .select()
      .single();
  
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  
    return NextResponse.json(data);
  }