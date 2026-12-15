import { WorkspaceLoader } from "@/components/ui/WorkspaceLoader";

export default function RootLoading() {
  return (
    <WorkspaceLoader
      title="Loading GrowthOS AI..."
      subtitle="Preparing your multi-tenant workspace view."
      workspaceName="DevOpsMinders"
      stage="workspace"
      fullScreen={false}
    />
  );
}
