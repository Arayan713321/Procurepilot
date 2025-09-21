import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Bell, Plus, Search } from "lucide-react";
import CreateRFPModal from "@/components/rfp/create-rfp-modal";

export default function Header() {
  const [isCreateRFPOpen, setIsCreateRFPOpen] = useState(false);

  return (
    <>
      <header className="bg-card border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">Procurement Dashboard</h1>
            <p className="text-sm text-muted-foreground mt-1">Monitor and manage your procurement processes</p>
          </div>
          <div className="flex items-center space-x-4">
            {/* Search */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-muted-foreground" />
              </div>
              <Input
                type="text"
                className="w-80 pl-10"
                placeholder="Search RFPs, vendors, contracts..."
                data-testid="input-search"
              />
            </div>
            
            {/* Quick Actions */}
            <Button 
              onClick={() => setIsCreateRFPOpen(true)}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-testid="button-create-rfp"
            >
              <Plus className="h-4 w-4 mr-2" />
              New RFP
            </Button>
            
            {/* Notifications */}
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              data-testid="button-notifications"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full w-5 h-5 text-xs flex items-center justify-center">
                3
              </span>
            </Button>
          </div>
        </div>
      </header>

      <CreateRFPModal 
        open={isCreateRFPOpen}
        onOpenChange={setIsCreateRFPOpen}
      />
    </>
  );
}
