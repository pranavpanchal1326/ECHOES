import { Link, useLocation } from "wouter";
import { useAuth } from "@/components/auth-context";

const NAV_ITEMS = [
  { href: "/",         label: "Home"    },
  { href: "/memory",   label: "Memory"  },
  { href: "/clips",    label: "Clips"   },
  { href: "/journal",  label: "Journal" },
  { href: "/letters",  label: "Letters" },
  { href: "/tree",     label: "Tree"    },
  { href: "/settings", label: "Settings"},
];

export function Nav() {
  const { user } = useAuth();
  const [location] = useLocation();

  if (!user) return null;

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40"
      style={{
        background: "rgba(250,247,242,0.97)",
        backdropFilter: "blur(14px)",
        borderTop: "1px solid #D4C8B8",
      }}
    >
      <div className="w-full overflow-x-auto scrollbar-none">
        <div
          className="flex items-center py-2.5 px-1"
          style={{ minWidth: "max-content", margin: "0 auto", maxWidth: "600px", justifyContent: "space-between" }}
        >
          {NAV_ITEMS.map((item) => {
            const active =
              location === item.href ||
              (item.href !== "/" && location.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex flex-col items-center px-2.5 py-1 transition-colors duration-200 ${
                  active
                    ? "text-primary"
                    : "text-muted-foreground hover:text-secondary-foreground"
                }`}
              >
                <span
                  className={`font-sans tracking-[0.1em] uppercase transition-all ${
                    active ? "text-primary font-medium" : ""
                  }`}
                  style={{ fontSize: "9px" }}
                >
                  {item.label}
                </span>
                {active && (
                  <span
                    className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-4 h-[2px] bg-primary"
                    style={{ borderRadius: "0 0 2px 2px" }}
                  />
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
