import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import moment from 'moment';

export async function POST(request: Request) {
  try {
    // 1. Init Supabase with Service Role Key (Bypasses RLS)
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // 2. Parse User ID
    const { userId } = await request.json();
    if (!userId) return NextResponse.json({ error: "Missing User ID" }, { status: 400 });

    // 3. Fetch Data
    const { data: complaints } = await supabase
        .from('complaint_form')
        .select('*')
        .eq('user_uuid', userId);

    const { data: existingNotifs } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId);

    const currentNotifications = existingNotifs || [];
    const now = moment();
    const newInserts: any[] = [];

    // 4. Run Logic Engine
    for (const complaint of (complaints || [])) {
        const createdTime = moment(complaint.created_at);
        let message = "";

        //  TRIGGER 1: "Stuck" Alert 
        if (complaint.complaint_status === 'Stuck') {
            message = `Update: Your complaint '${complaint.complaint_title}' is currently marked as 'Stuck'. We are addressing the delay.`;
        }

        //  TRIGGER 2: "Request to Close" & Auto-Close 
        else if (complaint.complaint_status === 'Request to Close Case') {
            const actionNotif = currentNotifications.find(n => 
                n.complaint_id === complaint.complaint_id && n.message.includes("Action Required")
            );

            // AUTO-CLOSE RULE: If notified > 7 days ago, auto-close the case
            if (actionNotif && moment(now).diff(moment(actionNotif.created_at), 'days') >= 7) {
                 await supabase
                    .from('complaint_form')
                    .update({ complaint_status: 'Closed Case' })
                    .eq('complaint_id', complaint.complaint_id);
                 
                 message = `System: Complaint '${complaint.complaint_title}' was automatically Closed due to 7 days of inactivity.`;
            } else {
                 message = `Action Required: Admin has resolved '${complaint.complaint_title}'. Please verify and close the case.`;
            }
        }

        // 5. Deduplicate & Insert
        if (message) {
            const exists = currentNotifications.some(n => 
                n.complaint_id === complaint.complaint_id && n.message === message
            );

            if (!exists) {
                newInserts.push({
                    user_id: userId,
                    message,
                    complaint_id: complaint.complaint_id,
                    is_read: false,
                    created_at: now.toISOString()
                });
            }
        }
    }

    if (newInserts.length > 0) {
        await supabase.from('notifications').insert(newInserts);
    }

    return NextResponse.json({ success: true, count: newInserts.length });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}