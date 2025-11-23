// // /* eslint-disable @typescript-eslint/no-explicit-any */
// // import React, { useEffect, useState } from "react";
// // import { useNavigate, Outlet, useLocation } from "react-router-dom";
// // import { CgProfile } from "react-icons/cg";
// // import { AiOutlineQuestionCircle } from "react-icons/ai";
// // import { FaChevronDown } from "react-icons/fa";
// // import { LuMoon, LuSun } from "react-icons/lu";

// // // ✅ use react-icons for menu icons
// // import {
// //   FiLayout,
// //   FiBriefcase,
// //   FiFileText,
// //   FiCalendar,
// //   FiCheckSquare,
// //   FiList,
// //   FiUsers,
// //   FiFilePlus,
// // } from "react-icons/fi";

// // import { getDiligenceFabricSDK } from "../services/DFService";
// // import config from "../config/default.json";
// // import { UBTILogo } from "../assets/UBTILogo";
// // import SupportSidebar from "../pages/SupportSidebar";

// // // ================= ICON HELPER =================
// // const getMenuIcon = (rawLabel: string) => {
// //   const label = rawLabel.trim().toLowerCase();
// //   const size = 16;

// //   if (label === "hr dashboards") return <FiLayout size={size} />;
// //   if (label === "management dashboard") return <FiBriefcase size={size} />;
// //   if (label === "job descriptions") return <FiFileText size={size} />;
// //   if (label === "schedules") return <FiCalendar size={size} />;
// //   if (label === "job description approvals") return <FiCheckSquare size={size} />;
// //   if (label === "job list") return <FiList size={size} />;
// //   if (label === "applicants") return <FiUsers size={size} />;
// //   if (label === "job creation") return <FiFilePlus size={size} />;

// //   // fallback
// //   return <FiLayout size={size} />;
// // };

// // // ================= COMPONENT =================
// // const Home: React.FC = () => {
// //   const navigate = useNavigate();
// //   const location = useLocation();

// //   // === State ===
// //   const [appMenuItems, setAppMenuItems] = useState<any[]>([]);
// //   const [nestedMenuItems, setNestedMenuItems] = useState<any[]>([]);
// //   const [activeMenu, setActiveMenu] = useState<string>("");
// //   const [open, setOpen] = useState(false);
// //   const [username, setUsername] = useState("");
// //   const [openMenus, setOpenMenus] = useState<{ [key: number]: boolean }>({});
// //   const [isSupportOpen, setIsSupportOpen] = useState(false);
// //   const [isDark, setIsDark] = useState(() =>
// //     localStorage.getItem("theme_mode")
// //       ? localStorage.getItem("theme_mode") === "dark"
// //       : window.matchMedia("(prefers-color-scheme: dark)").matches
// //   );

// //   const menuLocation = config.PUBLIC_MENU_LOCATION;

// //   // === Theme handling ===
// //   useEffect(() => {
// //     const root = document.documentElement;
// //     if (isDark) {
// //       root.classList.add("dark");
// //       localStorage.setItem("theme_mode", "dark");
// //     } else {
// //       root.classList.remove("dark");
// //       localStorage.setItem("theme_mode", "light");
// //     }
// //   }, [isDark]);

// //   const toggleTheme = () => setIsDark((v) => !v);

// //   // === Fetch menu ===
// //   const fetchDataMenu = async () => {
// //     try {
// //       const client = getDiligenceFabricSDK();
// //       const data = JSON.parse(localStorage.getItem("userData") || "{}");
// //       const userName = data.UserName || "";
// //       if (userName) setUsername(userName);

// //       const token = data.Token;
// //       if (!token) {
// //         navigate("/login");
// //         return;
// //       }

// //       const appMenuListResponse = await client
// //         .getApplicationRoleService()
// //         .getAllAccessibleMenus();

// //       if (!appMenuListResponse || !Array.isArray(appMenuListResponse)) {
// //         setAppMenuItems([]);
// //         return;
// //       }

// //       setAppMenuItems(appMenuListResponse);
// //     } catch (error) {
// //       console.error("Error fetching menu:", error);
// //       navigate("/login");
// //     }
// //   };

// //   const organizeMenuHierarchy = (items: any[]) => {
// //     const itemMap: { [key: number]: any } = {};
// //     const roots: any[] = [];

// //     items.forEach((item) => {
// //       itemMap[item.AppMenuID] = { ...item, children: [] };
// //     });

// //     items.forEach((item) => {
// //       if (item.ParenAppMenuID === 0) {
// //         roots.push(itemMap[item.AppMenuID]);
// //       } else if (itemMap[item.ParenAppMenuID]) {
// //         itemMap[item.ParenAppMenuID].children.push(itemMap[item.AppMenuID]);
// //       }
// //     });

// //     return roots;
// //   };

// //   useEffect(() => {
// //     fetchDataMenu();
// //     // eslint-disable-next-line react-hooks/exhaustive-deps
// //   }, []);

// //   useEffect(() => {
// //     if (appMenuItems.length > 0) {
// //       const structuredMenu = organizeMenuHierarchy(appMenuItems);
// //       setNestedMenuItems(structuredMenu);
// //     }
// //   }, [appMenuItems]);

// //   const handleLogout = () => {
// //     localStorage.clear();
// //     window.location.href = "/login";
// //   };

