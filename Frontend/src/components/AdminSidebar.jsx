
const menuItems = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3" y="3" width="8" height="8" rx="1.5" />
        <rect x="13" y="3" width="8" height="8" rx="1.5" />
        <rect x="3" y="13" width="8" height="8" rx="1.5" />
        <rect x="13" y="13" width="8" height="8" rx="1.5" />
      </svg>
    ),
  },
  {
    id: "invoices",
    label: "Invoices",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M7 3h8l5 5v13H7z" />
        <path d="M15 3v5h5M10 13h7M10 17h7" />
      </svg>
    ),
  },
  {
    id: "products",
    label: "Products",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="m12 3 9 5-9 5-9-5 9-5Z" />
        <path d="m3 8 9 5 9-5M3 8v9l9 5 9-5V8M12 13v9" />
      </svg>
    ),
  },
  {
    id: "customers",
    label: "Customers",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="9" cy="8" r="3" />
        <path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 4v2" />
      </svg>
    ),
  },
];

function AdminSidebar({ activePage = "dashboard", onNavigate }) {
  return (
    <aside className="fixed right-4 top-24 z-40 hidden h-[calc(100vh-112px)] w-[270px] overflow-hidden rounded-[26px] border border-[#E9DFF2] bg-gradient-to-b from-white via-[#FBF8FD] to-[#F5EFFA] shadow-[0_12px_40px_rgba(65,35,100,0.10)] lg:flex lg:flex-col">

      {/* Decorative top */}
      <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-purple-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-16 h-48 w-48 rounded-full bg-[#DCC7F0]/50 blur-3xl" />

      {/* Brand */}
      <div className="relative border-b border-[#EEE6F4] px-6 pb-7 pt-8">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7442A5] to-[#3D176D] text-2xl font-black text-white shadow-lg shadow-purple-200">
            V
          </div>

          <div>
            <h2 className="text-[22px] font-black tracking-[2px] text-[#35204E]">
              VELORA.
            </h2>
            <p className="mt-0.5 text-[10px] font-bold tracking-[1.8px] text-[#9A83AC]">
              ADMIN WORKSPACE
            </p>
          </div>
        </div>

        <p className="mt-7 text-[10px] font-extrabold tracking-[2px] text-[#A18EAF]">
          MAIN MENU
        </p>
      </div>

      {/* Navigation */}
      <nav className="relative flex-1 space-y-2 px-4 py-5">
        {menuItems.map((item) => {
          const active = activePage === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate?.(item.id)}
              className={`group flex w-full items-center gap-4 rounded-2xl px-4 py-3.5 text-left transition-all duration-300 ${
                active
                  ? "bg-gradient-to-r from-[#7040A2] to-[#432078] text-white shadow-[0_8px_20px_rgba(83,43,130,0.25)]"
                  : "text-[#756481] hover:bg-white hover:text-[#542B80] hover:shadow-sm"
              }`}
            >
              <span className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
                active ? "bg-white/15 text-white" : "bg-[#F0E9F6] text-[#79539B] group-hover:bg-[#E8DDF2]"
              }`}>
                <span className="h-5 w-5">{item.icon}</span>
              </span>

              <span className="flex-1 text-sm font-bold">
                {item.label}
              </span>

              {active && (
                <span className="h-2 w-2 rounded-full bg-white shadow-[0_0_8px_white]" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Store information */}
      <div className="relative mx-4 mb-5 rounded-2xl border border-[#EAE0F1] bg-white/80 p-4 shadow-sm backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0E8F7] text-lg text-[#62358C]">
            ♡
          </div>
          <div>
            <p className="text-sm font-extrabold text-[#3C2555]">
              VELORA Store
            </p>
            <p className="mt-0.5 text-[11px] text-[#9A8AA6]">
              Administration Panel
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#EDF8F0] px-3 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_7px_rgba(16,185,129,0.5)]" />
          <span className="text-xs font-bold text-[#398354]">
            Store Operational
          </span>
        </div>
      </div>
    </aside>
  );
}

export default AdminSidebar;
