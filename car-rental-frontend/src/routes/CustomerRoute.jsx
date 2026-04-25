import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const CustomerRoute = ({children}) => {
    const {user,loading} = useAuth();
    if(loading) {
        return <div>loading...</div>;
    }
    if(!user){
        return <Navigate to='/login' replace/>;
    }
    if(user.role !== "CUSTOMER"){
        return <Navigate to='/login' replace />;
    }
    return children;
}
export default CustomerRoute;