// //   // === Sidebar interactions ===
// //   const handleToggle = (menuId: number) => {
// //     setOpenMenus((prev) => ({
// //       ...prev,
// //       [menuId]: !prev[menuId],
// //     }));
// //   };

// //   const sideMenuhandleItemClick = (item: any) => {
// //     if (item.AppMenuActionURL) {
// //       try {
// //         const url = new URL(item.AppMenuActionURL);
// //         const relativePath = url.pathname || "/";
// //         navigate(relativePath);
// //       } catch {
// //         const cleanPath = item.AppMenuActionURL.startsWith("/")
// //           ? item.AppMenuActionURL
// //           : `/${item.AppMenuActionURL}`;
// //         navigate(cleanPath);
// //       }
// //     }
// //     setActiveMenu(item.AppMenuID);
// //   };

// //   const renderSidebarMenuItems = (menuItems: any[]) =>
// //     menuItems.map((item: any) => {
// //       const isActive = item.AppMenuID === activeMenu;
// //       const isSubmenuOpen = openMenus[item.AppMenuID] || false;

// //       return (
// //         <div key={item.AppMenuID} className="flex flex-col space-y-2">
// //           <button
// //             type="button"
// //             className={`flex w-full items-center gap-3 px-3 py-2 rounded-md text-xs font-medium transition-colors ${
// //               isActive
// //                 ? "bg-[#5b21ff] text-white shadow-sm"
// //                 : "text-gray-200 dark:text-gray-300 hover:bg-gray-700/70"
// //             }`}
// //             onClick={() => sideMenuhandleItemClick(item)}
// //           >
// //             <span className="flex-shrink-0 text-gray-300 dark:text-gray-100">
// //               {getMenuIcon(item.AppMenuLabel || "")}
// //             </span>
// //             <span className="truncate">{item.AppMenuLabel}</span>
// //             {item.children?.length > 0 && (
// //               <FaChevronDown
// //                 onClick={(e) => {
// //                   e.stopPropagation();
// //                   handleToggle(item.AppMenuID);
// //                 }}
// //                 className={`ml-auto text-[10px] transition-transform ${
// //                   isSubmenuOpen ? "rotate-90" : ""
// //                 }`}
// //               />
// //             )}
// //           </button>

// //           {isSubmenuOpen && item.children?.length > 0 && (
// //             <div className="ml-4 border-l border-gray-700 pl-3 space-y-1">
// //               {renderSidebarMenuItems(item.children)}
// //             </div>
// //           )}
// //         </div>
// //       );
// //     });

// //   // === Top navigation items (for menuLocation !== "side") ===
// //   const renderTopMenuItems = (menuItems: any[]) => (
// //     <ul className="flex items-center space-x-8">
// //       {menuItems.map((item: any) => {
// //         const isActive = item.AppMenuID === activeMenu;
// //         return (
// //           <li key={item.AppMenuID}>
// //             <button
// //               type="button"
// //               onClick={() => sideMenuhandleItemClick(item)}
// //               className="group relative pb-1 text-xs font-medium flex items-center gap-2"
// //             >
// //               <span className="flex-shrink-0 text-gray-600 dark:text-gray-100">
// //                 {getMenuIcon(item.AppMenuLabel || "")}
// //               </span>
// //               <span
// //                 className={`transition-colors ${
// //                   isActive
// //                     ? "text-[#5b21ff]"
// //                     : "text-gray-800 dark:text-gray-100 group-hover:text-[#5b21ff]"
// //                 }`}
// //               >
// //                 {item.AppMenuLabel}
// //               </span>
// //               <span
// //                 className={`absolute left-0 -bottom-0.5 h-[2px] rounded-full transition-transform origin-left ${
// //                   isActive
// //                     ? "bg-[#5b21ff] scale-x-100"
// //                     : "bg-[#5b21ff] scale-x-0 group-hover:scale-x-100"
// //                 } w-full`}
// //               />
// //             </button>
// //           </li>
// //         );
// //       })}
// //     </ul>
// //   );

// //   // === Profile dropdown ===
// //   const toggleDropdown = () => setOpen(!open);

// //   const renderProfileDropdown = () => (
// //     <div className="relative">
// //       <button
// //         type="button"
// //         className="cursor-pointer flex items-center justify-center rounded-full border border-transparent hover:border-gray-300 dark:hover:border-gray-600 p-1 transition-colors"
// //         onClick={toggleDropdown}
// //       >
// //         <CgProfile size={30} className="text-gray-700 dark:text-gray-200" />
// //       </button>
// //       {open && (
// //         <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 shadow-lg rounded-md z-50 border border-gray-100 dark:border-gray-700">
// //           <ul className="py-2 text-gray-800 dark:text-gray-200 text-sm">
// //             <li
// //               onClick={() => navigate("/change-password")}
// //               className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
// //             >
// //               Change Password
// //             </li>
// //             <li
// //               onClick={handleLogout}
// //               className="px-4 py-2 text-red-500 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
// //             >
// //               Logout
// //             </li>
// //           </ul>
// //         </div>
// //       )}
// //     </div>
// //   );

// //   const getTitleFromPath = (pathname: string) => {
// //     const parts = pathname.split("/").filter(Boolean);
// //     if (parts.length === 0) return "Dashboard";
// //     const last = parts[parts.length - 1];
// //     return last.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
// //   };

