import { MobileNavigation } from "./components/MobileNavigation";
import { Sidebar } from "./components/Sidebar";
import { Topbar } from "./components/Topbar";
import { pageTitles } from "./data/navigation";
import { DashboardPage } from "./pages/DashboardPage";

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar activePage="dashboard" />
      <div className="md:pl-64">
        <Topbar currentPageTitle={pageTitles.dashboard} />
        <MobileNavigation activePage="dashboard" />
        <DashboardPage />
      </div>
    </div>
  );
}
