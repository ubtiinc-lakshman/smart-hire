export const userNavigation = (roleResponse: any, userId: number, navigate, setPageTitle) => {
    const parsedData = JSON.parse(roleResponse.find(r => r.UserID === userId)?.AppRoles || '[]');
    const roles = parsedData.map((role: any) => role.AppRoleName);
    // if user has Management/Admin role, navigate to management dashboard
    // else if HR role, navigate to HR dashboard
    // else navigate to schedules
    if (roles.includes("Management") || roles.includes("Admin")) {
        setPageTitle("Management Dashboard");
        navigate("/dashboards/management");
    }
    else if (roles.includes("HR")) {
        setPageTitle("HR Dashboards");
        navigate("/dashboards/hr");
    } else {
        setPageTitle("Schedules");
        navigate("/schedules");
    }
}