// //   const pageTitle = getTitleFromPath(location.pathname);

// //   // ===================== RENDER LAYOUT =====================

// //   return (
// //     <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
// //       {menuLocation === "side" ? (
// //         // ----- SIDE LAYOUT -----
// //         <div className="flex flex-1">
// //           {/* Sidebar */}
// //           <aside className="w-54 bg-[#111827] dark:bg-gray-900 border-r border-gray-800 flex flex-col">
// //             <div className="px-5 pt-5 pb-4 border-b border-gray-800">
// //               <UBTILogo className="h-10 text-white" />
// //             </div>
// //             <nav className="flex-1 px-3 py-4 space-y-2 overflow-y-auto">
// //               {renderSidebarMenuItems(nestedMenuItems)}
// //             </nav>
// //           </aside>

// //           {/* Main area */}
// //           <div className="flex-1 flex flex-col min-w-0">
// //             {/* Header */}
// //             <header className="flex items-center justify-between px-8 py-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900">
// //               <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
// //                 Schedules
// //               </h1>

// //               <div className="flex items-center gap-4">
// //                 {/* Support icon button - opens SupportSidebar (no navigation) */}
// //                 <button
// //                   type="button"
// //                   aria-label="Support"
// //                   title="Support"
// //                   onClick={() => setIsSupportOpen(true)}
// //                   className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors flex items-center justify-center"
// //                 >
// //                   <AiOutlineQuestionCircle className="w-5 h-5 text-gray-700 dark:text-gray-200" />
// //                 </button>

// //                 {/* Theme toggle */}
// //                 <button
// //                   onClick={toggleTheme}
// //                   className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors flex items-center justify-center"
// //                 >
// //                   {isDark ? (
// //                     <LuSun className="w-5 h-5 text-gray-700 dark:text-gray-200" />
// //                   ) : (
// //                     <LuMoon className="w-5 h-5 text-gray-700 dark:text-gray-200" />
// //                   )}
// //                 </button>

// //                 <div className="text-sm text-gray-600 dark:text-gray-300 italic">
// //                   <span className="font-medium not-italic text-gray-900 dark:text-gray-100">
// //                     {username || "User"}
// //                   </span>
// //                 </div>

// //                 {renderProfileDropdown()}
// //               </div>
// //             </header>

// //             {/* Page content */}
// //             <main className="flex-1 overflow-auto">
// //               <Outlet />
// //             </main>
// //           </div>
// //         </div>
// //       ) : (
// //         // ----- TOP LAYOUT -----
// //         <>
// //           <header className="flex items-center justify-between px-8 py-4 shadow-md border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
// //             <div className="flex items-center space-x-6">
// //               <UBTILogo className="h-9 text-black dark:text-white" />
// //               <nav>{renderTopMenuItems(nestedMenuItems)}</nav>
// //             </div>

// //             <div className="flex items-center gap-4">
// //               {/* Support icon button - opens SupportSidebar (no navigation) */}
// //               <button
// //                 type="button"
// //                 aria-label="Support"
// //                 title="Support"
// //                 onClick={() => setIsSupportOpen(true)}
// //                 className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors flex items-center justify-center"
// //               >
// //                 <AiOutlineQuestionCircle className="w-5 h-5 text-gray-700 dark:text-gray-200" />
// //               </button>

// //               {/* Theme toggle */}
// //               <button
// //                 onClick={toggleTheme}
// //                 className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors flex items-center justify-center"
// //               >
// //                 {isDark ? (
// //                   <LuSun className="w-5 h-5 text-gray-700 dark:text-gray-200" />
// //                 ) : (
// //                   <LuMoon className="w-5 h-5 text-gray-700 dark:text-gray-200" />
// //                 )}
// //               </button>

// //               <div className="text-sm text-gray-600 dark:text-gray-300 italic">
// //                 <span className="font-medium not-italic text-gray-900 dark:text-gray-100">
// //                   {username || "User"}
// //                 </span>
// //               </div>

// //               {renderProfileDropdown()}
// //             </div>
// //           </header>

// //           <main className="flex-1 overflow-auto bg-gray-50 dark:bg-gray-900">
// //             <div className="p-5">
// //               <Outlet />
// //             </div>
// //           </main>
// //         </>
// //       )}

// //       {/* Support Sidebar mount point - controlled by isSupportOpen */}
// //       <SupportSidebar
// //         isOpen={isSupportOpen}
// //         onClose={() => setIsSupportOpen(false)}
// //       />
// //     </div>
// //   );
// // };

// // export default Home;
// /* eslint-disable @typescript-eslint/no-explicit-any */
// import React, { useEffect, useState } from "react";
// import { useNavigate, Outlet, useLocation } from "react-router-dom";
// import { CgProfile } from "react-icons/cg";
// import { AiOutlineQuestionCircle } from "react-icons/ai";
// import { FaChevronDown } from "react-icons/fa";
// import { LuMoon, LuSun } from "react-icons/lu";

// // ✅ use react-icons for menu icons
// import {
//   FiLayout,
//   FiBriefcase,
//   FiFileText,
//   FiCalendar,
//   FiCheckSquare,
//   FiList,
//   FiUsers,
//   FiFilePlus,
// } from "react-icons/fi";

// import { getDiligenceFabricSDK } from "../services/DFService";
// import config from "../config/default.json";
// import { UBTILogo } from "../assets/UBTILogo";
// import SupportSidebar from "../pages/SupportSidebar";

