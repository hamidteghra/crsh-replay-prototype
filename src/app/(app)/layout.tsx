import { DemoProvider } from "@/lib/demo-store";
import { Header } from "@/components/Header";
import { Toast } from "@/components/Toast";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <DemoProvider>
      {/* The UI is drawn on the screenshots' 2000px design canvas and scaled to CSS pixels. */}
      <div className="ui-scale">
        <Header />
        <main>{children}</main>
        <Toast />
      </div>
    </DemoProvider>
  );
}
