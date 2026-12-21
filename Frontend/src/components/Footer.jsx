
function Footer() {
  const quickLinks = ["Home", "Products", "About Us", "Contact"];

  const serviceLinks = [
    "Help Center",
    "Shipping Policy",
    "Return Policy",
    "Privacy Policy",
  ];

  const linkClass =
    "block w-fit text-sm text-[#C9B9AA] hover:text-white hover:translate-x-1 transition-all duration-300";

  return (
    <footer className="mt-24 bg-[#38251D] border-t border-[#594235]">

      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16">

        {/* Main Footer */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-16 py-16 lg:py-20">

          {/* Brand */}
          <div>
            <a href="#" className="inline-block">
              <h2 className="text-3xl font-extrabold tracking-[2px] text-white">
                VELORA<span className="text-[#C69B76]">.</span>
              </h2>
            </a>

            <div className="w-12 h-1 rounded-full bg-gradient-to-r from-[#A87955] to-[#D8B99B] mt-5 mb-6" />

            <p className="text-sm text-[#C9B9AA] leading-7 max-w-[260px]">
              Discover your favorites and enjoy a
              seamless shopping experience with Velora.
            </p>

            {/* Social Icons */}
            <div className="flex items-center gap-3 mt-7">

              <a
                href="#"
                aria-label="Instagram"
                className="w-10 h-10 rounded-full border border-[#705444] flex items-center justify-center text-[#D8B99B] hover:bg-[#A87955] hover:text-white hover:border-[#A87955] transition-all duration-300"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="18" cy="6" r="1" fill="currentColor" />
                </svg>
              </a>

              <a
                href="#"
                aria-label="Facebook"
                className="w-10 h-10 rounded-full border border-[#705444] flex items-center justify-center text-[#D8B99B] hover:bg-[#A87955] hover:text-white hover:border-[#A87955] transition-all duration-300"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M13.5 21v-8h2.7l.4-3.1h-3.1V8c0-.9.3-1.5 1.6-1.5h1.7V3.7c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2H7.5V13h2.6v8h3.4Z" />
                </svg>
              </a>

              <a
                href="#"
                aria-label="TikTok"
                className="w-10 h-10 rounded-full border border-[#705444] flex items-center justify-center text-[#D8B99B] hover:bg-[#A87955] hover:text-white hover:border-[#A87955] transition-all duration-300"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.6 7.1a6.2 6.2 0 0 1-4.2-2V14a5.1 5.1 0 1 1-5.1-5.1c.4 0 .8 0 1.2.1v3a2.2 2.2 0 1 0 1.6 2.1V2h3a6.2 6.2 0 0 0 3.5 5.1Z" />
                </svg>
              </a>

            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-bold tracking-wider text-white uppercase mb-7">
              Explore
            </h3>

            <ul className="space-y-4">
              {quickLinks.map((item) => (
                <li key={item}>
                  <a href="#" className={linkClass}>
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="text-sm font-bold tracking-wider text-white uppercase mb-7">
              Customer Care
            </h3>

            <ul className="space-y-4">
              {serviceLinks.map((item) => (
                <li key={item}>
                  <a href="#" className={linkClass}>
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-bold tracking-wider text-white uppercase mb-7">
              Get In Touch
            </h3>

            <div className="space-y-5">

              <a
                href="mailto:support@velora.com"
                className="flex items-center gap-4 group"
              >
                <span className="w-11 h-11 shrink-0 rounded-xl bg-[#50392C] flex items-center justify-center text-[#D8B99B] group-hover:bg-[#A87955] group-hover:text-white transition-all duration-300">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="m3 7 9 6 9-6" />
                  </svg>
                </span>

                <span className="min-w-0">
                  <span className="block text-xs text-[#A99584] mb-1">
                    Email us
                  </span>
                  <span className="block text-sm font-medium text-[#D8C8B8] group-hover:text-white transition break-all">
                    support@velora.com
                  </span>
                </span>
              </a>

              <a
                href="tel:+201000000000"
                className="flex items-center gap-4 group"
              >
                <span className="w-11 h-11 shrink-0 rounded-xl bg-[#50392C] flex items-center justify-center text-[#D8B99B] group-hover:bg-[#A87955] group-hover:text-white transition-all duration-300">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                    <path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 11.2 18a19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 3.2 2 2 0 0 1 4.1 1h3a2 2 0 0 1 2 1.7l.5 3a2 2 0 0 1-.6 1.8L7.7 8.8a16 16 0 0 0 7.5 7.5l1.3-1.3a2 2 0 0 1 1.8-.6l3 .5a2 2 0 0 1 1.7 2Z" />
                  </svg>
                </span>

                <span>
                  <span className="block text-xs text-[#A99584] mb-1">
                    Call us
                  </span>
                  <span className="block text-sm font-medium text-[#D8C8B8] group-hover:text-white transition">
                    +20 100 000 0000
                  </span>
                </span>
              </a>

            </div>
          </div>

        </div>

        {/* Bottom Footer */}
        <div className="border-t border-[#594235] py-7 flex flex-col sm:flex-row items-center justify-between gap-4">

          <p className="text-xs text-[#A99584] text-center">
            © 2026 <span className="font-bold text-[#D8B99B]">VELORA</span>.
            All rights reserved.
          </p>

          <p className="text-xs text-[#A99584] text-center">
            Made with care for a better shopping experience.
          </p>

        </div>

      </div>
    </footer>
  );
}

export default Footer;
