/* هو القالب العام اللي يحتوي Sidebar و Navbar، هو الإطار اللي يتحط فيه كل شي. ويستقبل الصفحات المختلفة باش يعرضهم في نفس الهيكل العام. */
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/ui/Sidebar';
import Navbar from '../components/ui/Navbar';

const Layout = () => {
  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;