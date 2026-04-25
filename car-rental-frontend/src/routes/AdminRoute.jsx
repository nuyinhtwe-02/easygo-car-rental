import {Navigate} from "react-router-dom";
import {useAuth} from "../context/AuthContext"; 

const AdminRoute = ({children}) =>{
    const {user,loading} = useAuth();

    if(loading) return <div>...loading</div>;
    if(!user){
        return <Navigate to ="/admin/login" replace />;
    }

    if(user.role !== "ADMIN" && user.role != "SUPER_ADMIN"){
        return <Navigate to = "/admin/login" replace />;
    }

    return children;
}
export default AdminRoute;
