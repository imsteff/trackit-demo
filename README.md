# TrackIT Demo

A frontend-only demo of a multi-department issue ticketing dashboard, built with
**React 18, Vite, Tailwind CSS, shadcn/ui (Radix) and Recharts**.

> Portfolio demo. **No backend**: every request is answered by an in-memory mock
> API (`src/services/api.js`) seeded from `src/mockData/`. Actions such as
> resolving, assigning, adding notes or saving views update that in-memory store,
> so the app feels live until you reload. Nothing is sent over the network.

## Features

- **Ticket queue** with stat cards, search, status / priority / assignee / type
  filters, sortable and resizable columns, and a side-panel ticket view.
- **Saved views and ticket groups**: save filter combinations as personal or
  shared views, and collect tickets into groups you can share with your team.
- **SLA tracking** for IT Projects and Business Intelligence: working-hours
  countdowns, due-soon / overdue badges, and per-priority targets editable in
  Settings.
- **Ticket detail**: helpdesk form, editable description, status, priority,
  category and type changes, resolve flow with root cause and device
  replacements, department transfer, merge / unmerge, internal notes, and a full
  activity history (audit trail and assignment turnover).
- **Email thread and reply composer** with attachments and an image gallery.
- **Jira links** with live-style issue status chips.
- **Global search** across ticket number, outlet and subject.
- **Notifications** bell with unread count and mark-as-read.
- **Merged tickets** list with a quick-view modal.
- **Reports**: KPI cards, status / category / resolution charts, reported vs
  resolved trend, filterable table and export.
- **Device replacement** report and **CMS** for categories and devices (IT
  Support admin).
- **Light and dark themes**, collapsible navigation rail, skeleton loaders.
- **Demo persona switcher** in the sidebar: IT Projects Admin, IT Support Admin,
  IT Projects Staff and Business Intelligence Admin, to preview each department
  and role without logging in.

## Getting started

```bash
npm install
npm run dev
```

The app opens straight into a signed-in demo session.

## Build

```bash
npm run build
npm run preview
```

## Notes

- Seed data (tickets, chats, notes, history, outlets, staff, categories,
  devices, views, groups, notifications) is generated in `src/mockData/seed.js`.
- `src/services/*` call the mock API with the same request and response shapes
  a real backend would use, so the UI behaves normally.
- All names, emails (`*@example.com`), ticket numbers and IDs are fictional.
