import PortalNavbar from "@/app/components/PortalNavbar";

export default function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="portal-theme min-h-screen flex flex-col bg-[#09090B] text-[#FAFAFA]">
      <PortalNavbar />
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 pt-5 pb-24 md:py-8">
        {children}
      </div>
    </div>
  );
}