// // ================= ICON HELPER =================
// const getMenuIcon = (rawLabel: string) => {
//   const label = rawLabel.trim().toLowerCase();
//   const size = 16;

//   if (label === "hr dashboards") return <FiLayout size={size} />;
//   if (label === "management dashboard") return <FiBriefcase size={size} />;
//   if (label === "job descriptions") return <FiFileText size={size} />;
//   if (label === "schedules") return <FiCalendar size={size} />;
//   if (label === "job description approvals") return <FiCheckSquare size={size} />;
//   if (label === "job list") return <FiList size={size} />;
//   if (label === "applicants") return <FiUsers size={size} />;
//   if (label === "job creation") return <FiFilePlus size={size} />;

//   // fallback
//   return <FiLayout size={size} />;
// };

// // ================= COMPONENT =================
// const Home: React.FC = () => {
//   const navigate = useNavigate();
//   const location = useLocation();

//   // === State ===
//   const [appMenuItems, setAppMenuItems] = useState<any[]>([]);
//   const [nestedMenuItems, setNestedMenuItems] = useState<any[]>([]);
//   const [activeMenu, setActiveMenu] = useState<string>("");
//   const [open, setOpen] = useState(false);
//   const [username, setUsername] = useState("");
//   const [openMenus, setOpenMenus] = useState<{ [key: number]: boolean }>({});
//   const [isSupportOpen, setIsSupportOpen] = useState(false);
//   const [isDark, setIsDark] = useState(
//     () =>
//       (localStorage.getItem("theme_mode")
//         ? localStorage.getItem("theme_mode") === "dark"
//         : window.matchMedia("(prefers-color-scheme: dark)").matches) ?? false
//   );

//   const menuLocation = config.PUBLIC_MENU_LOCATION;

//   // === Theme handling ===
//   useEffect(() => {
//     const root = document.documentElement;
//     if (isDark) {
//       root.classList.add("dark");
//       localStorage.setItem("theme_mode", "dark");
//     } else {
//       root.classList.remove("dark");
//       localStorage.setItem("theme_mode", "light");
//     }
//   }, [isDark]);

//   const toggleTheme = () => setIsDark((v) => !v);

//   // 🔐 Lock body scroll when support panel is open
//   useEffect(() => {
//     if (isSupportOpen) {
//       const original = document.body.style.overflow;
//       document.body.style.overflow = "hidden";
//       return () => {
//         document.body.style.overflow = original;
//       };
//     }
//   }, [isSupportOpen]);

//   // === Fetch menu ===
//   const fetchDataMenu = async () => {
//     try {
//       const client = getDiligenceFabricSDK();
//       const data = JSON.parse(localStorage.getItem("userData") || "{}");
//       const userName = data.UserName || "";
//       if (userName) setUsername(userName);

//       const token = data.Token;
//       if (!token) {
//         navigate("/login");
//         return;
//       }

//       const appMenuListResponse = await client
//         .getApplicationRoleService()
//         .getAllAccessibleMenus();

//       if (!appMenuListResponse || !Array.isArray(appMenuListResponse)) {
//         setAppMenuItems([]);
//         return;
//       }

//       setAppMenuItems(appMenuListResponse);
//     } catch (error) {
//       console.error("Error fetching menu:", error);
//       navigate("/login");
//     }
//   };

//   const organizeMenuHierarchy = (items: any[]) => {
//     const itemMap: { [key: number]: any } = {};
//     const roots: any[] = [];

//     items.forEach((item) => {
//       itemMap[item.AppMenuID] = { ...item, children: [] };
//     });

//     items.forEach((item) => {
//       if (item.ParenAppMenuID === 0) {
//         roots.push(itemMap[item.AppMenuID]);
//       } else if (itemMap[item.ParenAppMenuID]) {
//         itemMap[item.ParenAppMenuID].children.push(itemMap[item.AppMenuID]);
//       }
//     });

//     return roots;
//   };

//   useEffect(() => {
//     fetchDataMenu();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   useEffect(() => {
//     if (appMenuItems.length > 0) {
//       const structuredMenu = organizeMenuHierarchy(appMenuItems);
//       setNestedMenuItems(structuredMenu);
//     }
//   }, [appMenuItems]);

//   const handleLogout = () => {
//     localStorage.clear();
//     window.location.href = "/login";
//   };

//   // === Sidebar interactions ===
//   const handleToggle = (menuId: number) => {
//     setOpenMenus((prev) => ({
//       ...prev,
//       [menuId]: !prev[menuId],
//     }));
//   };

//   const sideMenuhandleItemClick = (item: any) => {
//     console.log(item)
//     if (item.AppMenuActionURL) {
      
//       try {
//         const url = new URL(item.AppMenuActionURL);
//         const relativePath = url.pathname || "/";
//         navigate(relativePath);
//       } catch {
//         const cleanPath = item.AppMenuActionURL.startsWith("/")
//           ? item.AppMenuActionURL
//           : `/${item.AppMenuActionURL}`;
//         navigate(cleanPath);
//       }
//     }
//     setActiveMenu(item.AppMenuID);
//   };

//   const renderSidebarMenuItems = (menuItems: any[]) =>
//     menuItems.map((item: any) => {
//       const isActive = item.AppMenuID === activeMenu;
//       const isSubmenuOpen = openMenus[item.AppMenuID] || false;

