// app/api/admin/sync-notifications/route.ts
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import moment from 'moment';

// Define types locally since this runs server-side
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
}

export async function POST(request: Request) {
  try {
    // 1. Initialize Supabase (Server-Side)
    // We create a fresh client here to ensure it works in the Node.js environment
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    // 2. Fetch Existing Shared Notifications (user_id IS NULL)
    const { data: existingData, error: notifError } = await supabase
      .from('notifications')
      .select('*')
      .is('user_id', null);

    if (notifError) throw new Error(`Notification Fetch Error: ${notifError.message}`);
    
    let currentNotifications = (existingData as DbNotification[]) || [];

    // 3. Fetch Complaints
    const { data: complaintData, error: complaintError } = await supabase
      .from('complaint_form')
      .select('complaint_id, created_at, complaint_status, technician_id, complaint_category');

    if (complaintError) throw new Error(`Complaint Fetch Error: ${complaintError.message}`);

    const complaints = complaintData as ComplaintData[];
    const now = moment();
    const newInserts: any[] = [];

    // 4. Run The Rules Engine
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
      // --- Rule 2: In Review (No Tech Assigned) ---
      else if (complaint.complaint_status === 'In Review' && !complaint.technician_id) {
        if (daysElapsed >= 3) {
          message = `Action Required: Complaint #${complaint.complaint_id} is 'In Review' but has no technician assigned.`;
        }
      } 
      // --- Rule 3: In Progress (Stuck Check) ---
      else if (complaint.complaint_status === 'In Progress') {
        if (daysElapsed >= 7) {
          // Auto-update Status to Stuck
          await supabase
            .from('complaint_form')
            .update({ 
              complaint_status: 'Stuck',
              complaint_reason_stuck: 'Auto-transitioned: In Progress for > 7 days.'
            })
            .eq('complaint_id', complaint.complaint_id);

          message = `SYSTEM UPDATE: Complaint #${complaint.complaint_id} auto-transitioned to 'Stuck'.`;
        }
      } 
      // --- Rule 4: Stuck (Escalation) ---
      else if (complaint.complaint_status === 'Stuck') {
        if (daysElapsed >= 14) {
          message = `ESCALATION: Complaint #${complaint.complaint_id} has been 'Stuck' for extended period.`;
        }
      }

      // 5. Prepare Insert
      if (message) {
        const alreadyExists = currentNotifications.some(n => 
          n.complaint_id === complaint.complaint_id && n.message === message
        );

        if (!alreadyExists) {
          newInserts.push({
            message: message,
            complaint_id: complaint.complaint_id,
            is_read: false,
            created_at: now.toISOString(),
            user_id: null // Explicitly NULL for Shared Admin Inbox
          });
        }
      }
    }

    // 6. Execute Batch Insert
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