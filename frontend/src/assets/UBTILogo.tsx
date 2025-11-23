// // import React from "react";

// // interface LogoProps {
// //   className?: string;
// // }

// // /**
// //  * Small, scalable UBTI logo.
// //  * - Default size: `h-8 w-auto` (small)
// //  * - Pass a different `className` to change size (e.g. "h-10", "h-6", "w-24")
// //  */
// // // export const UBTILogo: React.FC<LogoProps> = ({ className }) => {
// // //   const cls = className ?? "h-8 w-auto";

// // //   return (
// // //     <svg
// // //       viewBox="0 0 130 60"
// // //       className={cls}
// // //       xmlns="http://www.w3.org/2000/svg"
// // //       role="img"
// // //       aria-label="SmartHire"
// // //     >
// // //       <rect
// // //         x="2"
// // //         y="2"
// // //         width="40"
// // //         height="40"
// // //         rx="8"
// // //         fill="#00B9E4"
// // //         className="text-cyan-500"
// // //       />

// // //       <text
// // //         x="10"
// // //         y="34"
// // //         style={{
// // //           fontFamily: "Arial, sans-serif",
// // //           fontSize: "28px",
// // //           fontWeight: 700,
// // //           letterSpacing: "0.5px",
// // //         }}
// // //         fill="white"
// // //       >
// // //         U
// // //       </text>

// // //       <text
// // //         x="54"
// // //         y="36"
// // //         style={{
// // //           fontFamily: "Arial, sans-serif",
// // //           fontSize: "22px",
// // //           fontWeight: 700,
// // //         }}
// // //         className="fill-black dark:fill-white"
// // //       >
// // //         SmartHire
// // //       </text>
// // //     </svg>
// // //   );
// // // };
// // import logo from "./smarthiresvg.svg";

// // export const UBTILogo: React.FC<LogoProps> = ({ className }) => (
// //   <div className={`flex items-center ${className ?? ""}`}>
// //     {/* SVG logo */}
// //     <img
// //       src={logo}
// //       alt="SmartHire Logo"
// //       className="h-8 w-auto mr-2 
// //                  filter dark:invert"
// //     />

// //     {/* Brand text */}
// //     <span className="text-xl font-bold text-black dark:text-white">
// //       SmartHire
// //     </span>
// //   </div>
// // );
// import React from "react";
// import logo from "./smarthiresvg.svg";

// interface LogoProps {
//   size?: string; // e.g. "h-20", "h-28"
// }

// export const UBTILogo: React.FC<LogoProps> = ({ size = "h-10" }) => (
//   <div className="flex items-center gap-3">
//     {/* SVG logo */}
//     <img
//       src={logo}
//       alt="SmartHire Logo"
//       className={`${size} w-auto filter dark:invert`}
//     />

//     {/* Brand text */}
//     <span className={`${size === "h-20" ? "text-xl" : "text-3xl"} font-bold text-black dark:text-white`}>
//       SmartHire
//     </span>
//   </div>
// );
import React from "react";
import logo from "./smarthiresvg.svg";

interface LogoProps {
  size?: string; // e.g. "h-20", "h-28"
}

export const UBTILogo: React.FC<LogoProps> = ({ size = "h-10" }) => (
  <div className="flex items-center gap-3">
    {/* SVG logo */}
    <img
      src={logo}
      alt="SmartHire Logo"
      className={`${size} w-auto 
        filter 
        invert brightness-150`}
    />

    {/* Brand text — always white */}
    <span
      className={`${
        size === "h-20" ? "text-3xl" : "text-2xl"
      } font-bold tracking-tight text-white`}
    >
      SmartHire
    </span>
  </div>
);