//       return (
//         <div key={item.AppMenuID} className="flex flex-col space-y-2">
//           <button
//             type="button"
//             className={`flex w-full items-center gap-3 px-3 py-2 rounded-md text-xs font-medium transition-colors ${
//               isActive
//                 ? "bg-[#5b21ff] text-white shadow-sm"
//                 : "text-gray-200 dark:text-gray-300 hover:bg-gray-700/70"
//             }`}
//             onClick={() => sideMenuhandleItemClick(item)}
//           >
//             <span className="flex-shrink-0 text-gray-300 dark:text-gray-100">
//               {getMenuIcon(item.AppMenuLabel || "")}
//             </span>
//             <span className="truncate">{item.AppMenuLabel}</span>
//             {item.children?.length > 0 && (
//               <FaChevronDown
//                 onClick={(e) => {
//                   e.stopPropagation();
//                   handleToggle(item.AppMenuID);
//                 }}
//                 className={`ml-auto text-[10px] transition-transform ${
//                   isSubmenuOpen ? "rotate-90" : ""
//                 }`}
//               />
//             )}
//           </button>

//           {isSubmenuOpen && item.children?.length > 0 && (
//             <div className="ml-4 border-l border-gray-700 pl-3 space-y-1">
//               {renderSidebarMenuItems(item.children)}
//             </div>
//           )}
//         </div>
//       );
//     });

//   // === Top navigation items (for menuLocation !== "side") ===
//   const renderTopMenuItems = (menuItems: any[]) => (
//     <ul className="flex items-center space-x-8">
//       {menuItems.map((item: any) => {
//         const isActive = item.AppMenuID === activeMenu;
//         return (
//           <li key={item.AppMenuID}>
//             <button
//               type="button"
//               onClick={() => sideMenuhandleItemClick(item)}
//               className="group relative pb-1 text-xs font-medium flex items-center gap-2"
//             >
//               <span className="flex-shrink-0 text-gray-600 dark:text-gray-100">
//                 {getMenuIcon(item.AppMenuLabel || "")}
//               </span>
//               <span
//                 className={`transition-colors ${
//                   isActive
//                     ? "text-[#5b21ff]"
//                     : "text-gray-800 dark:text-gray-100 group-hover:text-[#5b21ff]"
//                 }`}
//               >
//                 {item.AppMenuLabel}
//               </span>
//               <span
//                 className={`absolute left-0 -bottom-0.5 h-[2px] rounded-full transition-transform origin-left ${
//                   isActive
//                     ? "bg-[#5b21ff] scale-x-100"
//                     : "bg-[#5b21ff] scale-x-0 group-hover:scale-x-100"
//                 } w-full`}
//               />
//             </button>
//           </li>
//         );
//       })}
//     </ul>
//   );

//   // === Profile dropdown ===
//   const toggleDropdown = () => setOpen(!open);

//   const renderProfileDropdown = () => (
//     <div className="relative">
//       <button
//         type="button"
//         className="cursor-pointer flex items-center justify-center rounded-full border border-transparent hover:border-gray-300 dark:hover:border-gray-600 p-1 transition-colors"
//         onClick={toggleDropdown}
//       >
//         <CgProfile size={30} className="text-gray-700 dark:text-gray-200" />
//       </button>
//       {open && (
//         <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 shadow-lg rounded-md z-50 border border-gray-100 dark:border-gray-700">
//           <ul className="py-2 text-gray-800 dark:text-gray-200 text-sm">
//             <li
//               onClick={() => navigate("/change-password")}
//               className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
//             >
//               Change Password
//             </li>
//             <li
//               onClick={handleLogout}
//               className="px-4 py-2 text-red-500 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
//             >
//               Logout
//             </li>
//           </ul>
//         </div>
//       )}
//     </div>
//   );

//   const getTitleFromPath = (pathname: string) => {
//     const parts = pathname.split("/").filter(Boolean);
//     if (parts.length === 0) return "Dashboard";
//     const last = parts[parts.length - 1];
//     return last.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
//   };

//   const pageTitle = getTitleFromPath(location.pathname);

//   // ===================== RENDER LAYOUT =====================

//   return (
//     <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
//       {menuLocation === "side" ? (
//         // ----- SIDE LAYOUT -----
//         <div className="flex flex-1">
//           {/* Sidebar */}
//           <aside className="w-54 bg-[#111827] dark:bg-gray-900 border-r border-gray-800 flex flex-col">
//             <div className="px-5 pt-5 pb-4 border-b border-gray-800">
//               <UBTILogo className="h-10 text-white" />
//             </div>
//             <nav className="flex-1 px-3 py-4 space-y-2 overflow-y-auto">
//               {renderSidebarMenuItems(nestedMenuItems)}
//             </nav>
//           </aside>

//           {/* Main area */}
//           <div className="flex-1 flex flex-col min-w-0">
//             {/* Header */}
//             <header className="flex items-center justify-between px-8 py-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900">
//               <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
//                 {pageTitle || "Schedules"}
//               </h1>

//               <div className="flex items-center gap-4">
//                 {/* Support icon button */}
//                 <button
//                   type="button"
//                   aria-label="Support"
//                   title="Support"
//                   onClick={() => setIsSupportOpen(true)}
//                   className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors flex items-center justify-center"
//                 >
//                   <AiOutlineQuestionCircle className="w-5 h-5 text-gray-700 dark:text-gray-200" />
//                 </button>

