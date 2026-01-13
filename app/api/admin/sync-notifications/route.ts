import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js'; 
import moment from 'moment';
import { COMPLAINT_STATUS } from '@/app/adminNotification/constants';

// Initialize Supabase Admin
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST() {
  try {
    const now = moment();
    
    // 1. Fetch all complaints
    const { data: complaints } = await supabase
      .from('complaint_form')
      .select('complaint_id, created_at, complaint_status, technician_id, complaint_category');

    // 2. Fetch existing notifications to prevent duplicates
    const { data: existingNotifs } = await supabase
      .from('notifications')
      .select('complaint_id, message');

    if (!complaints) return NextResponse.json({ success: true, count: 0 });

    const newInserts = [];

    // 3. Run Logic
    for (const complaint of complaints) {
        if (!complaint.complaint_id) continue;
        const createdTime = moment(complaint.created_at);
        const daysElapsed = now.diff(createdTime, 'days');
        let message = "";
        let notificationTimestamp = now.toISOString();

        if (complaint.complaint_status === 'Case Submitted') {
            if (daysElapsed >= 7) {
                message = `ESCALATION: Complaint #${complaint.complaint_id} (${complaint.complaint_category}) unreviewed for ${daysElapsed} days.`;
            } else if (daysElapsed >= 3) {
                message = `Reminder: Complaint #${complaint.complaint_id} pending review for ${daysElapsed} days.`;
            } else {
                message = `New Complaint: #${complaint.complaint_id} (${complaint.complaint_category}) has been submitted.`;
                notificationTimestamp = complaint.created_at;
            }
        } 
        
        else if (complaint.complaint_status === 'In Review' && !complaint.technician_id) {
            if (daysElapsed >= 3) {
                message = `Action Required: Complaint #${complaint.complaint_id} is 'In Review' but has no technician assigned.`;
            }
        }
        else if (complaint.complaint_status === 'Stuck') {
             if (daysElapsed >= 14) {
                 message = `ESCALATION: Complaint #${complaint.complaint_id} has been 'Stuck' for extended period.`;
             }
        }

        // 4. Queue Insert if it doesn't exist
        if (message) {
            const exists = existingNotifs?.some(n => 
                n.complaint_id === complaint.complaint_id && n.message === message
            );
            
            if (!exists) {
                newInserts.push({
                    message,
                    complaint_id: complaint.complaint_id,
                    is_read: false,
                    created_at: notificationTimestamp,
                  });
            }
        }
    }

    // 5. Commit to DB
    if (newInserts.length > 0) {
        await supabase.from('notifications').insert(newInserts);
    }

    return NextResponse.json({ success: true, newCount: newInserts.length });

  } catch (error) {
    return NextResponse.json({ error: 'Sync failed' }, { status: 500 });
  }
}