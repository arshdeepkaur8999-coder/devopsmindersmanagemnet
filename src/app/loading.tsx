import Image from "next/image";

export default function RootLoading() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
      <div className="w-14 h-14 rounded-[14px] bg-white border border-border-subtle p-1.5 flex items-center justify-center shadow-sm mb-4">
        <Image
          src="/devopsminders-logo.jpg"
          alt="DevOpsMinders"
          width={44}
          height={44}
          className="w-full h-full object-contain rounded-[10px]"
          priority
        />
      </div>
      <p className="text-sm font-semibold text-forest">
        Loading DevOpsMinders GrowthOS AI...
      </p>
      <div className="mt-3 w-44 h-1.5 rounded-full bg-soft-green overflow-hidden border border-border-subtle">
        <div className="h-full w-1/2 rounded-full bg-lemon border-r-2 border-forest animate-pulse" />
      </div>
    </div>
  );
}
