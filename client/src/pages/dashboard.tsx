import MetricsCards from "@/components/dashboard/metrics-cards";
import RecentRFPs from "@/components/dashboard/recent-rfps";
import AIInsightsPanel from "@/components/dashboard/ai-insights-panel";
import QuotationAnalysis from "@/components/dashboard/quotation-analysis";
import ContractAuditSection from "@/components/dashboard/contract-audit-section";

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <MetricsCards />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RecentRFPs />
        </div>
        <AIInsightsPanel />
      </div>

      <QuotationAnalysis />
      
      <ContractAuditSection />
    </div>
  );
}
