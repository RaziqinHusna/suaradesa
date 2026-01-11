import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import moment from 'moment';

// Types for better code safety
interface DbNotification {
  id: number;
  created_at: string;
  message: string;
  complaint_id: number;
}

interface ComplaintData {
  complaint_id: number;
  created_at: string;
  complaint_status: string;
  technician_id: string | null;
  complaint_category: string;
  complaint_title: string;
}

export async function POST(request: Request) {
  try {
    // 1. Initialize Supabase with Service Role Key (Bypasses RLS)
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // 2. Fetch Existing Shared Notifications (user_id IS NULL)
    const { data: existingData, error: notifError } = await supabase
      .from('notifications')
      .select('*')
      .is('user_id', null);

    if (notifError) throw new Error(`Notification Fetch Error: ${notifError.message}`);
    const currentNotifications = (existingData as DbNotification[]) || [];

    // 3. Fetch All Complaints
    const { data: complaintData, error: complaintError } = await supabase
      .from('complaint_form')
      .select('*');

    if (complaintError) throw new Error(`Complaint Fetch Error: ${complaintError.message}`);

    const complaints = complaintData as ComplaintData[];
    const now = moment();
    const newInserts: any[] = [];

    // 4. Run Rules Engine
    for (const complaint of complaints) {
      if (!complaint.complaint_id) continue;

      const createdTime = moment(complaint.created_at);
      if (!createdTime.isValid()) continue;

      const daysElapsed = now.diff(createdTime, 'days');
      let message = "";

      // --- Rule 1: Case Submitted (Unreviewed) ---
      if (complaint.complaint_status === 'Case Submitted') {
        if (daysElapsed >= 7) {
          message = `ESCALATION: Complaint #${complaint.complaint_id} (${complaint.complaint_category}) unreviewed for ${daysElapsed} days.`;
        } else if (daysElapsed >= 3) {
          message = `Reminder: Complaint #${complaint.complaint_id} pending review for ${daysElapsed} days.`;
        }
      } 
      // --- Rule 2: In Review (No Technician) ---
      else if (complaint.complaint_status === 'In Review' && !complaint.technician_id) {
        if (daysElapsed >= 3) {
          message = `Action Required: Complaint #${complaint.complaint_id} is 'In Review' but has no technician assigned.`;
        }
      } 
      // --- Rule 3: In Progress (Stuck Check) ---
      else if (complaint.complaint_status === 'In Progress') {
        if (daysElapsed >= 7) {
          // Action: Auto-transition DB status to Stuck
          await supabase
            .from('complaint_form')
            .update({ 
              complaint_status: 'Stuck',
              complaint_reason_stuck: 'Auto-transitioned: In Progress for > 7 days.'
            })
            .eq('complaint_id', complaint.complaint_id);

          message = `SYSTEM UPDATE: Complaint #${complaint.complaint_id} auto-transitioned to 'Stuck' due to inactivity.`;
        }
      } 
      // --- Rule 4: Stuck (Escalation) ---
      else if (complaint.complaint_status === 'Stuck') {
        // If it has been stuck for a while (Total age > 14 days implies 7 days in progress + 7 days stuck)
        if (daysElapsed >= 14) {
          message = `ESCALATION: Complaint #${complaint.complaint_id} has been 'Stuck' for > 7 days. Please document delay cause.`;
        }
      }

      // 5. Prepare Insert (Avoid Duplicates)
      if (message) {
        // We only show the Latest/Most Urgent message for this complaint to avoid spam
        const alreadyExists = currentNotifications.some(n => 
          n.complaint_id === complaint.complaint_id && n.message === message
        );

        if (!alreadyExists) {
          newInserts.push({
            message: message,
            complaint_id: complaint.complaint_id,
            is_read: false,
            created_at: now.toISOString(),
            user_id: null // Shared Inbox
          });
        }
      }
    }

    // 6. Batch Insert
    if (newInserts.length > 0) {
      const { error: insertError } = await supabase
        .from('notifications')
        .insert(newInserts);

      if (insertError) throw new Error(`Insert Error: ${insertError.message}`);
    }

    return NextResponse.json({ success: true, count: newInserts.length });

  } catch (error: any) {
    console.error("Sync Error:", error.message);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}