//                 {/* Theme toggle */}
//                 <button
//                   onClick={toggleTheme}
//                   className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors flex items-center justify-center"
//                 >
//                   {isDark ? (
//                     <LuSun className="w-5 h-5 text-gray-700 dark:text-gray-200" />
//                   ) : (
//                     <LuMoon className="w-5 h-5 text-gray-700 dark:text-gray-200" />
//                   )}
//                 </button>

//                 <div className="text-sm text-gray-600 dark:text-gray-300 italic">
//                   <span className="font-medium not-italic text-gray-900 dark:text-gray-100">
//                     {username || "User"}
//                   </span>
//                 </div>

//                 {renderProfileDropdown()}
//               </div>
//             </header>

//             {/* Page content */}
//             <main className="flex-1 overflow-auto">
//               <Outlet />
//             </main>
//           </div>
//         </div>
//       ) : (
//         // ----- TOP LAYOUT -----
//         <>
//           <header className="flex items-center justify-between px-8 py-4 shadow-md border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
//             <div className="flex items-center space-x-6">
//               <UBTILogo className="h-9 text-black dark:text-white" />
//               <nav>{renderTopMenuItems(nestedMenuItems)}</nav>
//             </div>

//             <div className="flex items-center gap-4">
//               {/* Support icon button */}
//               <button
//                 type="button"
//                 aria-label="Support"
//                 title="Support"
//                 onClick={() => setIsSupportOpen(true)}
//                 className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors flex items-center justify-center"
//               >
//                 <AiOutlineQuestionCircle className="w-5 h-5 text-gray-700 dark:text-gray-200" />
//               </button>

//               {/* Theme toggle */}
//               <button
//                 onClick={toggleTheme}
//                 className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors flex items-center justify-center"
//               >
//                 {isDark ? (
//                   <LuSun className="w-5 h-5 text-gray-700 dark:text-gray-200" />
//                 ) : (
//                   <LuMoon className="w-5 h-5 text-gray-700 dark:text-gray-200" />
//                 )}
//               </button>

//               <div className="text-sm text-gray-600 dark:text-gray-300 italic">
//                 <span className="font-medium not-italic text-gray-900 dark:text-gray-100">
//                   {username || "User"}
//                 </span>
//               </div>

//               {renderProfileDropdown()}
//             </div>
//           </header>

//           <main className="flex-1 overflow-auto bg-gray-50 dark:bg-gray-900">
//             <div className="p-5">
//               <Outlet />
//             </div>
//           </main>
//         </>
//       )}

//       {/* Support Sidebar overlay (RIGHT SLIDE) */}
//       {isSupportOpen && (
//         <div className="fixed inset-0 z-40 flex justify-end bg-black/40">
//           {/* click on backdrop to close */}
//           <div
//             className="flex-1"
//             onClick={() => setIsSupportOpen(false)}
//           />
//           <div className="w-full max-w-md h-full bg-white dark:bg-gray-900 shadow-xl">
//             <SupportSidebar
//               isOpen={isSupportOpen}
//               onClose={() => setIsSupportOpen(false)}
//             />
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default Home;
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { useNavigate, Outlet, useLocation } from "react-router-dom";
import { CgProfile } from "react-icons/cg";
import { AiOutlineQuestionCircle } from "react-icons/ai";
import { FaChevronDown } from "react-icons/fa";
import { LuMoon, LuSun } from "react-icons/lu";

// ✅ use react-icons for menu icons
import {
  FiLayout,
  FiBriefcase,
  FiFileText,
  FiCalendar,
  FiCheckSquare,
  FiList,
  FiUsers,
  FiFilePlus,
} from "react-icons/fi";

import { getDiligenceFabricSDK } from "../services/DFService";
import config from "../config/default.json";
import { UBTILogo } from "../assets/UBTILogo";
import SupportSidebar from "../pages/SupportSidebar";

// ================= ICON HELPER =================
const getMenuIcon = (rawLabel: string) => {
  const label = rawLabel.trim().toLowerCase();
  const size = 16;

  if (label === "hr dashboards") return <FiLayout size={size} />;
  if (label === "management dashboard") return <FiBriefcase size={size} />;
  if (label === "job descriptions") return <FiFileText size={size} />;
  if (label === "schedules") return <FiCalendar size={size} />;
  if (label === "job description approvals") return <FiCheckSquare size={size} />;
  if (label === "job list") return <FiList size={size} />;
  if (label === "applicants") return <FiUsers size={size} />;
  if (label === "job creation") return <FiFilePlus size={size} />;

  // fallback
  return <FiLayout size={size} />;
};

