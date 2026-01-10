export const COMPLAINT_STATUS = {
  SUBMITTED: 'Case Submitted',
  IN_REVIEW: 'In Review',
  IN_PROGRESS: 'In Progress',
  STUCK: 'Stuck',
  CLOSED: 'Closed Case',
} as const;

export const RULES = {
  UNREVIEWED_WARNING_DAYS: 3,
  UNREVIEWED_ESCALATION_DAYS: 7,
  STUCK_AUTO_TRANSITION_DAYS: 7,
  STUCK_ESCALATION_DAYS: 14,
};