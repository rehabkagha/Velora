
import { useEffect, useState } from "react";

function HeroSection() {
  const images = [
    "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&auto=format&fit=crop&q=85",
    "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1200&auto=format&fit=crop&q=85",
  ];

  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveImage((prev) => (prev === 0 ? 1 : 0));
    }, 5500);

    return () => clearInterval(interval);
  }, []);

  const handleShopClick = () => {
    document.getElementById("products")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  return (
    <section className="w-full bg-white overflow-hidden pb-16 lg:pb-20">
      <div className="grid grid-cols-1 md:grid-cols-2 min-h-[460px] lg:min-h-[540px]">

        {/* Left Side - Hero Content */}
        <div className="flex items-center justify-center px-6 sm:px-10 lg:px-16 xl:px-20 py-16">

          <div className="w-full max-w-xl flex flex-col items-center text-center">

            <p className="text-[11px] sm:text-xs font-semibold tracking-[5px] text-gray-500 uppercase mb-7">
              Welcome to Velora
            </p>

            <h1 className="text-4xl sm:text-5xl lg:text-[64px] font-bold text-[#171717] leading-[1.15] tracking-[-2px]">
              Discover
              <br />
              Your Style.
            </h1>

            <div className="w-12 h-[2px] bg-black mt-7 mb-6" />

            <p className="text-gray-500 text-sm sm:text-base leading-8 max-w-[370px]">
              Find the products you love.
              Quality, style, and great value all in one place.
            </p>

            <button
              type="button"
              onClick={handleShopClick}
              className="
                mt-9 min-w-[195px] h-[54px] px-9
                inline-flex items-center justify-center gap-3
                rounded-full bg-black text-white
                text-sm font-semibold tracking-wide
                transition-all duration-300 ease-out
                hover:bg-[#333333]
                hover:shadow-xl
                hover:-translate-y-1
                active:scale-95
                focus:outline-none focus:ring-4 focus:ring-gray-200
              "
            >
              Explore Collection

              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </button>

          </div>
        </div>

        {/* Right Side - Image Slider */}
        <div className="relative min-h-[360px] md:min-h-full bg-gray-100 overflow-hidden">

          {images.map((image, index) => (
            <img
              key={image}
              src={image}
              alt={`Velora store collection ${index + 1}`}
              loading="eager"
              className={`
                absolute inset-0
                w-full h-full
                object-cover
                transition-opacity
                duration-[2500ms]
                ease-in-out
                ${activeImage === index ? "opacity-100" : "opacity-0"}
              `}
            />
          ))}

        </div>

      </div>
    </section>
  );
}

export default HeroSection;
