import svgPaths from "./svg-b3pxzx8ewm";

function Graph() {
  return (
    <div className="absolute bottom-0 left-0 right-0 top-[16.51%]" data-name="Graph">
      <div className="absolute bottom-[-0.11%] left-[-0.07%] right-0 top-[-0.05%]">
        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 978 193">
          <g id="Graph">
            <path
              clipRule="evenodd"
              d={svgPaths.p1ebd0140}
              fill="url(#paint0_linear_19_127)"
              fillRule="evenodd"
              id="Gradient"
            />
            <path d={svgPaths.pae4b400} id="Ouline Graph" stroke="var(--stroke-0, #0551F1)" strokeWidth="1.46705" />
          </g>
          <defs>
            <linearGradient
              gradientUnits="userSpaceOnUse"
              id="paint0_linear_19_127"
              x1="245.019"
              x2="245.019"
              y1="96.0434"
              y2="191.087"
            >
              <stop stopColor="#4379EE" stopOpacity="0.16" />
              <stop offset="1" stopColor="white" stopOpacity="0.176942" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  );
}

function TopSale() {
  return (
    <div className="absolute bottom-[88.04%] contents left-[24.01%] right-[67.97%] top-0" data-name="Top Sale">
      <div className="absolute bottom-[88.04%] left-[24.01%] right-[67.97%] top-0" data-name="Combined Shape">
        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 79 28">
          <path d={svgPaths.p3358cc00} fill="var(--fill-0, #4880FF)" id="Combined Shape" />
        </svg>
      </div>
      <div
        className="absolute font-['Product_Sans:Regular',_'Noto_Sans:Regular',_sans-serif] leading-[0] left-[25.96%] right-[69.94%] text-[#ffffff] text-[12px] text-nowrap"
        style={{ top: "calc(50% - 111.474px)", fontVariationSettings: "'CTGR' 0, 'wdth' 100, 'wght' 400" }}
      >
        <p className="block leading-[normal] whitespace-pre">₹ 6,664</p>
      </div>
    </div>
  );
}

export default function Group427322055() {
  return (
    <div className="relative size-full">
      <Graph />
      <TopSale />
    </div>
  );
}