// ================= COMPONENT =================
const Home: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // === State ===
  const [appMenuItems, setAppMenuItems] = useState<any[]>([]);
  const [nestedMenuItems, setNestedMenuItems] = useState<any[]>([]);
  const [activeMenu, setActiveMenu] = useState<string>("");
  const [open, setOpen] = useState(false);
  const [username, setUsername] = useState("");
  const [openMenus, setOpenMenus] = useState<{ [key: number]: boolean }>({});
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [pageTitle, setPageTitle] = useState<string>("Dashboard"); // 👈 page title from menu
  const [isDark, setIsDark] = useState(
    () =>
      (localStorage.getItem("theme_mode")
        ? localStorage.getItem("theme_mode") === "dark"
        : window.matchMedia("(prefers-color-scheme: dark)").matches) ?? false
  );

  const menuLocation = config.PUBLIC_MENU_LOCATION;

  // === Theme handling ===
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
      localStorage.setItem("theme_mode", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("theme_mode", "light");
    }
  }, [isDark]);

  const toggleTheme = () => setIsDark((v) => !v);

  // 🔐 Lock body scroll when support panel is open
  useEffect(() => {
    if (isSupportOpen) {
      const original = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = original;
      };
    }
  }, [isSupportOpen]);

  // === Fetch menu ===
  const fetchDataMenu = async () => {
    try {
      const client = getDiligenceFabricSDK();
      const data = JSON.parse(localStorage.getItem("userData") || "{}");
      const userName = data.UserName || "";
      if (userName) setUsername(userName);

      const token = data.Token;
      if (!token) {
        navigate("/login");
        return;
      }

      const appMenuListResponse = await client
        .getApplicationRoleService()
        .getAllAccessibleMenus();

      if (!appMenuListResponse || !Array.isArray(appMenuListResponse)) {
        setAppMenuItems([]);
        return;
      }

      setAppMenuItems(appMenuListResponse);
    } catch (error) {
      console.error("Error fetching menu:", error);
      navigate("/login");
    }
  };

  const organizeMenuHierarchy = (items: any[]) => {
    const itemMap: { [key: number]: any } = {};
    const roots: any[] = [];

    items.forEach((item) => {
      itemMap[item.AppMenuID] = { ...item, children: [] };
    });

    items.forEach((item) => {
      if (item.ParenAppMenuID === 0) {
        roots.push(itemMap[item.AppMenuID]);
      } else if (itemMap[item.ParenAppMenuID]) {
        itemMap[item.ParenAppMenuID].children.push(itemMap[item.AppMenuID]);
      }
    });

    return roots;
  };

  useEffect(() => {
    fetchDataMenu();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (appMenuItems.length > 0) {
      const structuredMenu = organizeMenuHierarchy(appMenuItems);
      setNestedMenuItems(structuredMenu);
    }
  }, [appMenuItems]);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  // === Sidebar interactions ===
  const handleToggle = (menuId: number) => {
    setOpenMenus((prev) => ({
      ...prev,
      [menuId]: !prev[menuId],
    }));
  };

  const sideMenuhandleItemClick = (item: any) => {
    // 👇 set page title directly from menu label
    if (item.AppMenuLabel) {
      setPageTitle(item.AppMenuLabel);
    }

    if (item.AppMenuActionURL) {
      try {
        const url = new URL(item.AppMenuActionURL);
        const relativePath = url.pathname || "/";
        navigate(relativePath);
      } catch {
        const cleanPath = item.AppMenuActionURL.startsWith("/")
          ? item.AppMenuActionURL
          : `/${item.AppMenuActionURL}`;
        navigate(cleanPath);
      }
    }
    setActiveMenu(item.AppMenuID);
  };

  const renderSidebarMenuItems = (menuItems: any[]) =>
    menuItems.map((item: any) => {
      const isActive = item.AppMenuID === activeMenu;
      const isSubmenuOpen = openMenus[item.AppMenuID] || false;

      return (
        <div key={item.AppMenuID} className="flex flex-col space-y-2">
          <button
            type="button"
            className={`flex w-full items-center gap-3 px-3 py-2 rounded-md text-xs font-medium transition-colors ${
              isActive
                ? "bg-[#5b21ff] text-white shadow-sm"
                : "text-gray-200 dark:text-gray-300 hover:bg-gray-700/70"
            }`}
            onClick={() => sideMenuhandleItemClick(item)}
          >
            <span className="flex-shrink-0 text-gray-300 dark:text-gray-100">
              {getMenuIcon(item.AppMenuLabel || "")}
            </span>
            <span className="truncate">{item.AppMenuLabel}</span>
            {item.children?.length > 0 && (
              <FaChevronDown
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggle(item.AppMenuID);
                }}
                className={`ml-auto text-[10px] transition-transform ${
                  isSubmenuOpen ? "rotate-90" : ""
                }`}
              />
            )}
          </button>

          {isSubmenuOpen && item.children?.length > 0 && (
            <div className="ml-4 border-l border-gray-700 pl-3 space-y-1">
              {renderSidebarMenuItems(item.children)}
            </div>
          )}
        </div>
      );
    });

  // === Top navigation items (for menuLocation !== "side") ===
  const renderTopMenuItems = (menuItems: any[]) => (
    <ul className="flex items-center space-x-8">
      {menuItems.map((item: any) => {
        const isActive = item.AppMenuID === activeMenu;
        return (
          <li key={item.AppMenuID}>
            <button
              type="button"
              onClick={() => sideMenuhandleItemClick(item)}
              className="group relative pb-1 text-xs font-medium flex items-center gap-2"
            >
              <span className="flex-shrink-0 text-gray-600 dark:text-gray-100">
                {getMenuIcon(item.AppMenuLabel || "")}
              </span>
              <span
                className={`transition-colors ${
                  isActive
                    ? "text-[#5b21ff]"
                    : "text-gray-800 dark:text-gray-100 group-hover:text-[#5b21ff]"
                }`}
              >
                {item.AppMenuLabel}
              </span>
              <span
                className={`absolute left-0 -bottom-0.5 h-[2px] rounded-full transition-transform origin-left ${
                  isActive
                    ? "bg-[#5b21ff] scale-x-100"
                    : "bg-[#5b21ff] scale-x-0 group-hover:scale-x-100"
                } w-full`}
              />
            </button>
          </li>
        );
      })}
    </ul>
  );

  // === Profile dropdown ===
  const toggleDropdown = () => setOpen(!open);

  const renderProfileDropdown = () => (
    <div className="relative">
      <button
        type="button"
        className="cursor-pointer flex items-center justify-center rounded-full border border-transparent hover:border-gray-300 dark:hover:border-gray-600 p-1 transition-colors"
        onClick={toggleDropdown}
      >
        <CgProfile size={30} className="text-gray-700 dark:text-gray-200" />
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 shadow-lg rounded-md z-50 border border-gray-100 dark:border-gray-700">
          <ul className="py-2 text-gray-800 dark:text-gray-200 text-sm">
            <li
              onClick={() => navigate("/change-password")}
              className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
            >
              Change Password
            </li>
            <li
              onClick={handleLogout}
              className="px-4 py-2 text-red-500 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
            >
              Logout
            </li>
          </ul>
        </div>
      )}
    </div>
  );

  // ===================== RENDER LAYOUT =====================

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      {menuLocation === "side" ? (
        // ----- SIDE LAYOUT -----
        <div className="flex flex-1">
          {/* Sidebar */}
          <aside className="w-54 bg-[#111827] dark:bg-gray-900 border-r border-gray-800 flex flex-col">
            <div className="px-5 pt-5 pb-4 border-b border-gray-800">
              <UBTILogo className="h-10 text-white" />
            </div>
            <nav className="flex-1 px-3 py-4 space-y-2 overflow-y-auto">
              {renderSidebarMenuItems(nestedMenuItems)}
            </nav>
          </aside>

          {/* Main area */}
          <div className="flex-1 flex flex-col min-w-0">
            {/* Header */}
            <header className="flex items-center justify-between px-8 py-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900">
              <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                {pageTitle || "Schedules"}
              </h1>

              <div className="flex items-center gap-4">
                {/* Support icon button */}
                <button
                  type="button"
                  aria-label="Support"
                  title="Support"
                  onClick={() => setIsSupportOpen(true)}
                  className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors flex items-center justify-center"
                >
                  <AiOutlineQuestionCircle className="w-5 h-5 text-gray-700 dark:text-gray-200" />
                </button>

                {/* Theme toggle */}
                <button
                  onClick={toggleTheme}
                  className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors flex items-center justify-center"
                >
                  {isDark ? (
                    <LuSun className="w-5 h-5 text-gray-700 dark:text-gray-200" />
                  ) : (
                    <LuMoon className="w-5 h-5 text-gray-700 dark:text-gray-200" />
                  )}
                </button>

                <div className="text-sm text-gray-600 dark:text-gray-300 italic">
                  <span className="font-medium not-italic text-gray-900 dark:text-gray-100">
                    {username || "User"}
                  </span>
                </div>

                {renderProfileDropdown()}
              </div>
            </header>

            {/* Page content */}
            <main className="flex-1 overflow-auto">
              <Outlet />
            </main>
          </div>
        </div>
      ) : (
        // ----- TOP LAYOUT -----
        <>
          <header className="flex items-center justify-between px-8 py-4 shadow-md border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="flex items-center space-x-6">
              <UBTILogo className="h-9 text-black dark:text-white" />
              <nav>{renderTopMenuItems(nestedMenuItems)}</nav>
            </div>

            <div className="flex items-center gap-4">
              {/* Support icon button */}
              <button
                type="button"
                aria-label="Support"
                title="Support"
                onClick={() => setIsSupportOpen(true)}
                className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors flex items-center justify-center"
              >
                <AiOutlineQuestionCircle className="w-5 h-5 text-gray-700 dark:text-gray-200" />
              </button>

              {/* Theme toggle */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors flex items-center justify-center"
              >
                {isDark ? (
                  <LuSun className="w-5 h-5 text-gray-700 dark:text-gray-200" />
                ) : (
                  <LuMoon className="w-5 h-5 text-gray-700 dark:text-gray-200" />
                )}
              </button>

              <div className="text-sm text-gray-600 dark:text-gray-300 italic">
                <span className="font-medium not-italic text-gray-900 dark:text-gray-100">
                  {username || "User"}
                </span>
              </div>

              {renderProfileDropdown()}
            </div>
          </header>

          <main className="flex-1 overflow-auto bg-gray-50 dark:bg-gray-900">
            <div className="p-5">
              <Outlet />
            </div>
          </main>
        </>
      )}

      {/* Support Sidebar overlay (RIGHT SLIDE) */}
      {isSupportOpen && (
        <div className="fixed inset-0 z-40 flex justify-end bg-black/40">
          {/* click on backdrop to close */}
          <div
            className="flex-1"
            onClick={() => setIsSupportOpen(false)}
          />
          <div className="w-full max-w-md h-full bg-white dark:bg-gray-900 shadow-xl">
            <SupportSidebar
              isOpen={isSupportOpen}
              onClose={() => setIsSupportOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
