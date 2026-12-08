import { AppNav } from "@clawnify/app/client";
import { useApp } from "../context";
import type { View } from "../types";

const navItems: { view: View; path: string; label: string; icon: string }[] = [
  { view: "dashboard", path: "/", label: "Dashboard", icon: "home" },
  { view: "clients", path: "/clients", label: "Clients", icon: "users" },
  { view: "workouts", path: "/workouts", label: "Workouts", icon: "clipboard-list" },
  { view: "exercises", path: "/exercises", label: "Exercise library", icon: "list-checks" },
  { view: "schedule", path: "/schedule", label: "Schedule", icon: "calendar-days" },
  { view: "payments", path: "/payments", label: "Payments", icon: "credit-card" },
];

// One <AppNav>: inside Clawnify the dashboard draws this navigation, and
// opened directly the SDK draws it as the app's own sidebar (styled to the
// shell in styles.css). The dashboard is home: the app's name opens it.
export function Sidebar({ currentView }: { currentView: View }) {
  const { navigate, stats } = useApp();
  const counts: Partial<Record<View, number>> = { clients: stats.active_clients, exercises: stats.exercises };
  return (
    <AppNav
      title="Personal Training"
      icon="users"
      active={currentView}
      groups={[{
        items: navItems.map((item) => ({
          id: item.view, label: item.label, href: item.path, icon: item.icon,
          home: item.view === "dashboard",
          count: counts[item.view] || undefined,
        })),
      }]}
      onNavigate={(item) => navigate(item.href ?? "/")}
    />
  );
}
