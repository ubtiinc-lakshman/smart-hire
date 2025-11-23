import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
 
const Dashboard = () => {
  const navigate = useNavigate();
 
  // useEffect(() => {
  //   Cookies.remove('df_user');
  //   Cookies.remove('token');
  //   navigate('/login');
  // }, [navigate]);
 
  return (
    <>
        <h1>Dashboard Page is here</h1>
    </>
  ); 
};
 
export default Dashboard;
 