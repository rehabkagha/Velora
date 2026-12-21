
const FeaturesBar = () => {
  const features = [
    {
      title: "Free Shipping",
      subtitle: "On orders over $100",
      icon: (
        <>
          <path d="M3 7h11v11H3z" />
          <path d="M14 11h4l3 3v4h-7z" />
          <circle cx="7.5" cy="19" r="2" />
          <circle cx="17.5" cy="19" r="2" />
        </>
      ),
    },
    {
      title: "24/7 Support",
      subtitle: "We're here to help",
      icon: (
        <>
          <path d="M4 13v-2a8 8 0 0 1 16 0v2" />
          <path d="M4 13h3v6H5a2 2 0 0 1-2-2v-2a2 2 0 0 1 1-2Z" />
          <path d="M20 13h-3v6h2a2 2 0 0 0 2-2v-2a2 2 0 0 0-1-2Z" />
          <path d="M17 19c0 2-2 3-5 3" />
        </>
      ),
    },
    {
      title: "Secure Payment",
      subtitle: "100% Secure Payment",
      icon: (
        <>
          <rect x="4" y="10" width="16" height="11" rx="2" />
          <path d="M8 10V7a4 4 0 0 1 8 0v3" />
          <path d="m10 15 1.5 1.5L14 14" />
        </>
      ),
    },
    {
      title: "Easy Returns",
      subtitle: "30-day Refund",
      icon: (
        <>
          <path d="M9 14 4 9l5-5" />
          <path d="M4 9h10a6 6 0 0 1 0 12h-2" />
        </>
      ),
    },
  ];

  return (
    <section className="w-full bg-white border-y border-gray-200 mt-20 lg:mt-24">
      <div className="w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 w-full">

          {features.map((feature, index) => (
            <div
              key={feature.title}
              className={`
                group
                w-full
                min-w-0
                flex items-center justify-center
                gap-4
                py-8 px-3
                transition-all duration-300
                hover:bg-gray-50

                ${index % 2 !== 0 ? "sm:border-l border-gray-200" : ""}
                ${index >= 2 ? "sm:border-t lg:border-t-0 border-gray-200" : ""}
                ${index !== 0 ? "lg:border-l border-gray-200" : ""}
              `}
            >
              {/* Icon */}
              <div className="
                w-12 h-12
                shrink-0
                rounded-full
                bg-gray-100
                flex items-center justify-center
                transition-all duration-300
                group-hover:bg-black
                group-hover:scale-105
              ">
                <svg
                  width="23"
                  height="23"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="
                    text-gray-800
                    transition-colors duration-300
                    group-hover:text-white
                  "
                >
                  {feature.icon}
                </svg>
              </div>

              {/* Text */}
              <div className="min-w-0 text-left">
                <h3 className="text-[14px] font-semibold text-gray-900 tracking-wide">
                  {feature.title}
                </h3>

                <p className="text-[12px] text-gray-500 mt-1">
                  {feature.subtitle}
                </p>
              </div>
            </div>
          ))}

        </div>
      </div>
    </section>
  );
};

export default FeaturesBar;
