export function hasHelpdeskForm(ticket) {
  const hd = ticket?.helpdesk;
  return !!(hd && (hd.subject || hd.description || hd.expected_behavior || hd.steps_to_replicate));
}
