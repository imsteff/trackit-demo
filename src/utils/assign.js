// for the table and the detail rail: one transfer list and one copy of the toasts
export const CROSS_DEPT = {
  0: [
    { value: 'business-intelligence', label: 'Business Intelligence' },
    { value: 'it-projects-development', label: 'IT Projects' },
  ],
  1: [
    { value: 'business-intelligence', label: 'Business Intelligence' },
    { value: 'it-department', label: 'IT Support' },
  ],
  2: [
    { value: 'it-projects-development', label: 'IT Projects' },
    { value: 'it-department', label: 'IT Support' },
  ],
};

export const assignSuccessToast = ({ ticketId, dept, assignee, notified }) => {
  if (dept) {
    return {
      variant: 'info',
      title: `Ticket transferred to ${dept}.`,
      description: notified
        ? `${ticketId} is now with the ${dept} queue and they were emailed.`
        : `${ticketId} is now with the ${dept} queue.`,
    };
  }
  if (!assignee) {
    return { variant: 'success', title: 'Ticket set to Unassigned.', description: `${ticketId} updated.` };
  }
  return {
    variant: 'success',
    title: `Assigned to ${assignee}.`,
    description: notified ? `${ticketId} updated and ${assignee} was emailed.` : `${ticketId} updated.`,
  };
};

export const assignErrorToast = (dept, err) => ({
  title: dept ? "Couldn't transfer the ticket." : "Couldn't update the assignee.",
  description: err?.response?.data?.message || 'Your change was not saved. Please try again.',
});
