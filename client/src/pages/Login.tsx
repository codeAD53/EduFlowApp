import { useState } from "react"
import { useLogin } from "../hooks/useLogin";
import LoginCard from "../components/login/LoginCard";


const Login = () => {
const [showPassword, setShowPassword] = useState(false);
const { formData,
        isLoading,
        
        handleChange, 
        handleSubmit
    } = useLogin();


return (
    <>
    <LoginCard isLoading={isLoading} showPassword= {showPassword} valueEmail={formData.email} valuePassword={formData.password}
    onShowPassword={() => setShowPassword((prev) => !prev)} onSubmitting={handleSubmit} onHandleChange={handleChange} />
    
    
    </>
)    
}
export default Login