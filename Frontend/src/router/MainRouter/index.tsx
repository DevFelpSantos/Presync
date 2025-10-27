import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Login } from "../../pages/Login";
import { StudentRouter } from "../../pages/student";
import { PrivateRoute } from "../PrivateRoute";
import { AuthProvider } from "../../contexts/AuthContext";

export function MainRouter() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    <Route path="/" element={<Login />} />
                    <Route
                        path="/student/*"
                        element={<PrivateRoute roles={["aluno"]} element={<StudentRouter />} />}
                    />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    )
}