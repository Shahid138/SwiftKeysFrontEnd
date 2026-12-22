import { Navigate } from "react-router-dom";
import AuthPage from "@/auth/AuthPage";
import { useAppSelector } from "@/store/hooks";
import { selectUserEmail } from "@/store/slice/userSlice";

/** /signin — sends signed-in users on to the typing test. */
const SignIn = () => {
  const userEmail = useAppSelector(selectUserEmail);
  return userEmail ? <Navigate to="/type" replace /> : <AuthPage />;
};

export default SignIn;
